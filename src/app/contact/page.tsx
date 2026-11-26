import { StudioMotion } from "@/components/site/StudioMotion";
import type { Metadata } from "next";
import { SectionBot } from "@/components/scene/SectionBot";
import { Inquiry } from "@/components/site/Inquiry";
import { Navigation } from "@/components/site/Navigation";

export const metadata: Metadata = { title: "Project Inquiry | NH8LABS" };

export default function Contact() {
  return <>
    <a className="keyboard-skip" href="#inquiry">Skip to project inquiry</a>
    <Navigation contact/>
    <main className="contact-page editorial">
      <StudioMotion/>
      <div className="contact-intro"><p className="section-label"><i/> Project inquiry</p>
        <h1 data-reveal>LET&apos;S CREATE SOMETHING <em>EXTRAORDINARY.</em></h1>
        <SectionBot reaction="welcome"/>
      </div>
      <div id="inquiry"><Inquiry/></div>
    </main>
  </>;
}
