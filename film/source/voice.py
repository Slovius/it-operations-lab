# Two voices on one timeline: the woman's reading sets the cues, the man's lines are paced to fit them.
import json,numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
S=__file__.rsplit('/',1)[0]+'/' if '/' in __file__ else './'
k=Kokoro(S+'kokoro-v1.0.onnx',S+'voices-v1.0.bin')
sr=24000
def say(text,voice,speed):
    a,_=k.create(text,voice=voice,speed=speed,lang='en-us')
    w=np.where(abs(a)>.008)[0]; a=a[max(0,w[0]-600):w[-1]+1800].astype(np.float32)
    n=300;a[:n]*=np.linspace(0,1,n);a[-n:]*=np.linspace(1,0,n);return a
t=0;cues=[];pl={'f':[],'m':[]}
for sc in json.load(open(S+'script.json')):
    t+=int(sc['gap']*sr)/sr; c={'id':sc['id'],'start':t,'lines':[]}
    for text,pause in sc['lines']:
        f=say(text,'af_heart',1.03);d=len(f)/sr;sp=1.0;m=say(text,'am_michael',sp);hi=d+min(.35,pause*.35)
        for _ in range(3):
            e=len(m)/sr
            if e>hi: sp=min(1.22,sp*e/hi*1.01)
            elif e<d*.9 and sp>.92: sp=max(.92,sp*e/(d*.95))
            else: break
            m=say(text,'am_michael',sp)
        print(f'{d:5.2f} {len(m)/sr:5.2f} x{sp:.2f} {"OVER" if len(m)/sr>d+pause*.7 else ""} {text[:50]}')
        pl['f'].append((t,f));pl['m'].append((t,m))
        c['lines'].append({'text':text,'t0':round(t,3),'t1':round(t+d,3)}); t+=d; t+=int(pause*sr)/sr
    c['end']=round(t,3); cues.append(c)
for g,ps in pl.items():
    o=np.zeros(int(t*sr)+sr,np.float32)
    for at,a in ps: i=int(at*sr); o[i:i+len(a)]+=a
    o*=.0734/np.sqrt((o[abs(o)>.004]**2).mean()) if g=='m' else 1
    sf.write(S+f'voice_{g}.wav',o,sr); print(g,'peak',abs(o).max())
json.dump(cues,open(S+'cues.json','w'),indent=1)
