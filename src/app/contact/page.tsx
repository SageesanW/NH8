import type { Metadata } from "next";
import { Inquiry } from "@/components/site/Inquiry";
import { Navigation } from "@/components/site/Navigation";

export const metadata: Metadata = { title: "Project Inquiry | NH8LABS" };

export default function Contact() {
  return <>
    <a className="keyboard-skip" href="#inquiry">Skip to project inquiry</a>
    <Navigation contact/>
    <main className="contact-page editorial">
      <div><p className="section-label"><i/> Project inquiry</p>
        <h1>LET&apos;S CREATE SOMETHING <em>EXTRAORDINARY.</em></h1>
      </div>
      <div id="inquiry"><Inquiry/></div>
    </main>
  </>;
}
