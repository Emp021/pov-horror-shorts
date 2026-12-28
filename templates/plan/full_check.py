"""python plan/full_check.py NAME : the finished whole-story Short (out/NAME/NAME_hook.mp4): sheets (whole, joins, opening, end), sound round the joins, black gaps -> out/opening"""
import os,sys,json,subprocess,re,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); import povcfg; os.environ.update(povcfg.env()); os.makedirs("out/opening",exist_ok=True)
n=sys.argv[1]; f=f"out/{n}/{n}_hook.mp4"; p=json.load(open(f"out/{n}/parts.json")); h=json.load(open(f"story/hooks/{n}.json"))
ff=lambda *a:subprocess.run(["ffmpeg","-v","error","-y",*map(str,a)],check=True)
pr=lambda g:float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",g],capture_output=True,text=True).stdout)
D=pr(f); off=D-pr(f"out/{n}/silent.mp4"); J=[a+off for a in p["at"][1:]]; print("length",round(D,2),"story shifted by",round(off,2),"joins",[round(j,2) for j in J])
ff("-i",f,"-vf","fps=1/3,scale=160:-1,tile=15x4","-frames:v",1,f"out/opening/{n}_all.png")
for i,(s,r) in enumerate([(0,4)]+[(j-.5,10) for j in J]+[(D-8,1.25)]): ff("-ss",s,"-i",f,"-vf",f"fps={r},scale=200:-1,tile=10x1","-frames:v",1,f"out/opening/{n}_r{i}.png")
R=[f"out/opening/{n}_r{i}.png" for i in range(len(J)+2)]; ff(*sum((["-i",r] for r in R),[]),"-filter_complex",f"vstack=inputs={len(R)}","-frames:v",1,f"out/opening/{n}_rows.png")
x=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",f,"-ac","1","-ar","48000","-f","f32le","-"],capture_output=True).stdout,np.float32)
for j in J:
    i=int(j*48000); print("join",round(j,2),"dB per 0.1 s",[int(20*np.log10(np.sqrt((x[i+k*4800:i+k*4800+4800]**2).mean())+1e-9)) for k in range(-8,8)],"max step",round(float(np.abs(np.diff(x[i-960:i+960])).max()),3))
e=subprocess.run(["ffmpeg","-hide_banner","-nostats","-i",f,"-vf","blackdetect=d=0.03:pix_th=0.09","-af","ebur128=peak=true","-f","null","-"],capture_output=True,text=True).stderr
print(re.findall(r"black_start:\S+ black_end:\S+",e)); print(re.findall(r"I:\s+-?[\d.]+ LUFS",e)[-1],re.findall(r"Peak:\s+-?[\d.]+ dBFS",e)[-1])
