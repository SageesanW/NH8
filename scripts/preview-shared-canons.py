"""Start a loopback-only Next.js preview using local font files (DX Slight or Shared Canons)."""

import sys
from pathlib import Path

# Forward to the unified font preview script
preview_script = Path(__file__).resolve().parent / "preview-font.py"
with open(preview_script) as f:
    code = compile(f.read(), str(preview_script), "exec")
    exec(code)
