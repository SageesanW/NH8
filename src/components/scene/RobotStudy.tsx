"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import ClayRobot, { type ClayRobotProps } from "@/components/robot/ClayRobot";
import { cameraProps, frame, turnEnd } from "./composition";
import type { LocalDemoLetters } from "./markPaths";
import { EntranceTrack } from "./entrance";
import { HeroMark } from "./HeroMark";

const robot = {
  colors: { clay: "#ae98cb", visor: "#181323", eyes: "#ff925a" },
  background: { top: "#211b2d", bottom: "#211b2d", shadow: "#0d0c14", shadowDepth: 75 },
  advanced: { sunAngle: 29, sunElevation: 35, gradientCurve: 1 },
  foreground: true,
  ...cameraProps,
} satisfies ClayRobotProps;

export function RobotStudy({ demoLetters, children, diagnostics = false }: { demoLetters?: LocalDemoLetters; children?: ReactNode; diagnostics?: boolean }) {
  const [track] = useState(() => new EntranceTrack());
  const [free, setFree] = useState(false);
  const section = useRef<HTMLElement>(null);
  const film = useRef<HTMLDivElement>(null);
  const freeButton = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const stage = film.current!.parentElement!;
    const sticky = section.current!;
    let lastCamera = -1, lastLight = -1, copyHidden = false;
    const reducedPreference = matchMedia("(prefers-reduced-motion: reduce)");
    const heroCopy = sticky.querySelector<HTMLElement>(".hero-copy");
    const footerCopy = sticky.querySelector<HTMLElement>(".hero-footer");
    const stopWatching = diagnostics ? undefined : track.watchFrame((camera, progress) => {
      if (lastCamera !== camera) {
        film.current?.style.setProperty("--camera", String(camera));
        lastCamera = camera;
      }
      const hidden = progress >= .1 && !reducedPreference.matches;
      if (hidden !== copyHidden) {
        if (heroCopy) heroCopy.inert = hidden;
        if (footerCopy) footerCopy.inert = hidden;
        copyHidden = hidden;
      }
      if (lastLight !== progress) {
        sticky.style.setProperty("--depart", String(Math.max(0, (progress - .63) / .37)));
        sticky.style.setProperty("--prompt", String(Math.max(0, 1 - progress * 10)));
        lastLight = progress;
      }
    });
    const updateEdges = () => {
      const width = film.current!.offsetWidth;
      if (!width) return;
      const left = film.current!.offsetLeft - width / 2;
      track.frameEdges(-left * frame.width / width, (stage.clientWidth - left) * frame.width / width);
    };
    updateEdges();
    const resize = new ResizeObserver(updateEdges);
    resize.observe(stage);
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const sync = (self: ScrollTrigger) => {
        track.requested = self.progress;
        if (freeButton.current) freeButton.current.disabled = self.progress > 0;
        if (self.progress > 0) setFree(false);
      };
      ScrollTrigger.create({ trigger: section.current, start: "top top", end: "bottom bottom",
        onRefresh: sync, onUpdate: sync });
    });
    media.add("(prefers-reduced-motion: reduce)", () => {
      track.requested = turnEnd;
      track.advance(0, true);
      track.present();
      setFree(false);
    });
    return () => { stopWatching?.(); media.revert(); resize.disconnect(); };
  }, [track, diagnostics]);

  return (
    <section ref={section} className={diagnostics ? "cinema" : "cinema public-cinema"} aria-label="NH8LABS cinematic wordmark">
      <div className="cinema-sticky">
        {children}
        {!diagnostics && <div className="hero-copy">
          <h1>Ambitious ideas.<br/>Beautifully engineered.</h1>
          <Link className="action" href="/contact">Start a project <span aria-hidden="true">↗</span></Link>
        </div>}
        <figure>
          <div className="stage">
            <div ref={film} className="film" style={{ aspectRatio: `${frame.width} / ${frame.height}` }}>
              <ClayRobot {...robot} track={free ? undefined : track} />
              <HeroMark demoLetters={demoLetters} motion={track.mark} />
            </div>
            {diagnostics && <div className="frame-marks" aria-hidden="true"><i /><i /><i /><i /></div>}
            {diagnostics && <p className="webgl-message" role="status">WebGL2 is required for the animated character.</p>}
          </div>
          {diagnostics ? <figcaption className="caption flex items-end justify-between gap-5">
            <div>
              <p className="kicker">Interactive character study</p>
              <h1 id="scene-title">Clay Robot<span aria-hidden="true">.</span></h1>
            </div>
            <div className="scene-controls">
              <div className="mode-switch" role="group" aria-label="Robot behavior">
                <button type="button" aria-pressed={!free} onClick={() => setFree(false)}>Contact pose</button>
                <button ref={freeButton} type="button" aria-pressed={free} onClick={() => setFree(true)}>Free walk</button>
              </div>
              <p className="interaction">{free ? "Move to guide · Tap to hop" : "Scroll to pull the 8"}</p>
            </div>
            <a className="skip-scene" href="#studio">Skip to the studio ↓</a>
          </figcaption> : <figcaption className="hero-footer">
            <span>Software <i/> AI <i/> Digital experiences</span>
            <a href="#about">Explore the studio <b aria-hidden="true">↓</b></a>
          </figcaption>}
        </figure>
      </div>
    </section>
  );
}
