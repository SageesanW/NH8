import { Group, Vector3, type BufferGeometry } from "three";
import { fluidAmount } from "./fluidEight";
import { robotCamera } from "../robot/rig";

export const frame = { width: 16.5, height: 8.2 };
export const feet = { x: 12.82, y: 6.82 };
export const mark = { x: 1.12, unit: .0237, baseline: 151 };
export const markY = feet.y - mark.baseline * mark.unit;
export const eightPivot = { x: 338, y: 73 };
export const scale = robotCamera.referenceHeight / frame.height;
export const cameraProps = {
  scale: scale * 100,
  placement: {
    x: 100 * (feet.x / frame.width - .5),
    y: 100 * ((feet.y - robotCamera.height / scale) / frame.height - .5),
  },
};

export function ease(value: number) {
  const t = Math.min(1, Math.max(0, value));
  return t * t * (3 - 2 * t);
}

// Intersect a horizontal plane through the upper-right wall with triangle
// edges. The outermost intersection is on the projected bevel silhouette.
function bevelGrip(geometry: BufferGeometry) {
  const vertices = geometry.getAttribute("position");
  const index = geometry.getIndex();
  const height = eightPivot.y - 36;
  const best = new Vector3(-Infinity, height, 0);
  const fluid = new Vector3();
  const target = geometry.morphAttributes.position?.[0];
  for (let i = 0; i < (index?.count ?? vertices.count); i += 3) {
    for (let j = 0; j < 3; j++) {
      const a = index?.getX(i + j) ?? i + j;
      const b = index?.getX(i + (j + 1) % 3) ?? i + (j + 1) % 3;
      const ay = vertices.getY(a), by = vertices.getY(b);
      if (ay === by || (ay - height) * (by - height) > 0) continue;
      const t = (height - ay) / (by - ay);
      const x = vertices.getX(a) + t * (vertices.getX(b) - vertices.getX(a));
      if (x > best.x) {
        best.set(x, height, vertices.getZ(a) + t * (vertices.getZ(b) - vertices.getZ(a)));
        if (target) fluid.set(
          target.getX(a)+t*(target.getX(b)-target.getX(a)),
          target.getY(a)+t*(target.getY(b)-target.getY(a)),
          target.getZ(a)+t*(target.getZ(b)-target.getZ(a)));
        else fluid.copy(best);
      }
    }
  }
  if (!Number.isFinite(best.x)) throw new Error("The 8 has no upper-right contact wall at the grip height");
  return { base: best, fluid };
}

export const turnEnd = .57;
export const dragStart = .63;

export class WordmarkMotion {
  readonly root = new Group();
  readonly eight = new Group();
  readonly letters = new Group();
  private leftEdges = Array.from({ length: 65 }, (_, i) => {
    const a = i * Math.PI / 128;
    return -Math.max(62 * Math.cos(a) + 51 * Math.sin(a), 39 * Math.cos(a) + 78 * Math.sin(a));
  });
  // The vector fallback uses the same design-space bearing until WebGL mounts.
  readonly localGrip = new Vector3(62, 37, -12);
  readonly grip = new Vector3();
  private readonly fluidGrip = this.localGrip.clone();
  morph = 0;
  geometryVersion = 0;
  progress = 0;
  angle = 0;
  drag = 0;
  spread = 0;
  pulse = 0;
  exitDistance = frame.width + 1;
  private listener?: () => void;
  subscribe(listener: () => void) {
    this.listener = listener;
    return () => { if (this.listener === listener) this.listener = undefined; };
  }
  present() { this.listener?.(); }

  constructor() {
    this.root.scale.setScalar(mark.unit);
    this.root.add(this.letters, this.eight);
    this.sample(0);
  }

  bindGrip(geometry: BufferGeometry) {
    const grip = bevelGrip(geometry);
    this.localGrip.copy(grip.base);
    this.fluidGrip.copy(grip.fluid);
    this.geometryVersion++;
    // Tabulate the silhouette support once. Keep the opening H–8 gap
    // as the diagonal and horizontal numeral occupy more width.
    const vertices = geometry.getAttribute("position");
    const target = geometry.morphAttributes.position?.[0] ?? vertices;
    this.leftEdges = this.leftEdges.map((_, i) => {
      const a = i * Math.PI / 128, c = Math.cos(a), s = Math.sin(a);
      let left = Infinity;
      const morph = fluidAmount(i / 64);
      for (let j = 0; j < vertices.count; j++) {
        const x = vertices.getX(j)+(target.getX(j)-vertices.getX(j))*morph;
        const y = vertices.getY(j)+(target.getY(j)-vertices.getY(j))*morph;
        left = Math.min(left, c*x+s*y);
      }
      return left;
    });
    this.sample(this.progress);
  }

  sample(progress: number) {
    this.progress = progress;
    const turn = ease((progress - .055) / (turnEnd - .055));
    this.angle = turn * Math.PI / 2;
    this.morph = fluidAmount(turn);
    this.spread = 35 * turn - 16 * Math.sin(Math.PI * turn) ** 2;
    const i = Math.min(63, Math.floor(64 * turn)), f = 64 * turn - i;
    const left = (1 - f) * this.leftEdges[i] + f * this.leftEdges[i + 1];
    this.letters.position.x = this.spread + left - this.leftEdges[0];
    this.drag = this.exitDistance * ease((progress - dragStart) / (1 - dragStart)) ** 2.4;
    this.pulse = Math.sin(Math.PI * ease(progress / .18)) ** 2;
    this.root.position.set(mark.x + this.drag, -markY, 0);
    this.eight.position.set(eightPivot.x + this.spread, -eightPivot.y + .24 * turn / mark.unit, 0);
    this.eight.rotation.z = -this.angle;
    this.eight.updateWorldMatrix(true, false);
    this.grip.copy(this.localGrip).lerp(this.fluidGrip,this.morph).applyMatrix4(this.eight.matrixWorld);
  }
}
