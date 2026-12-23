#!/usr/bin/env python3
"""Start a new POV horror project: copies this skill's templates into a folder. Never overwrites a file that is already there.
   python scripts/new_project.py <folder>"""
import os, shutil, sys
SRC = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "templates")
if len(sys.argv) != 2: sys.exit(__doc__)
dst = os.path.abspath(sys.argv[1]); new = kept = 0
for root, dirs, files in os.walk(SRC):
    dirs[:] = [d for d in dirs if d not in ("node_modules", "out", "audio", "__pycache__")]
    for f in files:
        a = os.path.join(root, f); b = os.path.join(dst, os.path.relpath(a, SRC))
        if os.path.exists(b): kept += 1; print("  kept yours:", os.path.relpath(b, dst)); continue
        os.makedirs(os.path.dirname(b), exist_ok=True); shutil.copy2(a, b); new += 1
print(f"{new} files copied to {dst}" + (f", {kept} already there were left alone" if kept else ""))
print("next, in that folder:  npm install   then   python plan/pov.py setup")
