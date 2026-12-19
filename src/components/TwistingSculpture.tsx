import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Evaluates a point on a thickened 3-half-twist Möbius ribbon.
 * Symmetric cross-section ensures P(2π, v) === P(0, v + π) with no seam.
 */
function evaluateMobius(u: number, v: number, target: THREE.Vector3): THREE.Vector3 {
  const majorRadius = 1.55;
  const halfWidth = 0.56;
  const halfThickness = 0.068;
  const twist = u * 1.5;

  const cosU = Math.cos(u);
  const sinU = Math.sin(u);
  const cosT = Math.cos(twist);
  const sinT = Math.sin(twist);

  // Frame vectors: n1 rotates from radial toward Z, n2 orthogonal
  const n1x = cosT * cosU;
  const n1y = cosT * sinU;
  const n1z = sinT;

  const n2x = -sinT * cosU;
  const n2y = -sinT * sinU;
  const n2z = cosT;

  const cosV = Math.cos(v);
  const sinV = Math.sin(v);
  const a = halfWidth * Math.sign(cosV) * Math.pow(Math.abs(cosV), 0.55);
  const b = halfThickness * Math.sign(sinV) * Math.pow(Math.abs(sinV), 0.85);

  const cx = majorRadius * cosU;
  const cy = majorRadius * sinU;

  return target.set(
    cx + a * n1x + b * n2x,
    cy + a * n1y + b * n2y,
    a * n1z + b * n2z
  );
}

/**
 * Builds a high-segment parametric BufferGeometry with smooth analytic normals.
 */
function createMobiusGeometry(uSegments = 240, vSegments = 36): THREE.BufferGeometry {
  const geometry = new THREE.BufferGeometry();
  const vertexCount = (uSegments + 1) * (vSegments + 1);
  const positions = new Float32Array(vertexCount * 3);
  const normals = new Float32Array(vertexCount * 3);
  const uvs = new Float32Array(vertexCount * 2);
  const indices: number[] = [];

  const p = new THREE.Vector3();
  const puPlus = new THREE.Vector3();
  const puMinus = new THREE.Vector3();
  const pvPlus = new THREE.Vector3();
  const pvMinus = new THREE.Vector3();
  const du = new THREE.Vector3();
  const dv = new THREE.Vector3();
  const n = new THREE.Vector3();
  const eps = 0.0015;

  let ptr3 = 0;
  let ptr2 = 0;

  for (let i = 0; i <= uSegments; i++) {
    const uFrac = i / uSegments;
    const u = uFrac * Math.PI * 2;

    for (let j = 0; j <= vSegments; j++) {
      const vFrac = j / vSegments;
      const v = vFrac * Math.PI * 2;

      evaluateMobius(u, v, p);
      evaluateMobius(u + eps, v, puPlus);
      evaluateMobius(u - eps, v, puMinus);
      evaluateMobius(u, v + eps, pvPlus);
      evaluateMobius(u, v - eps, pvMinus);

      du.subVectors(puPlus, puMinus);
      dv.subVectors(pvPlus, pvMinus);
      n.crossVectors(du, dv).normalize();

      positions[ptr3] = p.x;
      positions[ptr3 + 1] = p.y;
      positions[ptr3 + 2] = p.z;

      normals[ptr3] = n.x;
      normals[ptr3 + 1] = n.y;
      normals[ptr3 + 2] = n.z;

      uvs[ptr2] = uFrac;
      uvs[ptr2 + 1] = vFrac;

      ptr3 += 3;
      ptr2 += 2;
    }
  }

  const stride = vSegments + 1;
  for (let i = 0; i < uSegments; i++) {
    for (let j = 0; j < vSegments; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + (j + 1);
      const d = i * stride + (j + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  geometry.setIndex(indices);
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  return geometry;
}

/**
 * Builds a sleek longitudinal edge curve tracing the outer perimeter of the Möbius ribbon.
 */
function createEdgeCurveGeometry(samples = 360): THREE.BufferGeometry {
  const points: THREE.Vector3[] = [];
  // A 3-half-twist Möbius strip's boundary traverses u from 0 to 4π
  for (let i = 0; i <= samples; i++) {
    const u = (i / samples) * Math.PI * 4;
    const pt = new THREE.Vector3();
    evaluateMobius(u, 0, pt);
    points.push(pt);
  }
  return new THREE.BufferGeometry().setFromPoints(points);
}

/**
 * Creates a procedural studio softbox environment map via PMREMGenerator
 * so liquid-chrome & iridescent materials catch sharp studio highlights.
 */
function createStudioEnv(renderer: THREE.WebGLRenderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x06070a);

  const panelGeo = new THREE.PlaneGeometry(1, 1);

  const makePanel = (
    color: number,
    intensity: number,
    pos: [number, number, number],
    scale: [number, number],
    lookAt: [number, number, number] = [0, 0, 0]
  ) => {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(intensity),
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(panelGeo, mat);
    mesh.position.set(...pos);
    mesh.scale.set(scale[0], scale[1], 1);
    mesh.lookAt(...lookAt);
    envScene.add(mesh);
    return mat;
  };

    const mats = [
      // Overhead cool silver softbox
      makePanel(0xcfd6e6, 2.1, [0, 8, 2], [14, 6]),
      // Key electric-orange studio strip
      makePanel(0xff3b00, 3.6, [7, 2, 4], [4, 10]),
      // Cool slate-ice rim strip
      makePanel(0x7d98e8, 1.8, [-8, -1, 3], [5, 10]),
      // Subtle underside bounce
      makePanel(0x161924, 1.2, [0, -7, 1], [12, 8]),
    ];

  const renderTarget = pmrem.fromScene(envScene, 0.035);

  panelGeo.dispose();
  mats.forEach((m) => m.dispose());
  pmrem.dispose();

  return renderTarget;
}

interface TwistingSculptureProps {
  scrollContainerSelector?: string;
}

/**
 * Layer 1: Fixed, transparent Three.js canvas rendering a smooth liquid-chrome
 * iridescent Möbius sculpture driven by a master GSAP ScrollTrigger timeline.
 */
export function TwistingSculpture({
  scrollContainerSelector = '#editorial-root',
}: TwistingSculptureProps) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      42,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    camera.position.set(0, 0, 6.4);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;

    container.appendChild(renderer.domElement);

    // Studio environment reflections
    const envTarget = createStudioEnv(renderer);
    scene.environment = envTarget.texture;

    // Studio lights
    const ambientLight = new THREE.AmbientLight(0xdbe2f0, 0.45);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xe4e8f2, 1.55);
    keyLight.position.set(4, 5, 5);
    scene.add(keyLight);

    const orangeRim = new THREE.PointLight(0xff3b00, 12, 18, 1.6);
    orangeRim.position.set(3.5, -2.2, 2.8);
    scene.add(orangeRim);

    const coolRim = new THREE.PointLight(0x7aa2ff, 6.5, 18, 1.6);
    coolRim.position.set(-4, 2.5, 2.2);
    scene.add(coolRim);

    // Nested groups: scrollGroup driven by GSAP ScrollTrigger; ambientGroup handles breathing + pointer tilt
    const scrollGroup = new THREE.Group();
    const ambientGroup = new THREE.Group();
    scrollGroup.add(ambientGroup);
    scene.add(scrollGroup);

    // High-segment parametric Möbius sculpture
    const mobiusGeo = createMobiusGeometry(240, 36);
    const chromeMat = new THREE.MeshPhysicalMaterial({
      color: 0x9aa2b8,
      metalness: 0.94,
      roughness: 0.11,
      iridescence: 1.0,
      iridescenceIOR: 1.42,
      iridescenceThicknessRange: [180, 580],
      clearcoat: 1.0,
      clearcoatRoughness: 0.07,
      envMapIntensity: 1.25,
    });
    const mobiusMesh = new THREE.Mesh(mobiusGeo, chromeMat);
    ambientGroup.add(mobiusMesh);

    // Subtle Fresnel rim-glow shell
    const fresnelMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uColorInner: { value: new THREE.Color(0xf4f4f6) },
        uColorEdge: { value: new THREE.Color(0xff3b00) },
      },
      vertexShader: `
        varying vec3 vNormalView;
        varying vec3 vViewPos;
        void main() {
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          vViewPos = -mvPosition.xyz;
          vNormalView = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 uColorInner;
        uniform vec3 uColorEdge;
        varying vec3 vNormalView;
        varying vec3 vViewPos;
        void main() {
          vec3 viewDir = normalize(vViewPos);
          float fresnel = pow(1.0 - abs(dot(viewDir, normalize(vNormalView))), 3.4);
          vec3 glow = mix(uColorInner, uColorEdge, smoothstep(0.2, 0.95, fresnel));
          gl_FragColor = vec4(glow, fresnel * 0.48);
        }
      `,
    });
    const fresnelMesh = new THREE.Mesh(mobiusGeo, fresnelMat);
    fresnelMesh.scale.setScalar(1.003);
    ambientGroup.add(fresnelMesh);

    // Architectural edge contour line
    const edgeGeo = createEdgeCurveGeometry(360);
    const edgeMat = new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.22,
    });
    const edgeLine = new THREE.LineLoop(edgeGeo, edgeMat);
    ambientGroup.add(edgeLine);

    // Initial Hero framing
    const getResponsiveFactor = () => {
      const w = window.innerWidth;
      if (w < 768) return { xOffset: 0.55, scale: 0.66 };
      if (w < 1024) return { xOffset: 1.55, scale: 0.8 };
      return { xOffset: 1.95, scale: 1.0 };
    };

    const factor = getResponsiveFactor();
    scrollGroup.position.set(0, 0, 0);
    scrollGroup.rotation.set(0.32, -0.35, 0.12);
    scrollGroup.scale.setScalar(factor.scale);

    // Master GSAP ScrollTrigger timeline across the 4 editorial sections
    const gsapCtx = gsap.context(() => {
      const triggerEl =
        document.querySelector(scrollContainerSelector) ?? document.documentElement;

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: triggerEl,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 1,
          invalidateOnRefresh: true,
        },
      });

      // Section 1 -> Section 2 (Concept): twist 180 deg, tilt forward, drift right
      tl.to(scrollGroup.rotation, {
        x: 0.65,
        y: Math.PI - 0.35,
        z: -0.28,
        duration: 1,
      })
        .to(
          scrollGroup.position,
          {
            x: () => getResponsiveFactor().xOffset,
            y: -0.08,
            z: 0.15,
            duration: 1,
          },
          '<'
        )
        .to(
          scrollGroup.scale,
          {
            x: () => getResponsiveFactor().scale * 0.92,
            y: () => getResponsiveFactor().scale * 0.92,
            z: () => getResponsiveFactor().scale * 0.92,
            duration: 1,
          },
          '<'
        )

        // Section 2 -> Section 3 (Features): twist again, zoom in closer, glide left
        .to(scrollGroup.rotation, {
          x: -0.35,
          y: Math.PI * 2.15,
          z: 0.42,
          duration: 1,
        })
        .to(
          scrollGroup.position,
          {
            x: () => -getResponsiveFactor().xOffset * 1.02,
            y: 0.06,
            z: 1.25,
            duration: 1,
          },
          '<'
        )
        .to(
          scrollGroup.scale,
          {
            x: () => getResponsiveFactor().scale * 1.18,
            y: () => getResponsiveFactor().scale * 1.18,
            z: () => getResponsiveFactor().scale * 1.18,
            duration: 1,
          },
          '<'
        )

        // Section 3 -> Section 4 (Finale): pull back to center, dramatic silhouette
        .to(scrollGroup.rotation, {
          x: Math.PI * 0.44,
          y: Math.PI * 3.1,
          z: 0.18,
          duration: 1,
        })
        .to(
          scrollGroup.position,
          {
            x: 0,
            y: 0.05,
            z: -0.95,
            duration: 1,
          },
          '<'
        )
        .to(
          scrollGroup.scale,
          {
            x: () => getResponsiveFactor().scale * 0.92,
            y: () => getResponsiveFactor().scale * 0.92,
            z: () => getResponsiveFactor().scale * 0.92,
            duration: 1,
          },
          '<'
        );
    });

    // Pointer tracking + resize + idle breathing loop
    const pointerTarget = { x: 0, y: 0 };
    const pointerCurrent = { x: 0, y: 0 };

    const handlePointerMove = (e: PointerEvent) => {
      pointerTarget.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerTarget.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(window.innerWidth, window.innerHeight);
      ScrollTrigger.refresh();
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('resize', handleResize);

    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      pointerCurrent.x += (pointerTarget.x - pointerCurrent.x) * 0.045;
      pointerCurrent.y += (pointerTarget.y - pointerCurrent.y) * 0.045;

      // Gentle breathing + mouse tilt layered inside ambientGroup
      ambientGroup.position.y = Math.sin(t * 1.1) * 0.085;
      ambientGroup.rotation.x = pointerCurrent.y * 0.16 + Math.sin(t * 0.7) * 0.04;
      ambientGroup.rotation.y = pointerCurrent.x * 0.22 + Math.cos(t * 0.5) * 0.05;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      gsapCtx.revert();

      mobiusGeo.dispose();
      edgeGeo.dispose();
      chromeMat.dispose();
      fresnelMat.dispose();
      edgeMat.dispose();
      envTarget.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [scrollContainerSelector]);

  return (
    <div
      ref={mountRef}
      className="sculpture-canvas"
      aria-hidden="true"
    />
  );
}
