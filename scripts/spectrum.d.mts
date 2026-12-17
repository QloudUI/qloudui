// Types for spectrum.mjs, so the app (desktop/src/verse-door.tsx) can use it.
type Coloured = { colours: string[] };
export declare const hsl: (hex: string) => { h: number; c: number; l: number };
export declare const accentOf: (w: Coloured) => string;
export declare const spectrumOf: <W extends Coloured>(walls: W[]) => W[];
export declare const stripOf: (w: Coloured) => string;
export declare const paletteOf: (w: Coloured) => string;
