# Kinetic Motion & Interaction Lab

A scroll-driven editorial web experience built with **React**, **TypeScript**, **Vite**, **Lenis**, **GSAP ScrollTrigger**, **Three.js**, and **Vanta.js**.

## Architecture

- **Layer 0 (`VantaBackdrop`)**: Fixed full-screen `vanta/dist/vanta.fog.min` WebGL volumetric fog backdrop with obsidian base, slate midtones, and electric-orange highlights.
- **Layer 1 (`TwistingSculpture`)**: Fixed transparent Three.js canvas rendering a parametric 3-half-twist Möbius ribbon with analytic central-difference normals, iridescent liquid-chrome `MeshPhysicalMaterial`, procedural `PMREMGenerator` studio reflections, and an additive Fresnel rim-glow shader. Synchronized to scroll via a master GSAP `ScrollTrigger` timeline (`scrub: 1`).
- **Layer 2 (`App`)**: Lenis-style editorial UI with `Space Grotesk` display typography, hairline borders, fixed navbar with live scroll-progress bar, `useGSAP` text mask-reveals, and staggered glassmorphic feature cards.
- **Global Smooth Scroll (`SmoothScroll`)**: Lenis inertial scrolling synced to GSAP's ticker with lag smoothing disabled.

## Getting Started

```bash
npm install
npx vite
```

## Type-Check & Build

```bash
./node_modules/.bin/tsc --noEmit
./node_modules/.bin/vite build
```
