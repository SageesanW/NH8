"use client";

import { useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export function StudioMotion() {
  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const root = document.querySelector("main");
    if (!root) return;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const context = gsap.context(() => {
        if (root.querySelector(".hero-copy")) {
          gsap.from(".hero-copy h1", { y: 26, opacity: 0, duration: .85, ease: "power3.out" });
          gsap.from(".hero-copy .action", { y: 16, opacity: 0, duration: .6, delay: .2, ease: "power2.out" });
        }
        root.querySelectorAll<HTMLElement>("[data-reveal]").forEach(block => {
          const lines = block.querySelectorAll(".reveal-line");
          gsap.from(lines.length ? lines : block, {
            yPercent: lines.length ? 110 : 0, y: lines.length ? 0 : 30,
            opacity: 0, duration: .8, stagger: .10, ease: "power3.out",
            scrollTrigger: { trigger: block, start: "top 88%", once: true },
          });
        });
        const rows = root.querySelectorAll(".service-row");
        if (rows.length) gsap.from(rows, {
          y: 26, opacity: 0, duration: .65, stagger: .10, ease: "power2.out",
          scrollTrigger: { trigger: root.querySelector(".services ol"), start: "top 87%", once: true },
        });
        const stage = root.querySelector(".public-cinema .stage");
        if (stage) gsap.to(stage, {
          "--light-shift": "22%", ease: "none",
          scrollTrigger: { trigger: root.querySelector(".cinema"), start: "top top", end: "bottom bottom", scrub: true },
        });
      }, root);
      return () => context.revert();
    });
    return () => media.revert();
  }, []);
  return null;
}
