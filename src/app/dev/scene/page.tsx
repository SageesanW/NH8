import { RobotStudy } from "@/components/scene/RobotStudy";

import { notFound } from "next/navigation";

export default function SceneLab() {
  if (process.env.NODE_ENV !== "development") notFound();
  const demoGlyphs = process.env.NODE_ENV === "development" && process.env.NH8_LOCAL_DEMO_GLYPHS;

  return (
    <main className="shell mx-auto">
      <RobotStudy diagnostics demoLetters={demoGlyphs ? JSON.parse(demoGlyphs) : undefined}>
      <header className="masthead flex items-center justify-between">
        <span className="brand" aria-label="NH8 Labs">
          <span aria-hidden="true" className="brand-glyph"><i /><i /><i /></span>
          NH8<span className="brand-labs">LABS</span>
        </span>
        <span className="preview-label"><span className="viewfinder" aria-hidden="true" /> {demoGlyphs ? "Development/demo only" : "Scene preview"}</span>
      </header>
      </RobotStudy>
      <section className="studio" id="studio" aria-labelledby="studio-title">
        <p className="kicker">NH8LABS</p>
        <h2 id="studio-title">The studio<span>.</span></h2>
      </section>
    </main>
  );
}
