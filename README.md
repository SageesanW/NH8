# NH8LABS · Phase 4

The homepage opens on the glossy NH8 mark. ClayRobot walks in from the left, turns back toward the upper-right wall of the 8, plants its left hand and leans onto it. Scrolling pulls the same 8 clockwise into infinity. The robot then walks right, towing NH∞ and its LABS signature as the studio section enters the viewport.

[Desktop sequence](docs/phase-4-sequence.jpg) · [Responsive contact close-ups](docs/phase-4-responsive.jpg)

## Run locally

Use Node.js 22.13 or newer. From the project directory:

```sh
npm ci
npm run dev
```

Open the URL printed by Next.js. Reload at the top and leave the pointer still to watch the automatic entrance. After the lean, scroll slowly through the turn, stop midway, then reverse. A faster scroll after the lean seeks directly to the requested pose. Scroll input during the entrance is buffered through the landing and handoff.

**Free walk** gives the original procedural character pointer guidance, waving and click/tap hops. **Contact pose** returns it to the grip. Scrolling while in Free walk brings it back into the sequence. Hops are available in Free walk so that a tap cannot break the cinematic grip. With reduced motion enabled, the page shows the completed NH∞ pose in normal document flow with a link to the studio.

To verify and serve a production build:

```sh
npm run typecheck
npm run lint
npm run build
npm start
```

## Shared Canons development/demo only

Production uses the original custom extruded N, H and 8. For the opt-in local Shared Canons preview, install Python 3 and FontTools and run:

```sh
npm run dev:font -- "/Users/sagee/Downloads/shared-canons-font.zip"
```

Open http://127.0.0.1:3189. The launcher reads the supplied OTF in memory and provides the N and H paths to a loopback development server. The supplied demo maps the digit 8 to a trial notice. Both versions use the independently extruded custom 8. A commercially licensed full font and a new geometry/contact review are required before promoting Shared Canons into production.

## How the interaction works

| Scroll progress after landing | Action |
| --- | --- |
| 0% | Idle lean, planted left hand and feet, subtle head and eye tracking. |
| 0–5.5% | Transfer weight into the loaded arm and pulse chartreuse at the grip. |
| 5.5–57% | Rotate the same beveled mesh through 90°. Reposition the letters to preserve the opening H–8 clearance. |
| 57–63% | Hold NH∞ at the end of the pull. |
| 63–100% | Accelerate the loaded walk. The shared displacement moves the robot, letters, LABS and their shadows. |

**One progress source.** `RobotStudy.tsx` sets up GSAP ScrollTrigger on the sticky hero. `entrance.ts` samples either elapsed entrance time or normalized scroll progress. The robot's existing WebGL loop presents the logo and robot from the same sample. During the drag, actual displacement sets the gait phase and planted-foot compensation. The loaded torso rocks less than in the free gait. Scrubbing backward evaluates the same poses in reverse.

**A grip on the mesh.** `markModel.ts` supplies the finished, beveled and raked geometry. In `composition.ts`, a plane at authored glyph y = 36 intersects the upper-right lobe. The outermost triangle-edge intersection supplies a persistent grip in the numeral's local coordinates, approximately (62, 37) in its centered, y-up plane. Each sample applies the eight pivot's current world matrix, including the turn, spacing adjustment and parent translation. The orthographic logo camera maps that point directly into the shared hero frame. The stored mesh depth identifies the surface point.

**Two cameras, one contact.** `rig.ts` intersects the robot camera ray through that frame point with the yawed arm plane, then removes foot-root translation, walking bob and torso roll. The resulting shoulder vector sets the angle and extension of the original left-arm distance field. Both soles stay planted through the pull. The hand follows one surface point from the lean through the drag.

**Framing and materials.** N and H retain their geometry. Their group shifts according to the measured left silhouette of the rotating 8, and LABS follows the resulting wordmark center. The material retains its purple lacquer and studio reflections. Portrait screens use a closer crop, centered figure and shorter scroll distance. Short landscape screens use a shallower stage. A ResizeObserver measures the frame edges for entrance and exit travel.

## Verification

The production scene was captured in Chrome at 1440 × 900, 820 × 1180, 390 × 844, 844 × 390 and 320 × 640. The captures cover the opening, left entrance, approach, first contact, resting lean, pull, 45° turn, completed infinity, drag and exit. The responsive sheet shows the hand at rest, midway through the turn and during towing. The font preview was also checked at desktop and portrait mobile sizes.

The hand tip was reconstructed independently from the WebGL uniforms and compared with the moving grip. During a 100-position desktop scrub, the largest projected error was 0.08 CSS pixels. Separate captures of the actual robot and logo silhouettes supplemented that numerical check. Browser checks included reverse scrubbing, large scroll jumps, a live desktop-to-mobile resize, Free walk, return to contact, reduced motion the next-section link and a WebGL2-unavailable fallback. The viewport tests used Chrome emulation; physical iOS Safari and Android GPU performance remain unverified.

For a replacement 8, verify two open counters at 90°, a centered pivot, a valid upper-right triangle intersection, H clearance and reachable wrist positions across the entire sweep before promoting the geometry. The robot is a separate procedural renderer, so changes to either camera or the arm field require a rendered contact check.
