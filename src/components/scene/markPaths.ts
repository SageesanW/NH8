// Face coordinates in the logo's y-down design space. The bevel expands
// these straight bearing surfaces to the existing hand, floor and grip.
export const depthOffset = { x: 3.25, y: -2.5 };
export const face = { nLeft: 7.75, base: 146, eightLeft: 281.75 };
export const bevel = 2.5;

export const letters = {
  N: `M${face.nLeft} 139 V96 L15 85 V16 L33 0 H56 L94 63
      V10 L106.5 0 H135 V130 L116.5 ${face.base} H99
      L48 62 V134 L33.5 ${face.base} H14 Z`,
  H: `M149 0 H189 V50 H215 L225 40 V10 L237.5 0 H261
      V26 L252 35 V132 L238 ${face.base} H225 V86 H200 L189 97 V135
      L175.5 ${face.base} H149 Z`,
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
    return { name, d: letters[name], bevel, depthOffset };
  });
}
