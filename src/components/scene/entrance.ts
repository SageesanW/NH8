import { gaitMotion, leftArmAtGrip } from "../robot/rig";
import { dragStart, ease, feet, scale, turnEnd, WordmarkMotion } from "./composition";

export type EntranceState = "offscreen" | "entering" | "approaching" | "leaning" | "idle" | "pulling" | "infinity" | "dragging";
export const entranceStart = -feet.x - 3.5;
const maxSpeed = 6.9;
const stride = .74;
function clamp(t: number) { return Math.min(1, Math.max(0, t)); }
// Integral of smoothstep. Joining its sections preserves position and velocity.
function rampArea(u: number) { return u ** 3 - .5 * u ** 4; }

export function entranceTiming(start = entranceStart, opening = true) {
  const distance = Math.abs(start);
  const speed = Math.min(maxSpeed, Math.sqrt(2 * distance / (1 / 23 + 1 / 12)));
  const ramp = Math.min(.29, speed / 23);
  const brake = Math.min(.55, speed / 12);
  const hold = opening ? .14 : 0;
  const cruise = speed ? Math.max(0, distance / speed - (ramp + brake) / 2) : 0;
  const arrival = hold + ramp + cruise + brake;
  return { speed, ramp, brake, hold, cruise, arrival, duration: arrival + 1.01 };
}

export function sampleEntrance(seconds: number, start: number, opening: boolean) {
  const { speed, ramp, brake, hold, cruise, arrival, duration } = entranceTiming(start, opening);
  const direction = -Math.sign(start);
  const t = Math.max(0, seconds - hold);
  const length = Math.abs(start);
  let remaining = 0, velocity = 0;
  if (t < ramp) {
    const u = t / ramp;
    velocity = speed * ease(u);
    remaining = length - speed * ramp * rampArea(u);
  } else if (t < ramp + cruise) {
    velocity = speed;
    remaining = length - speed * (ramp / 2 + t - ramp);
  } else if (seconds < arrival) {
    const u = clamp((arrival - seconds) / brake);
    velocity = speed * ease(u);
    remaining = speed * brake * rampArea(u);
  }
  const walkX = -direction * remaining;
  const slope = 0;
  const walkingStride = opening ? 1.28 : stride;
  const gait = Math.PI / 2 - remaining * Math.hypot(1, slope) * Math.PI / walkingStride;
  const amount = ease(velocity / .85);
  const sinceArrival = (seconds - arrival) * 2.05 / 1.01;
  const reach = ease((sinceArrival - .22) / .62);
  const load = ease((sinceArrival - .88) / .68);
  const settle = 1.09 * load - .09 * ease((sinceArrival - 1.56) / .39);
  const look = ease((sinceArrival + .32) / .64);
  const idle = ease((sinceArrival - 1.68) / .37);
  const state: EntranceState = seconds < hold ? "offscreen"
    : t < ramp + cruise ? "entering" : seconds < arrival ? "approaching"
    : seconds < duration ? "leaning" : "idle";
  // During stance the local foot moves opposite the root's displacement.
  const stance = -direction * Math.asin(Math.cos(gait)) * walkingStride / Math.PI;
  const lean = .09 * settle;
  return {
    state, slope, walkX, walkV: direction * velocity, gait, amount, stance: stance * amount,
    lean, reach, idle,
    yaw: direction * .85 * amount,
    lookYaw: direction * .78 * amount - .52 * look + .12 * idle,
    lookPitch: -.07 * look + .035 * idle,
    headRoll: .065 * look - .087 * settle,
  };
}

type BodyPose = Omit<ReturnType<typeof sampleEntrance>, "state"> & { state: EntranceState };
export type EntrancePose = BodyPose & { arm: ReturnType<typeof leftArmAtGrip>; joy?: number; eyeOpen?: number };
export interface RobotMotionTrack {
  advance(dt: number, reduced: boolean): EntrancePose;
  present(): void;
  returnFrom(walkX: number): void;
}

function scrollBody(rest: BodyPose, mark: WordmarkMotion): BodyPose {
  const p = mark.progress;
  const load = ease(p / .23);
  const turn = mark.angle / (Math.PI / 2);
  const amount = ease(mark.drag / .65);
  const gait = Math.PI / 2 + mark.drag * Math.PI / stride;
  return {
    ...rest, state: p >= dragStart ? "dragging" : p >= turnEnd ? "infinity" : "pulling",
    walkX: mark.drag, gait, amount,
    stance: -Math.asin(Math.cos(gait)) * stride / Math.PI * amount,
    lean: rest.lean - .14 * load, yaw: .04 * amount,
    lookYaw: rest.lookYaw - .11 * load + .65 * ease((turn - .55) / .45) + .42 * amount,
    lookPitch: rest.lookPitch + .19 * turn - .18 * amount,
    headRoll: rest.headRoll - .055 * load, idle: 1 - ease(p / .055),
  };
}

export class EntranceTrack implements RobotMotionTrack {
  readonly mark = new WordmarkMotion();
  private start = entranceStart;
  private opening = true;
  private time = 0;
  private manual = false;
  private handoff = 0;
  private previousTime = -1;
  private previousProgress = -1;
  private previousDistance = -1;
  private previousGeometry = -1;
  private cached?: EntrancePose;
  requested = 0;
  private onFrame?: (openingCamera: number, scroll: number) => void;
  watchFrame(listener: (openingCamera: number, scroll: number) => void) {
    this.onFrame = listener;
    return () => { this.onFrame = undefined; };
  }

  get duration() { return entranceTiming(this.start, this.opening).duration; }
  seek(seconds: number) {
    this.manual = true;
    this.time = Math.min(this.duration, Math.max(0, seconds));
  }
  play() { this.manual = false; }
  frameEdges(left: number, right: number) {
    if (this.opening && this.time <= .16) this.start = left - feet.x - 3.5;
    this.mark.exitDistance = right + 1;
  }
  returnFrom(x: number) {
    this.opening = false;
    this.start = x;
    this.time = this.handoff = 0;
    this.previousTime = -1;
    this.play();
  }
  present() {
    this.mark.present();
    const remaining = this.opening && this.start && this.cached ? this.cached.walkX / this.start : 0;
    this.onFrame?.(ease((remaining - .30) / .60), this.mark.progress);
  }
  advance(dt: number, reduced: boolean) {
    const duration = this.duration;
    if (reduced) this.time = duration;
    else if (!this.manual) this.time = Math.min(duration, this.time + dt * (this.requested > 0 ? 2.5 : 1));
    // Buffer early scroll during the entrance. A visitor already at rest
    // gets direct, reversible scrubbing without any time-dependent easing.
    if (this.time < duration) this.handoff = 0;
    else this.handoff = this.requested === 0 ? 1 : Math.min(1, this.handoff + dt / .32);
    const progress = reduced ? turnEnd : this.requested * ease(this.handoff);
    if (this.cached && this.time === this.previousTime && progress === this.previousProgress
      && this.previousDistance === this.mark.exitDistance && this.previousGeometry === this.mark.geometryVersion) return this.cached;
    this.previousGeometry = this.mark.geometryVersion;
    this.previousTime = this.time;
    this.previousProgress = progress;
    this.previousDistance = this.mark.exitDistance;
    this.mark.sample(progress);
    let pose: BodyPose = sampleEntrance(this.time, this.start, this.opening);
    if (progress > 0) pose = scrollBody(pose, this.mark);
    const step = pose.amount * Math.sin(pose.gait);
    const { rock, bob } = gaitMotion(step, pose.state === "dragging");
    const arm = leftArmAtGrip(this.mark.grip.x - feet.x, feet.y + this.mark.grip.y,
      pose.walkX, pose.yaw, pose.lean + rock, bob, scale);
    this.cached = { ...pose, arm };
    return this.cached;
  }
}
