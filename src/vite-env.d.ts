/// <reference types="vite/client" />

declare module 'vanta/dist/vanta.fog.min' {
  export interface VantaFogOptions {
    el: HTMLElement | string;
    THREE: unknown;
    mouseControls?: boolean;
    touchControls?: boolean;
    gyroControls?: boolean;
    minHeight?: number;
    minWidth?: number;
    highlightColor?: number;
    midtoneColor?: number;
    lowlightColor?: number;
    baseColor?: number;
    blurFactor?: number;
    speed?: number;
    zoom?: number;
  }

  export interface VantaEffect {
    destroy: () => void;
    resize?: () => void;
  }

  const FOG: (options: VantaFogOptions) => VantaEffect;
  export default FOG;
}
