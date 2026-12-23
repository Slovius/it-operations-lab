import json,sys,numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
S=__file__.rsplit('/',1)[0]+'/' if '/' in __file__ else './'
k=Kokoro(S+'kokoro-v1.0.onnx',S+'voices-v1.0.bin')
sr=24000;out=[];t=0;cues=[]
def sil(s):
    global t; out.append(np.zeros(int(s*sr),np.float32)); t+=int(s*sr)/sr
for sc in json.load(open(S+'script.json')):
    sil(sc['gap']); c={'id':sc['id'],'start':t,'lines':[]}
    for text,pause in sc['lines']:
        a,_=k.create(text,voice=sys.argv[1],speed=float(sys.argv[2]),lang=sys.argv[3])
        w=np.where(abs(a)>.008)[0]; a=a[max(0,w[0]-600):w[-1]+1800].astype(np.float32)
        n=300;a[:n]*=np.linspace(0,1,n);a[-n:]*=np.linspace(1,0,n)
        c['lines'].append({'text':text,'t0':round(t,3),'t1':round(t+len(a)/sr,3)}); out.append(a); t+=len(a)/sr; sil(pause)
    c['end']=round(t,3); cues.append(c)
sf.write(S+'voice.wav',np.concatenate(out),sr)
json.dump(cues,open(S+'cues.json','w'),indent=1); print('total',round(t,1)); print([(c['id'],round(c['start'],1)) for c in cues])
