# NH8LABS · Cinematic homepage

The homepage uses the approved black studio direction, with a short editorial headline, an orange project CTA and the glossy NH8 mark. ClayRobot walks in from the left, turns back toward the upper-right wall of the 8, plants its left hand and leans onto it. Scrolling pulls the same 8 clockwise into infinity. The robot then walks right, towing NH∞ and its LABS signature as the studio introduction enters the viewport. Services and the project inquiry CTA follow.

[Current desktop and Contact screenshots](docs/studio-desktop.jpg) · [Current responsive screenshots](docs/studio-responsive.jpg) · [Live browser recording](docs/studio-motion.mp4) · [Rendered hand contact](docs/studio-grip.jpg)

## Studio layout and ClayBot reactions

The landscape backdrop has been replaced by a solid space-black studio surface with a small local lavender reflection. About, Services and Contact continue the same grid, with deep-lavender panels marking the character’s corner appearances.

`SectionBot.tsx` mounts the existing procedural ClayRobot as a section approaches the viewport. It supplies a small reaction track through the existing renderer interface. About greets once, Services follows the active row with its gaze, and Contact uses the original cheerful eye expression and a short wave. The character retracts as its section leaves. The greeting clock pauses offscreen and finishes once per page visit. The renderer retains its visibility and adaptive-resolution controls. Hidden mobile Contact-page artwork does not mount a canvas.

The eye smile reuses the original `eyeSD` joy expression. The only additional renderer channel forwards an optional pose joy value. The hero reuses the foot-based rig and gait. Its orange mesh now deforms continuously during rotation, with the contact point sampled from the moving bevel. The hero’s layout edge calculation accounts for the offset framing on short landscape screens.

The header and hero use Albatross N/H outlines generated from the bundled SIL OFL font. The independent orange 8 retains its custom morph geometry. Earlier local typography trials below are historical.

## Current verification

TypeScript, ESLint with zero warnings and the production build pass. Chrome captures cover 1440 × 900, 820 × 1180, 390 × 844, 844 × 390 and 320 × 640. The rendered entrance, hand contact, 45° turn, completed infinity, loaded step, drag, reverse scrub and all three section reactions were inspected.

Independent reconstruction from the WebGL uniforms measured a maximum tested hand-to-grip discrepancy below 0.16 CSS pixels across those viewport samples. Browser tests also exercised a live desktop-to-mobile resize, service hover gaze, keyboard menu dismissal, invisible hero control focus, reduced-motion flow, WebGL2-unavailable navigation, developer Free walk and return-to-contact, and the contents of the actual downloaded inquiry file.

The browser recording is an actual screencast of the running implementation. Tests use Chrome viewport emulation. Physical iOS Safari, Android GPU performance and production hosting remain outside this local verification.

Historical Phase 4 reference frames remain in `docs/phase-4-sequence.jpg` and `docs/phase-4-responsive.jpg`.

## Site palette and project inquiries

Space black (`#080910`) anchors the environment. Deep lavender (`#785AA6`) colors the N and H lacquer, with lighter lavender for ClayRobot. Sunrise orange (`#FF925A`) identifies the independent 8, the robot’s eyes, grip energy, keyboard focus and primary actions. Off-white supports readable text. The SVG fallback and favicon use the same palette.

The homepage CTA opens `/contact`. Visitors can validate and download their inquiry as a local UTF-8 text file. The form collects its values into a typed inquiry object before handing it to the download function. A future delivery adapter can consume this object once an authorized destination is available.

## Run locally

Use Node.js 22.13 or newer. From the project directory:

```sh
npm ci
npm run dev
```

Open the URL printed by Next.js. Reload at the top and leave the pointer still to watch the automatic entrance. After the lean, scroll slowly through the turn, stop midway, then reverse. A faster scroll after the lean seeks directly to the requested pose. Scroll input during the entrance is buffered through the landing and handoff.

On the development-only `/dev/scene` route, **Free walk** gives the original procedural character pointer guidance, waving and click/tap hops. **Contact pose** returns it to the grip. Scrolling while in Free walk brings it back into the sequence. Hops are available in Free walk so that a tap cannot break the cinematic grip. With reduced motion enabled, the page shows the completed NH∞ pose in normal document flow with a link to the studio.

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
| 0–5.5% | Transfer weight into the loaded arm and pulse sunrise orange at the grip. |
| 5.5–57% | Rotate the same beveled mesh through 90°. Reposition the letters to preserve the opening H–8 clearance. |
| 57–63% | Hold NH∞ at the end of the pull. |
| 63–100% | Accelerate the loaded walk. The shared displacement moves the robot, letters, LABS and their shadows. |

**One progress source.** `RobotStudy.tsx` sets up GSAP ScrollTrigger on the sticky hero. `entrance.ts` samples either elapsed entrance time or normalized scroll progress. The robot's existing WebGL loop presents the logo and robot from the same sample. During the drag, actual displacement sets the gait phase and planted-foot compensation. The loaded torso rocks less than in the free gait. Scrubbing backward evaluates the same poses in reverse.

**A grip on the mesh.** `markModel.ts` supplies the finished, beveled and raked geometry. In `composition.ts`, a plane at authored glyph y = 36 intersects the upper-right lobe. The outermost triangle-edge intersection supplies a persistent grip in the numeral's local coordinates, approximately (62, 37) in its centered, y-up plane. Each sample applies the eight pivot's current world matrix, including the turn, spacing adjustment and parent translation. The orthographic logo camera maps that point directly into the shared hero frame. The stored mesh depth identifies the surface point.

**Two cameras, one contact.** `rig.ts` intersects the robot camera ray through that frame point with the yawed arm plane, then removes foot-root translation, walking bob and torso roll. The resulting shoulder vector sets the angle and extension of the original left-arm distance field. Both soles stay planted through the pull. The hand follows one surface point from the lean through the drag.

**Framing and materials.** N and H retain their geometry. Their group shifts according to the measured left silhouette of the rotating 8, and LABS follows the resulting wordmark center. The materials use reflective deep lavender and sunrise orange lacquer. Portrait screens use a closer crop, centered figure and shorter scroll distance. Short landscape screens use a shallower stage. A ResizeObserver measures the frame edges for entrance and exit travel.

## Verification

The Phase 4 baseline was captured in Chrome at 1440 × 900, 820 × 1180, 390 × 844, 844 × 390 and 320 × 640. The captures cover the opening, left entrance, approach, first contact, resting lean, pull, 45° turn, completed infinity, drag and exit. The responsive sheet shows the hand at rest, midway through the turn and during towing. The font preview was also checked at desktop and portrait mobile sizes.

The hand tip was reconstructed independently from the WebGL uniforms and compared with the moving grip. During a 100-position desktop scrub, the largest projected error was 0.08 CSS pixels. Separate captures of the actual robot and logo silhouettes supplemented that numerical check. Browser checks included reverse scrubbing, large scroll jumps, a live desktop-to-mobile resize, Free walk, return to contact, reduced motion the next-section link and a WebGL2-unavailable fallback. The viewport tests used Chrome emulation; physical iOS Safari and Android GPU performance remain unverified.

For a replacement 8, verify two open counters at 90°, a centered pivot, a valid upper-right triangle intersection, H clearance and reachable wrist positions across the entire sweep before promoting the geometry. The robot is a separate procedural renderer, so changes to either camera or the arm field require a rendered contact check.

## Adgeo local typography trial

The Adgeo trial uses Ahmet Demir’s original vector glyphs from pages 17 (N), 8 (H) and 35 (8) of the Illustrator alphabet linked on the designer’s Behance page. This download has a personal-use label. The trial is development-only pending a license suitable for the production site.

Start a separate development server with `NH8_ADGEO_PREVIEW="$PWD/.local/adgeo-preview.json" npm run dev -- --hostname 127.0.0.1 --port 3190`. The JSON contains extracted N/H/eight paths, bevel and depthOffset values. Both the header and hero use these paths. The same 8 mesh rotates about its centered pivot. Production builds ignore this preview environment and use the existing production mark.

Adgeo’s genuine numeral has narrow slit counters. Its 90-degree pose reads as a horizontal block, so the preview has a weaker infinity silhouette than the production numeral. Desktop and mobile rendered checks, TypeScript, lint and production build passed.

## Coastal Change local typography trial

The current Coastal Change trial uses the genuine N and H outlines from `Coastal Change Demo.otf` by 177Studio. The archive and license are stored in ignored `.local/` for development only. Uniform scaling preserves the N and H proportions. Both trial font files replace the digit 8 with a trial-license notice. The existing orange custom 8 remains in both header and hero, centered on its original pivot. The licensed full font is needed to evaluate Coastal Change’s genuine numeral.

To recreate the outlines from the distributor’s trial ZIP and open the preview:

```sh
python3 scripts/preview-coastal.py .local/coastal-change-demo.zip .local/coastal-preview.json
NH8_WORDMARK_PREVIEW="$PWD/.local/coastal-preview.json" npm run dev -- --hostname 127.0.0.1 --port 3191
```

The header and hero use the same glyph paths. Each hero glyph remains independently extruded. Production ignores the trial paths. A suitable commercial license is required before adopting this font in the public site.

Source https://www.1001fonts.com/coastal-change-demo-font.html
Designer’s trial policy https://177studio.com/trial-fonts/

[Coastal Change rendered trial](docs/coastal-preview.jpg). Desktop and mobile were inspected through lean, turn, drag and reverse scrolling. TypeScript, lint and production build passed. Coastal Change outlines were absent from the checked production output.

## Current local preview

The default development site now selects the locally supplied Coastal Change N/H outlines when `.local/coastal-preview.json` exists. Open the running preview at http://127.0.0.1:3188. The trial replaces its digit 8 with a notice, so the rotating orange 8 remains the existing custom mesh. The personal-use trial stays excluded from production builds.

The section reactions bring the full head and ears clear of the lavender panel. Service text reserves additional room for this on desktop, tablet and mobile.

[Coastal Change and full-head reactions](docs/full-head-preview.jpg). Browser inspection covered desktop, tablet, portrait mobile, narrow mobile and landscape. TypeScript, lint and the production build passed.

## Fluid infinity and studio motion

[Current transformation and section motion](docs/fluid-infinity.jpg) · [Live animation recording](docs/fluid-motion.mp4)

The orange 8 retains one Mesh, one centered pivot and paired vertex positions throughout the pull. `fluidEight.ts` defines corresponding architectural and rounded contours, matching bevel rings and a narrower final waist. A GPU morph follows the same scroll sample as the 90-degree turn. The front and back caps are tessellated against the current concave outline so they do not fold across the tightening waist.

`composition.ts` stores both endpoints of the grip from the same bevel edge. It interpolates that point by the current morph weight before applying the mesh world matrix. The existing robot camera and shoulder solve use this moving target. Logo clearance uses the deformed silhouette. Reverse scrubbing evaluates the same shape and grip.

`StudioMotion.tsx` adds the hero headline entrance, staggered section headings, service-row reveals and a scroll-driven studio light. Lavender panels open with the character peek. Actions and inquiry fields receive short hover/focus transitions. GSAP contexts and media queries clean up on route changes. Reduced motion presents the content immediately and uses static panels.

Final checks passed TypeScript, lint and production build. The five viewport tests included visible contact throughout the turn, reverse scrolling, resizing and all section reactions. Maximum sampled hand error was below 0.14 CSS pixels. A geometry check covered 101 morph samples with zero folded front-cap triangles. Reduced-motion flow, WebGL fallback, navigation and the downloaded inquiry file were verified in Chrome. Physical-device performance remains unverified.

## About and Services reactions

[Rendered reaction poses](docs/section-reactions.jpg) · [Live browser recording](docs/section-reactions.mp4)

`SectionBot.tsx` drives the original ClayRobot renderer through `RobotMotionTrack`. About starts with a brief eyes-first peek, then brings the full head and ears out, looks toward the heading, smiles through two small waves, and rests. Its panel pose ducks back as the section scrolls away. The greeting clock advances only while active and does not restart when revisiting the section.

Services selects the row nearest 47% of viewport height. Desktop pointer hover takes priority while the row remains hovered. After 200 ms on a row, it plays one reaction per mounted page visit: Software tilts thoughtfully, AI widens its eyes, Web & Mobile gives a cheerful nod, and Cloud glances upward before a confident nod. Revisiting rows still redirects gaze without replaying the gesture. Short smoothing transitions prevent abrupt head and eye changes.

The existing arm, head and happy-eye controls supply the poses. The optional `EntrancePose.eyeOpen` channel scales the original renderer's eye height for the AI expression. Hero contact, fluid infinity morph and drag continue through their existing controller. Reduced motion skips the timed gestures and presents a settled full-head pose. Offscreen canvases retain their existing pause behavior.

Verification passed TypeScript, lint and production build. Chrome browser checks covered 1440×900, 820×1180, 390×844, 844×390 and 320×640. Recorded WebGL uniforms confirmed two waves and all four service gestures, including wider AI eyes; revisits did not replay them. Reduced motion, hero reverse scrubbing and rendered contact were checked. Maximum sampled hero hand error remained below 0.14 CSS pixels. Physical mobile devices remain unverified.

## Albatross production wordmark (current)

The current header and hero both use Albatross N/H, including production builds. The source is `public/fonts/albatross/Albatross.otf`; its original license is bundled in `public/fonts/albatross/OFL.txt`. Generated vector paths and their bevel calibration live in `src/components/scene/albatross.json`, imported by `markPaths.ts`. The original custom 8, centered pivot, morph and grip remain unchanged. Each glyph retains separate extrusion controls.

Run `npm run font:albatross` after deliberately replacing the font file to regenerate N/H outlines (Python 3 and FontTools required only for regeneration). Commit the JSON, font and license together. Normal development and Vercel builds need neither Python nor any Downloads files. Historical font trials remain opt-in through the preview environment variables and are excluded from production.

The Albatross layout uses the existing local trial calibration: 121 design units of letter width, 138 of height, a 15-unit N–H gap and 1.2-unit bevel. The 8's geometry-dependent grip and floor anchor are unchanged.

Albatross production verification passed TypeScript, lint and build. Desktop (1440×900) and mobile (390×844) Chrome checks confirmed exact Albatross N/H paths in both header and hero, real WebGL rendering, reverse scrubbing, infinity morph, drag and section reactions. Maximum sampled hand contact error was 0.065 CSS pixels.
