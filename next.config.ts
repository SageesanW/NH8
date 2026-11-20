import type { NextConfig } from "next";
import { execFileSync } from "child_process";
import fs from "fs";
import path from "path";

let demoGlyphs = process.env.NH8_LOCAL_DEMO_GLYPHS;

if (process.env.NODE_ENV !== "production" && !demoGlyphs) {
  const fontZip = process.env.NH8_FONT_ZIP || "/Users/sagee/Downloads/shared-canons-font.zip";
  try {
    if (fs.existsSync(fontZip)) {
      const scriptPath = path.join(__dirname, "scripts", "preview-shared-canons.py");
      const raw = execFileSync("python3", ["-c", `
import importlib.util, json
spec = importlib.util.spec_from_file_location('psc', '${scriptPath}')
psc = importlib.util.module_from_spec(spec)
spec.loader.exec_module(psc)
with psc.open_face('${fontZip}') as font:
    print(json.dumps(psc.extract_letters(font)))
`], { encoding: "utf-8" }).trim();
      const jsonLine = raw.split("\n").find(line => line.trim().startsWith("{"));
      if (jsonLine) demoGlyphs = jsonLine.trim();
    }
  } catch {
    // Keep production-safe fallback if font file is unavailable or unreadable
  }
}

const config: NextConfig = {
  turbopack: { root: __dirname },
  env: demoGlyphs ? { NH8_LOCAL_DEMO_GLYPHS: demoGlyphs } : {},
};

export default config;
