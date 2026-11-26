// Albatross outlines generated from public/fonts/albatross/Albatross.otf (SIL OFL 1.1).
import albatross from "./albatross.json";

// Face coordinates in the logo's y-down design space. The bevel expands
// these straight bearing surfaces to the existing hand, floor and grip.
export const depthOffset = { x: 3.25, y: -2.5 };
export const face = { nLeft: 7.75, base: 146, eightLeft: 281.75 };
export const bevel = 2.5;

export const letters = {
  N: albatross.N,
  H: albatross.H,
  // The bottom lobe and its counter mirror the top around y=73.
  eight: `M303 0 H373 L394.25 21.25 V50 L373 73 L394.25 96 V124.75
      L373 146 H303 L${face.eightLeft} 124.75 V96 L303 73 L${face.eightLeft} 50
      V21.25 Z
      M323 20 L311 32 V40 L338 57 L365 40 V32 L353 20 Z
      M338 89 L311 106 V114 L323 126 H353 L365 114 V106 Z`,
};

export type LocalDemoLetters = {
  N: string;
  H: string;
  eight?: string;
  bevel: number;
  depthOffset: { x: number; y: number };
};

export function markGlyphs(demo?: LocalDemoLetters) {
  return (["N", "H", "eight"] as const).map(name => {
    if (demo && (name !== "eight" || demo.eight)) {
      return { name, d: demo[name]!, bevel: demo.bevel, depthOffset: demo.depthOffset };
    }
    return name === "eight"
      ? { name, d: letters[name], bevel, depthOffset }
      : { name, d: letters[name], bevel: albatross.bevel, depthOffset: albatross.depthOffset };
  });
}
