import Link from "next/link";
import { StudioMotion } from "@/components/site/StudioMotion";
import { RobotStudy } from "@/components/scene/RobotStudy";
import { Navigation } from "@/components/site/Navigation";
import { SectionBot } from "@/components/scene/SectionBot";
import { services } from "@/components/site/services";

export default function Home() {
  const demo = process.env.NODE_ENV === "development" && process.env.NH8_LOCAL_DEMO_GLYPHS;
  return <>
    <a className="keyboard-skip" href="#about">Skip the animation</a>
    <Navigation />
    <main className="homepage" id="home">
      <StudioMotion/>
      <RobotStudy demoLetters={demo ? JSON.parse(demo) : undefined} />
      <section className="intro editorial" id="about" aria-labelledby="intro-title">
        <p className="section-label"><i/> About the studio</p>
        <h2 id="intro-title" data-reveal><span className="line-mask"><span className="reveal-line">TECHNOLOGY</span></span>{" "}<span className="line-mask"><span className="reveal-line">WITHOUT <em>LIMITS.</em></span></span></h2>
        <p className="intro-copy" data-reveal>At NH8LABS, we transform ambitious ideas into intelligent digital experiences. From powerful software platforms to next-generation AI solutions, we build technology designed for tomorrow.</p>
        <SectionBot reaction="greeting"/>
      </section>
      <section className="services editorial" id="services" aria-labelledby="services-title">
        <h2 id="services-title" data-reveal>Built around your ambition.</h2>
        <ol>{services.map((service, i) => <li className="service-row" key={service.name}>
          <span className="service-no">0{i + 1}</span><h3>{service.name}<span className="service-arrow" aria-hidden="true"> ↗</span></h3><p>{service.description}</p>
        </li>)}</ol>
        <SectionBot reaction="curious"/>
      </section>
      <section className="cta editorial" id="contact" aria-labelledby="cta-title">
        <p className="section-label"><i/> Contact</p>
        <h2 id="cta-title" data-reveal><span className="line-mask"><span className="reveal-line">YOUR NEXT</span></span>{" "}<span className="line-mask"><span className="reveal-line">BIG IDEA</span></span>{" "}<span className="line-mask"><span className="reveal-line">STARTS HERE.</span></span></h2>
        <SectionBot reaction="welcome"/>
        <Link className="action" href="/contact">LET&apos;S BUILD SOMETHING <span aria-hidden="true">↗</span></Link>
      </section>
    </main>
    <footer className="site-footer"><b>NH8LABS</b><a href="#home">Back to top ↑</a></footer>
  </>;
}
