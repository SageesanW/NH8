import type { NextConfig } from "next";
import { execFileSync } from "child_process";
import fs from "fs";
import path from "path";

let demoGlyphs = process.env.NH8_LOCAL_DEMO_GLYPHS;
const preview = process.env.NODE_ENV === "development" && (process.env.NH8_WORDMARK_PREVIEW || process.env.NH8_ADGEO_PREVIEW);
const adgeo = process.env.NODE_ENV === "development" && process.env.NH8_ADGEO_PREVIEW;
if (preview && fs.existsSync(preview)) demoGlyphs = fs.readFileSync(preview, "utf8");

if (process.env.NODE_ENV !== "production" && !demoGlyphs) {
  const candidates = [
    process.env.NH8_FONT_ZIP,
    process.env.NH8_FONT_PATH,
    "/Users/sagee/Downloads/albatross.zip",
    "/Users/sagee/Downloads/dx-slight-font.zip",
    "/Users/sagee/Downloads/dx-slight.zip",
    "/Users/sagee/Downloads/shared-canons-font.zip",
  ].filter(Boolean) as string[];

  const fontSource = candidates.find(p => fs.existsSync(p));
  if (fontSource) {
    try {
      const scriptPath = path.join(__dirname, "scripts", "preview-font.py");
      const raw = execFileSync("python3", [
        scriptPath,
        fontSource,
        "--json-only",
      ], { encoding: "utf-8" }).trim();
      const jsonLine = raw.split("\n").find(line => line.trim().startsWith("{"));
      if (jsonLine) demoGlyphs = jsonLine.trim();
    } catch {
      // Keep production-safe fallback if font file is unavailable or unreadable
    }
  }
}

const config: NextConfig = {
  turbopack: { root: __dirname },
  env: process.env.NODE_ENV === "development" && demoGlyphs ? { NH8_LOCAL_DEMO_GLYPHS: demoGlyphs, NH8_ADGEO_ACTIVE: adgeo ? "true" : "", NH8_WORDMARK_ACTIVE: "true" } : {},
};

export default config;
