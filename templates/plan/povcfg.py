"""This computer's tool paths, in `pov.config.json` in the project root (git-ignored: it holds your folder names).
   {"python": "<python with numpy, pillow, faster-whisper>", "ffmpeg_dir": "<folder with ffmpeg; empty = on PATH>"}"""
import json, os, shutil, sys
NAME = "pov.config.json"; ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def detect():
    ff = shutil.which("ffmpeg")
    guess = os.path.join(os.environ.get("LOCALAPPDATA", ""), "Programs", "ffmpeg", "bin", "ffmpeg.exe")
    if not ff and os.path.isfile(guess): ff = guess
    return {"python": sys.executable, "ffmpeg_dir": os.path.dirname(ff) if ff else ""}

def load():
    p = os.path.join(ROOT, NAME); c = detect()
    if os.path.isfile(p):
        with open(p, encoding="utf-8-sig") as f: c.update({k: os.path.expandvars(os.path.expanduser(v)) for k, v in json.load(f).items() if v})
    return c

def env():
    """the environment for every tool: ffmpeg on PATH, UTF-8 everywhere"""
    e = dict(os.environ, PYTHONUTF8="1"); d = load()["ffmpeg_dir"]
    if d: e["PATH"] = d + os.pathsep + e.get("PATH", "")
    return e
