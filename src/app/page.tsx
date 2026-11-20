import Link from "next/link";
import { RobotStudy } from "@/components/scene/RobotStudy";
import { Navigation } from "@/components/site/Navigation";
import { services } from "@/components/site/services";

export default function Home() {
  const demo = process.env.NODE_ENV === "development" && process.env.NH8_LOCAL_DEMO_GLYPHS;
  return <>
    <a className="keyboard-skip" href="#about">Skip the animation</a>
    <Navigation />
    <main className="homepage" id="home">
      <h1 className="sr-only">NH8LABS — intelligent digital experiences</h1>
      <RobotStudy demoLetters={demo ? JSON.parse(demo) : undefined} />
      <section className="intro editorial" id="about" aria-labelledby="intro-title">
        <p className="section-label"><i/> About the studio</p>
        <h2 id="intro-title">TECHNOLOGY<br/>WITHOUT <em>LIMITS.</em></h2>
        <p className="intro-copy">At NH8LABS, we transform ambitious ideas into intelligent digital experiences. From powerful software platforms to next-generation AI solutions, we build technology designed for tomorrow.</p>
      </section>
      <section className="services editorial" id="services" aria-labelledby="services-title">
        <h2 id="services-title">Services<span>.</span></h2>
        <ol>{services.map((service, i) => <li key={service.name}>
          <span className="service-no">0{i + 1}</span><h3>{service.name}</h3><p>{service.description}</p>
        </li>)}</ol>
      </section>
      <section className="cta editorial" id="contact" aria-labelledby="cta-title">
        <p className="section-label"><i/> Contact</p>
        <h2 id="cta-title">YOUR NEXT<br/>BIG IDEA<br/><em>STARTS HERE.</em></h2>
        <Link className="action" href="/contact">LET&apos;S BUILD SOMETHING <span aria-hidden="true">↗</span></Link>
      </section>
    </main>
    <footer className="site-footer"><b>NH8LABS</b><a href="#home">Back to top ↑</a></footer>
  </>;
}
