"use client";

import Link from "next/link";
import { letters } from "../scene/markPaths";
import { useEffect, useRef, useState } from "react";

const links = [
  { name: "Home", href: "/#home" }, { name: "About", href: "/#about" },
  { name: "Services", href: "/#services" }, { name: "Contact", href: "/contact" },
];

function HeaderLetters() {
  const raw = process.env.NODE_ENV === "development" && process.env.NH8_LOCAL_DEMO_GLYPHS;
  const glyphs = raw ? JSON.parse(raw) as { N: string; H: string; eight?: string } : letters;
  return (
    <svg className="preview-header" viewBox="0 0 400 146" width="70" height="26" aria-hidden="true">
      <path d={glyphs.N} fill="currentColor" fillRule="evenodd"/>
      <path d={glyphs.H} fill="currentColor" fillRule="evenodd"/>
      <path d={glyphs.eight ?? letters.eight} fill="#DFFF00" fillRule="evenodd"/>
    </svg>
  );
}

export function Navigation({ contact = false }: { contact?: boolean }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(contact ? "Contact" : "Home");
  const menu = useRef<HTMLButtonElement>(null);
  const bar = useRef<HTMLElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) { setOpen(false); menu.current?.focus(); }
    };
    const outside = (e: PointerEvent) => { if (!bar.current?.contains(e.target as Node)) setOpen(false); };
    const desktop = matchMedia("(min-width: 701px)");
    const close = () => setOpen(false);
    desktop.addEventListener("change", close);
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", outside);
    return () => { desktop.removeEventListener("change", close); document.removeEventListener("keydown", onKey); document.removeEventListener("pointerdown", outside); };
  }, [open]);

  useEffect(() => {
    if (contact) return;
    const sections = ["about", "services", "contact"].map(id => document.getElementById(id)!);
    let raf = 0;
    function update() {
      raf = 0;
      let index = 0;
      for (let i = 0; i < sections.length; i++) if (sections[i].getBoundingClientRect().top < innerHeight * .42) index = i + 1;
      setActive(links[index].name);
    }
    const schedule = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", schedule); window.removeEventListener("resize", schedule); };
  }, [contact]);

  return <header className="site-header" ref={bar} data-open={open} onBlur={e => {
    if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
  }}>
    <div className="nav-inner">
      <Link className="word-brand" href="/#home" aria-label="NH8LABS home" onClick={() => setOpen(false)}>
        <span className="brand-glyph" aria-hidden="true"><i/><i/><i/></span><HeaderLetters/>LABS
      </Link>
      <button type="button" className="menu-toggle" ref={menu} aria-controls="site-links" aria-expanded={open} aria-label={open ? "Close navigation" : "Open navigation"} onClick={() => setOpen(!open)}>
        {open ? "Close" : "Menu"} <span aria-hidden="true">{open ? "−" : "+"}</span>
      </button>
      <nav aria-label="Main navigation" id="site-links">
        {links.map(l => <Link key={l.name} href={l.href} aria-current={active === l.name ? (contact ? "page" : "location") : undefined}
          onClick={() => setOpen(false)}>{l.name}{l.name === "Contact" && <span aria-hidden="true"> ↗</span>}</Link>)}
      </nav>
    </div>
  </header>;
}
