#!/usr/bin/env python3
"""How sound reaches two real ears from every direction, read out of the render browser's own Web Audio engine (nothing is downloaded). Once: python plan/ears.py -> plan/ears.npz
ears.npz: h [azimuth, elevation, ear, sample] at 48 kHz; az 0 = in front, 90 = right, 180 = behind, 270 = left; el -45 .. 90 (90 = straight above)"""
import glob, http.server, os, subprocess, sys, threading
import numpy as np
N, AZ, EL = 1024, list(range(0, 360, 5)), list(range(-45, 91, 15)); OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "ears.npz")
PAGE = """<script>(async()=>{try{const N=%d,AZ=%s,EL=%s,out=new Float32Array(AZ.length*EL.length*2*N);let k=0;
const one=async(a,e)=>{const c=new OfflineAudioContext(2,N+4096,48000),b=c.createBuffer(1,1,48000);b.getChannelData(0)[0]=1;const s=c.createBufferSource();s.buffer=b;const r=Math.PI/180,p=new PannerNode(c,{panningModel:'HRTF',distanceModel:'linear',rolloffFactor:0,positionX:Math.sin(a*r)*Math.cos(e*r),positionY:Math.sin(e*r),positionZ:-Math.cos(a*r)*Math.cos(e*r)});s.connect(p).connect(c.destination);s.start(2048/48000);const x=await c.startRendering();return [x.getChannelData(0).slice(2048,2048+N),x.getChannelData(1).slice(2048,2048+N)]};
await one(0,0);await new Promise(r=>setTimeout(r,1500));
for(const a of AZ)for(const e of EL){const [l,r]=await one(a,e);out.set(l,k);k+=N;out.set(r,k);k+=N}
await fetch('/done',{method:'POST',body:out.buffer})}catch(e){await fetch('/done',{method:'POST',body:'ERR '+e})}})()</script>""" % (N, AZ, EL)
def main():
    got, ready = [], threading.Event()
    class H(http.server.BaseHTTPRequestHandler):
        def do_GET(s): b = PAGE.encode(); s.send_response(200); s.send_header("Content-Type", "text/html"); s.send_header("Content-Length", str(len(b))); s.end_headers(); s.wfile.write(b)
        def do_POST(s): got.append(s.rfile.read(int(s.headers["Content-Length"]))); s.send_response(200); s.send_header("Content-Length", "0"); s.end_headers(); ready.set()
        def log_message(s, *a): pass
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
    exe = glob.glob("node_modules/.remotion/chrome-headless-shell/*/*/chrome-headless-shell*"); exe = [e for e in exe if e.endswith((".exe", "shell"))][0]
    p = subprocess.Popen([os.path.abspath(exe), "--no-sandbox", "--disable-gpu", "--remote-debugging-port=0", f"http://127.0.0.1:{srv.server_port}/"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    ok = ready.wait(150); p.kill(); srv.shutdown()
    if not ok or got[0][:3] == b"ERR": sys.exit(f"no answer: {got[:1] and got[0][:200]}")
    h = np.frombuffer(got[0], np.float32).reshape(len(AZ), len(EL), 2, N); np.savez_compressed(OUT, h=h, az=AZ, el=EL); print(OUT, h.shape, "peak", np.abs(h).max())
if __name__ == "__main__": main()
