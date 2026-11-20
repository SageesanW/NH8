// Scene units measured from the midpoint between the feet. These constants
// also feed the original GLSL shoulder and arm equations.
export const robotCamera = { height: 3.33, referenceHeight: 9, distance: 30 };
export const shoulder = { x: 1.017, y: 1.62, z: 0.05 };
export const arm = { center: 0.3, radius: 0.37, stretch: 0.5 };

export function gaitMotion(step: number, dragging: boolean) {
  return { rock: -(dragging ? .032 : .075) * step, bob: (dragging ? .022 : .05) * Math.abs(step) };
}

export type ContactArm = { raise: number; extension: number };

export function rightHandTip({ raise, extension }: ContactArm) {
  const length = arm.center + arm.radius + 2 * arm.stretch * extension;
  return {
    x: shoulder.x + length * Math.sin(raise),
    y: shoulder.y - length * Math.cos(raise),
    z: shoulder.z,
  };
}

// Transform the fixed contact into shoulder space. The signed angle is
// measured from the hanging arm; length controls the original clay stretch.
export function armAtContact(target: ReturnType<typeof rightHandTip>, roll: number): ContactArm {
  const c = Math.cos(roll), s = Math.sin(roll);
  const x = c * target.x + s * target.y - shoulder.x;
  const y = -s * target.x + c * target.y - shoulder.y;
  return {
    raise: Math.atan2(x, -y),
    extension: Math.max(0, Math.min(1, (Math.hypot(x, y) - arm.center - arm.radius) / (2 * arm.stretch))),
  };
}

// Invert the perspective projection onto the yawed arm plane before undoing
// torso roll. The left hand is the mirror of the original right-arm SDF.
export function leftArmAtGrip(screenX: number, screenY: number, rootX: number,
  yaw: number, roll: number, lift: number, scale: number): ContactArm {
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  const k = scale / robotCamera.distance;
  const x = (screenX * (1 - k * cy * shoulder.z) - rootX - sy * shoulder.z)
    / (cy - screenX * k * sy);
  const z = cy * shoulder.z - sy * x;
  const cameraY = robotCamera.height / scale;
  const y = cameraY + (screenY - cameraY) * (1 - k * z) - lift;
  const c = Math.cos(roll), s = Math.sin(roll);
  const outward = -(c * x + s * y) - shoulder.x;
  const down = shoulder.y - (-s * x + c * y);
  return {
    raise: Math.atan2(outward, down),
    extension: Math.max(0, Math.min(1, (Math.hypot(outward, down) - arm.center - arm.radius) / (2 * arm.stretch))),
  };
}
