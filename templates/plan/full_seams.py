"""python plan/full_seams.py OUT.png EP:frame ... : difference between neighbouring frames round each splice of out/EP/clean.mp4 (new vs old picture), plus a sheet"""
import os,sys,subprocess,numpy as np
from PIL import Image,ImageDraw
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); import povcfg; os.environ.update(povcfg.env())
W,H=270,480; rows=[]
for a in sys.argv[2:]:
    ep,f=a.split(":"); f=int(f); s=max(0,f-3)
    def g(name):
        q=subprocess.run(["ffmpeg","-v","error","-i",f"out/{ep}/{name}.mp4","-vf",f"trim=start_frame={s}:end_frame={f+3},scale={W}:{H}","-f","rawvideo","-pix_fmt","rgb24","-"],capture_output=True,check=True).stdout
        return np.frombuffer(q,np.uint8).reshape(-1,H,W,3)
    c,o=g("clean"),g("silent")
    mc=c.mean((1,2)); d=[abs(c[i+1].astype(float)-c[i]).mean() for i in range(len(c)-1)]; do=[abs(o[i+1].astype(float)-o[i]).mean() for i in range(len(o)-1)]
    print(ep,f,"mean rgb",[tuple(x.round(1)) for x in mc]," step new",np.round(d,2)," step old",np.round(do,2))
    rows.append((a,np.concatenate([np.concatenate(list(c[1:5]),1)],1)))
im=Image.new("RGB",(W*4*2,H*((len(rows)+1)//2)))
for i,(a,r) in enumerate(rows):
    im.paste(Image.fromarray(r),((i%2)*W*4,(i//2)*H)); ImageDraw.Draw(im).text(((i%2)*W*4+6,(i//2)*H+6),a+" (2 old/new each side)",fill="yellow")
im.save(sys.argv[1])
