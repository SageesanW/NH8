"use client";

import { eightPath } from "./fluidEight";
import { useEffect, useMemo, useRef } from "react";
import { eightPivot, feet, frame, mark, markY, type WordmarkMotion } from "./composition";
import { letters, markGlyphs, type LocalDemoLetters } from "./markPaths";

export function HeroMark({ demoLetters, motion }: { demoLetters?: LocalDemoLetters; motion: WordmarkMotion }) {
  const glyphs = useMemo(() => markGlyphs(demoLetters), [demoLetters]);
  const ref = useRef<HTMLCanvasElement>(null);
  const art = useRef<SVGGElement>(null);
  const numeral = useRef<SVGGElement>(null);
  const caption = useRef<HTMLSpanElement>(null);
  const pulse = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let mounted = true;
    let model: ReturnType<typeof import("./markModel").mountMark>;
    function present() {
      const x = mark.x + motion.drag;
      canvas!.parentElement!.setAttribute("aria-label", motion.angle >= Math.PI / 2 ? "NH infinity Labs" : "NH8 Labs");
      art.current?.setAttribute("transform", `translate(${x} ${markY}) scale(${mark.unit})`);
      for (const letter of art.current?.querySelectorAll("[data-letter]") ?? []) {
        letter.setAttribute("transform", `translate(${motion.letters.position.x} 0)`);
      }
      numeral.current?.setAttribute("transform", `translate(${motion.spread} ${-motion.eight.position.y - eightPivot.y}) rotate(${motion.angle * 180 / Math.PI} ${eightPivot.x} ${eightPivot.y})`);
      if (caption.current) caption.current.style.left = `${100 * (x + (201 + (motion.spread + motion.letters.position.x) / 2) * mark.unit) / frame.width}%`;
      if (pulse.current) {
        pulse.current.style.left = `${100 * motion.grip.x / frame.width}%`;
        pulse.current.style.top = `${-100 * motion.grip.y / frame.height}%`;
        pulse.current.style.opacity = String(.72 * motion.pulse);
        pulse.current.style.scale = String(.65 + motion.pulse * .7);
      }
      canvas!.parentElement!.style.setProperty("--shadow-x", String(100 * (x + (200 + (motion.spread + motion.letters.position.x) / 2) * mark.unit) / frame.width) + "%");
      if (canvas!.style.visibility !== "visible") {
        for (const path of canvas!.parentElement!.querySelectorAll("[data-fluid-eight]")) path.setAttribute("d",eightPath(motion.morph));
      }
      model?.draw();
    }
    let lastDrag = NaN, lastProgress = NaN;
    const unsubscribe = motion.subscribe(() => {
      if (lastProgress !== motion.progress || lastDrag !== motion.drag) {
        lastProgress = motion.progress; lastDrag = motion.drag; present();
      }
    });
    present();
    function lost() { canvas!.style.visibility = "hidden"; present(); }
    function restored() { canvas!.style.visibility = "visible"; }
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", restored);
    import("./markModel").then(({ mountMark }) => {
      if (!mounted) return;
      model = mountMark(canvas, glyphs, motion);
      if (model) { restored(); present(); }
    }).catch(() => { if (mounted) lost(); });
    return () => {
      mounted = false;
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", restored);
      unsubscribe();
      model?.dispose();
    };
  }, [glyphs, motion]);
  return (
    <div role="img" aria-label="NH8 Labs" className="hero-mark">
      <div className="ground-shadow" aria-hidden="true" style={{ top: `${100 * feet.y / frame.height}%` }} />
      <svg aria-hidden="true" viewBox={`0 0 ${frame.width} ${frame.height}`}>
        <defs>
          <linearGradient id="enamel" x2=".2" y2="1" gradientUnits="objectBoundingBox">
            <stop stopColor="#ad9ac6" />
            <stop offset=".2" stopColor="#58466e" />
            <stop offset=".5" stopColor="#080910" />
            <stop offset=".75" stopColor="#785aa6" />
            <stop offset="1" stopColor="#ae92ce" />
          </linearGradient>
          <linearGradient id="sunriseEnamel" x2=".2" y2="1" gradientUnits="objectBoundingBox">
            <stop stopColor="#ffb58e" />
            <stop offset=".2" stopColor="#ba5934" />
            <stop offset=".5" stopColor="#472218" />
            <stop offset=".75" stopColor="#eb7949" />
            <stop offset="1" stopColor="#ff925a" />
          </linearGradient>
        </defs>
        <g ref={art} transform={`translate(${mark.x} ${markY}) scale(${mark.unit})`}>
        {glyphs.map(({ name, d, bevel, depthOffset }) => (
          <g data-letter={name === "eight" ? undefined : name} ref={name === "eight" ? numeral : undefined} key={name} fillRule="evenodd" strokeWidth={2 * bevel} strokeLinejoin="round">
            <path data-fluid-eight={name === "eight" && d === letters.eight ? true : undefined} transform={`translate(${depthOffset.x} ${depthOffset.y})`} d={d} fill={name === "eight" ? "#472218" : "#282134"} stroke={name === "eight" ? "#603021" : "#665779"} />
            <path data-fluid-eight={name === "eight" && d === letters.eight ? true : undefined} transform={`translate(${-depthOffset.x} ${-depthOffset.y})`} d={d} fill={name === "eight" ? "url(#sunriseEnamel)" : "url(#enamel)"} stroke={name === "eight" ? "#ba5934" : "#78638e"} paintOrder="stroke" />
          </g>
        ))}
        </g>
      </svg>
      <canvas ref={ref} aria-hidden="true" />
      <span ref={pulse} className="grip-pulse" aria-hidden="true" />
      <span ref={caption} className="labs-signature" style={{
        left: `${100 * (mark.x + 201 * mark.unit) / frame.width}%`,
        top: `${100 * (feet.y + .27) / frame.height}%`,
      }} aria-hidden="true">
        <svg viewBox="0 0 82 14" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M1 1v12h12 M22 13l6-12h1l6 12 M25 8.5h7
                   M45 13V1h6.4c5.5 0 5.4 5.6.1 5.6H45m6.5 0c6.6 0 6.5 6.4 0 6.4H45
                   M80.5 3C77.7-.4 68.8.4 68.8 4c0 4.4 12 1.1 12 5.8 0 3.9-9.1 4.7-12.5.9" />
        </svg>
      </span>
    </div>
  );
}
