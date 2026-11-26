"use client";

import { useEffect, useRef, useState } from "react";
import ClayRobot from "../robot/ClayRobot";
import type { EntrancePose, RobotMotionTrack } from "./entrance";
import { ease } from "./composition";

type Reaction = "greeting" | "curious" | "welcome";

export class ReactionTrack implements RobotMotionTrack {
  active = false;
  gaze = 0;
  private seconds = 0;
  private selected = -1;
  private pending = -1;
  private dwell = 0;
  private serviceTime = 3;
  private readonly seen = new Set<number>();
  private service = -1;
  private input = "";
  private settled = false;
  private pose?: EntrancePose;
  private onPresent?: (x: number, y: number, phase: string) => void;
  private peekX = -9;
  private peekY = 0;
  private phase = "rest";

  constructor(private reaction: Reaction) {}
  watch(listener: (x: number, y: number, phase: string) => void) {
    this.onPresent = listener;
    return () => { this.onPresent = undefined; };
  }
  selectService(index: number) {
    this.gaze = -.10 + .08 * index;
    if (index !== this.selected) {
      this.selected = index;
      this.pending = index;
      this.dwell = 0;
    }
  }
  present() { this.onPresent?.(this.peekX, this.peekY, this.phase); }
  returnFrom() {}

  advance(dt: number, reduced: boolean): EntrancePose {
    this.seconds = reduced ? 4.5 : Math.min(4.5, this.seconds + (this.active ? dt : 0));
    if (this.active && this.pending >= 0) {
      this.dwell = Math.min(.2, this.dwell + dt);
      if (this.dwell === .2 && !this.seen.has(this.pending)) {
        this.seen.add(this.pending);
        if (!reduced) { this.service = this.pending; this.serviceTime = 0; }
      }
    }
    this.serviceTime = reduced ? 3 : Math.min(3, this.serviceTime + (this.active ? dt : 0));
    const input = [this.seconds, this.serviceTime, this.service, this.gaze, reduced].join("/");
    if (this.pose && input === this.input && this.settled) return this.pose;
    this.input = input;
    const t = this.seconds;
    let raise = .28, extension = 0, pitch = this.gaze, roll = -.10, joy = 0, eyeOpen = 1;
    this.phase = "rest";

    if (this.reaction === "greeting") {
      // A short partial peek gives the eyes a beat before the whole head
      // comes out. The overshoot settles with both ears clear of the wall.
      const pop = ease((t - .28) / .48);
      const settle = ease((t - .76) / .26);
      this.peekX = 12 - 24 * pop + 3 * settle;
      this.peekY = -3 * Math.sin(Math.PI * pop);
      const look = ease((t - .80) / .4) * (1 - ease((t - 3) / .5));
      const wave = ease((t - 1.25) / .32) * (1 - ease((t - 2.7) / .42));
      const sway = .25 * wave * Math.sin(2 * Math.PI * 1.6 * (t - 1.57));
      raise += 1.72 * wave + sway;
      extension = .7 * wave;
      roll -= .12 * Math.sin(Math.PI * pop) + .04 * look;
      pitch -= .065 * look;
      joy = .9 * wave;
      this.phase = t < .28 ? "eyes-first" : t < 1.02 ? "pop" : t < 1.25 ? "look" : t < 3.12 ? "double-wave" : "rest";
    } else if (this.reaction === "welcome") {
      const wave = ease((t - .35) / .45) * (1 - ease((t - 2.35) / .5));
      raise += 1.72 * wave + .22 * wave * Math.sin(13 * t);
      extension = .58 * wave;
      joy = .8;
    } else {
      const u = this.serviceTime;
      const tilt = Math.sin(Math.PI * ease(u / 1.5));
      const surprise = ease(u / .15) * (1 - ease((u - .55) / .4));
      const nod = Math.sin(2 * Math.PI * ease(u / 1.35));
      switch (this.service) {
        case 0:
          roll -= .18 * tilt;
          pitch -= .035 * tilt;
          this.phase = u < 1.5 ? "thoughtful-tilt" : "rest";
          break;
        case 1:
          eyeOpen += .35 * surprise;
          pitch += .06 * surprise;
          roll += .05 * surprise;
          this.phase = u < .95 ? "aha" : "rest";
          break;
        case 2:
          joy = .75 * Math.sin(Math.PI * ease(u / 1.6));
          pitch -= .13 * nod;
          this.phase = u < 1.6 ? "cheerful-nod" : "rest";
          break;
        case 3:
          pitch += .19 * ease(u / .35) * (1 - ease((u - .65) / .35));
          pitch -= .11 * Math.sin(2 * Math.PI * ease((u - 1) / .95));
          joy = .30 * Math.sin(Math.PI * ease((u - 1) / .95));
          this.phase = u < 1 ? "upward-glance" : u < 1.95 ? "confident-nod" : "rest";
          break;
      }
    }

    const follow = (previous: number | undefined, target: number) => {
      if (reduced || previous === undefined || Math.abs(previous - target) < .0001) return target;
      return previous + (target - previous) * (1 - Math.exp(-12 * dt));
    };
    const lookYaw = this.reaction === "greeting" && t > .8 && t < 3 ? -.40 : -.28;
    const next: EntrancePose = {
      state: "idle", slope: 0, walkX: 0, walkV: 0, gait: 0, amount: 0, stance: 0,
      lean: .04, reach: 1, idle: 0, yaw: -.10,
      arm: { raise, extension },
      lookYaw: follow(this.pose?.lookYaw, lookYaw),
      lookPitch: follow(this.pose?.lookPitch, pitch),
      headRoll: follow(this.pose?.headRoll, roll),
      joy: follow(this.pose?.joy, joy), eyeOpen: follow(this.pose?.eyeOpen, eyeOpen),
    };
    this.settled = next.lookYaw === lookYaw && next.lookPitch === pitch && next.headRoll === roll && next.joy === joy && next.eyeOpen === eyeOpen;
    this.pose = next;
    return next;
  }
}

export function SectionBot({ reaction }: { reaction: Reaction }) {
  const root = useRef<HTMLDivElement>(null);
  const [track] = useState(() => new ReactionTrack(reaction));
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const host = root.current!;
    const section = host.closest("section, main")!;
    const unwatch = track.watch((x, y, phase) => {
      if (reaction === "greeting") {
        host.style.setProperty("--peek-x", `${x}%`);
        host.style.setProperty("--peek-y", `${y}%`);
      }
      if (host.dataset.reaction !== phase) host.dataset.reaction = phase;
    });
    let raf = 0;
    let visible = false;
    let hovered: HTMLElement | null = null;
    const render = () => {
      raf = 0;
      if (!visible || !host.offsetWidth) return;
      setMounted(true);
      const bounds = section.getBoundingClientRect();
      const leaving = reaction === "greeting" ? bounds.top < -innerHeight * .12 : bounds.bottom < innerHeight * .25;
      const entered = bounds.top < innerHeight * .77 && !leaving;
      track.active = entered;
      host.dataset.visible = String(entered);
      if (reaction === "curious") {
        const y = Math.max(100, Math.min(bounds.height - host.offsetHeight - 50, innerHeight * .30 - bounds.top));
        host.style.top = `${y}px`;
        const rows = [...section.querySelectorAll<HTMLElement>(".service-row")];
        const scrollActive = rows.reduce((best, row, i) =>
          Math.abs(row.getBoundingClientRect().top - innerHeight * .47) <
          Math.abs(rows[best].getBoundingClientRect().top - innerHeight * .47) ? i : best, 0);
        const active = hovered?.matches(":hover") ? rows.indexOf(hovered) : scrollActive;
        rows.forEach((row, i) => row.dataset.active = String(i === active));
        track.selectService(active);
      }
    };
    const schedule = () => { if (visible && !raf) raf = requestAnimationFrame(render); };
    const observe = new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      if (visible) render(); else track.active = false;
    }, { rootMargin: "100px" });
    observe.observe(section);
    const hover = (event: PointerEvent) => {
      if (reaction !== "curious" || event.pointerType === "touch") return;
      const row = (event.target as Element).closest<HTMLElement>(".service-row");
      hovered = row ?? null;
      render();
    };
    const leave = () => { hovered = null; schedule(); };
    section.addEventListener("pointermove", hover as EventListener);
    section.addEventListener("pointerleave", leave);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      unwatch(); observe.disconnect(); cancelAnimationFrame(raf);
      section.removeEventListener("pointermove", hover as EventListener);
      section.removeEventListener("pointerleave", leave);
      window.removeEventListener("scroll", schedule); window.removeEventListener("resize", schedule);
    };
  }, [reaction, track]);

  return <div ref={root} className={`section-bot section-bot-${reaction}`} data-visible="false" aria-hidden="true">
    <div className="reaction-character">
      {mounted && <ClayRobot
        track={track} foreground wave={false} glance={0}
        colors={{ clay: "#AE98CB", visor: "#181323", eyes: "#FF925A" }}
        scale={88} advanced={{ sunAngle: 29, sunElevation: 35 }}
        style={{ pointerEvents: "none" }}
      />}
    </div>
    <div className="reaction-wall"/>
  </div>;
}
