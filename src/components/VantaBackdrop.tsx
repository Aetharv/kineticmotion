import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import FOG from 'vanta/dist/vanta.fog.min';

/**
 * Layer 0: Fixed, full-screen Vanta.js FOG atmospheric backdrop.
 * Passes the npm THREE module explicitly and cleans up on unmount.
 */
export function VantaBackdrop() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const vantaEffect = FOG({
      el,
      THREE,
      mouseControls: true,
      touchControls: true,
      gyroControls: false,
      minHeight: 200.0,
      minWidth: 200.0,
      baseColor: 0x08080a,
      lowlightColor: 0x0d0f14,
      midtoneColor: 0x171a24,
      highlightColor: 0xff3b00,
      blurFactor: 0.72,
      speed: 0.65,
      zoom: 0.85,
    });

    return () => {
      vantaEffect.destroy();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="vanta-backdrop"
      aria-hidden="true"
    />
  );
}
