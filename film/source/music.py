import json,numpy as np,soundfile as sf
S=__file__.rsplit('/',1)[0]+'/' if '/' in __file__ else './'
sr=48000;Q={c['id']:c for c in json.load(open(S+'cues.json'))};st=lambda i:Q[i]['start'];L=lambda i,n:Q[i]['lines'][n]['t0'];END=Q['end']['end']
N=int((END+.5)*sr);dry=np.zeros((N,2));wet=np.zeros((N,2));rng=np.random.default_rng(4)
f=lambda m:440*2**((m-69)/12)
def add(bus,t,x,pan=0,g=1):
    i=int(t*sr); 
    if i<0:x=x[-i:];i=0
    x=x[:max(0,N-i)]; bus[i:i+len(x),0]+=x*g*np.cos((pan+1)*np.pi/4); bus[i:i+len(x),1]+=x*g*np.sin((pan+1)*np.pi/4)
def lp(x,fc):  # smooth FFT low-pass
    X=np.fft.rfft(x);w=np.fft.rfftfreq(len(x),1/sr);return np.fft.irfft(X/(1+(w/fc)**4)**.5,len(x))
def pad(t,d,notes,g=.05,bright=900,a=1.6):
    n=int((d+2.2)*sr);x=np.arange(n)/sr;env=np.clip(x/a,0,1)**1.5*np.clip((d+2.2-x)/2.2,0,1)**1.5
    for m in notes:
        for det,p in((-.05,-.6),(.05,.6),(0,0)):
            fr=f(m+det);h=sum(np.sin(2*np.pi*fr*k*x+rng.random()*6.28)/k**1.25 for k in range(1,9) if fr*k<9000)
            y=lp(h,bright)*env*(1+.12*np.sin(2*np.pi*.17*x+p)); add(dry,t,y,p,g*.45); add(wet,t,y,p,g*.6)
def bass(t,d,m,g=.16):
    x=np.arange(int(d*sr))/sr;env=np.clip(x/.15,0,1)*np.clip((d-x)/.4,0,1);add(dry,t,(np.sin(2*np.pi*f(m)*x)+.3*np.sin(4*np.pi*f(m)*x))*env,0,g)
def pluck(t,m,g=.05,pan=0):
    x=np.arange(int(1.6*sr))/sr;y=(np.sin(2*np.pi*f(m)*x)+.35*np.sin(2*np.pi*f(m)*2*x)*np.exp(-x*5)+.12*np.sin(2*np.pi*f(m)*4.01*x)*np.exp(-x*12))*np.exp(-x*3.6)*np.clip(x/.004,0,1);add(dry,t,y,pan,g);add(wet,t,y,-pan,g*.9)
def hit(t,g=.5):
    x=np.arange(int(3*sr))/sr;y=np.sin(2*np.pi*(38*x+22*(1-np.exp(-x*9))/9*3))*np.exp(-x*2.1)*np.clip(x/.003,0,1);nz=lp(rng.standard_normal(len(x)),500)*np.exp(-x*6)*1.2;add(dry,t,y+nz*.4,0,g);add(wet,t,y*.3+nz,0,g*.5)
def riser(t,d,g=.1):
    x=np.arange(int(d*sr))/sr;k=x/d;nz=rng.standard_normal(len(x));lo=lp(nz,500);hi=lp(nz,5000);add(wet,t-d,(lo*(1-k)+hi*k)*k**2.6,0,g);add(dry,t-d,(lo*(1-k)+hi*k)*k**2.6,0,g*.5)
def tick(t,g=.03,pan=0):
    x=np.arange(int(.06*sr))/sr;y=(rng.standard_normal(len(x)))*np.exp(-x*110);y-=lp(y,3000);add(dry,t,y,pan,g);add(wet,t,y,pan,g*.5)
def kick(t,g=.3):
    x=np.arange(int(.4*sr))/sr;add(dry,t,np.sin(2*np.pi*(46*x+60*(1-np.exp(-x*30))/30))*np.exp(-x*8)*np.clip(x/.002,0,1),0,g)
def prog(t0,t1,chords,bars,beat,arp=0,k=0,tk=0,pg=.05,br=900):
    t=t0;i=0
    while t<t1-.05:
        d=min(bars*beat*4,t1-t);r,*ns=chords[i%len(chords)];pad(t,d,ns,pg,br,1.6 if i==0 else .5);bass(t,d,r)
        for b in range(int(round(d/(beat/2)))):
            tt=t+b*beat/2
            if tt>=t1-.1:break
            if arp:pluck(tt,(ns+[ns[0]+12,ns[1]+12])[[0,2,1,3,2,4,1,3][b%8]%(len(ns)+2)]+12,arp*(1 if b%2==0 else .7),.5*np.sin(b*1.3))
            if k and b%4==0:kick(tt,k)
            if tk and b%2==1:tick(tt,tk,.4*(-1)**(b//2))
        t+=d;i+=1
B=.625
Dm=[38,50,57,65];Bb=[34,53,58,62];Gm=[31,50,55,58];A=[33,52,57,61];D=[38,54,57,62];G=[31,55,59,62];Bm=[35,54,59,62];Asus=[33,52,57,64];F=[29,53,57,60]
pad(0,L('open',1),[50,57],.05,500,3);riser(L('open',1),2.6,.1);hit(L('open',1)-.05,.55)
prog(L('open',1),st('seven')-.1,[Dm],8,B,pg=.05)
prog(st('seven')-.1,st('why'),[Bb],8,B,pg=.05)
prog(st('why'),st('gap'),[Dm,Bb,Gm,A],2,(st('gap')-st('why'))/32,arp=.028,tk=.02,pg=.042)
for i in range(1,5):hit(L('why',i)-.02,.24)
prog(st('gap'),st('fear')-.3,[F,Bb,Gm],2,(st('fear')-.3-st('gap'))/24,arp=.022,tk=.02,pg=.045)
riser(L('fear',0),1.4,.08);hit(L('fear',0),.5)
prog(L('fear',0),st('turn')-.2,[Dm,[37,49,56,64],Bb,A],2,(st('turn')-.2-L('fear',0))/32,pg=.045,br=600)
for m in('m1','m2','m3'):hit(L(m,1)-.02,.3)
prog(st('turn')-.2,L('turn',1),[Gm],4,B,pg=.04)
riser(L('turn',1)+.2,2.2,.13);hit(L('turn',1)+.1,.55)
u=L('turn',1)+.1
prog(u,st('sky'),[D],4,B,arp=.03,pg=.055,br=1500);hit(st('sky')+.2,.45)
prog(st('sky'),st('plan'),[D,Bm,G,Asus],2,(st('plan')-st('sky'))/32,arp=.036,k=.16,tk=.022,pg=.05,br=1500)
prog(st('plan'),st('built'),[G,D,Bm,Asus],2,(st('built')-st('plan'))/32,arp=.04,k=.24,tk=.032,pg=.048,br=1600)
for i in range(1,6):hit(L('plan',i)-.02,.2)
prog(st('built'),st('shield')-.2,[D,G,Bm,Asus],2,(st('shield')-.2-st('built'))/32,arp=.036,k=.22,tk=.03,pg=.048,br=1500);hit(L('built',1)-.03,.45)
riser(st('shield'),1.5,.09);hit(st('shield'),.55)
prog(st('shield')-.2,st('save')-.2,[Bm,G,[28,52,55,59],[30,54,58,61]],2,(st('save')-st('shield'))/32,tk=.035,k=.28,pg=.045,br=700)
al=Q['shield']['lines'][4]['t1']-1
for j in range(4):pluck(al+j*.32,81 if j%2 else 78,.06)
hit(al,.35)
prog(st('save')-.2,st('end'),[G,D,Bm,Asus],2,(st('end')-st('save')+.2)/32,arp=.04,k=.2,tk=.028,pg=.052,br=1700)
for i in(1,2,3):hit(L('save',i),.25)
prog(st('end'),L('end',1),[G],8,B,arp=.03,pg=.055,br=1500);riser(L('end',1),1.6,.1);hit(L('end',1),.5)
prog(L('end',1),L('end',2),[Bm,Asus],2,(L('end',2)-L('end',1))/16,arp=.03,pg=.055,br=1700)
hit(L('end',2),.4);pad(L('end',2),END-L('end',2)-2.2,[50,54,57,62,66],.055,1800,.3);bass(L('end',2),END-L('end',2)-.6,38,.16)
# hall reverb
n=int(3.2*sr);x=np.arange(n)/sr
for c in(0,1):
    ir=lp(rng.standard_normal(n),4200)*np.exp(-x*2.1)*np.clip(x/.02,0,1);ir/=np.sqrt((ir**2).sum());M=1<<int(np.ceil(np.log2(N+n)));dry[:,c]+=.55*np.fft.irfft(np.fft.rfft(wet[:,c],M)*np.fft.rfft(ir,M),M)[:N]
m=dry/np.percentile(abs(dry),99.9)*.5;m=np.tanh(m*1.1)/1.1
# dip the music while the voice speaks
sp=np.zeros(N)
for c in Q.values():
    for l in c['lines']:sp[int((l['t0']-.15)*sr):int((l['t1']+.1)*sr)]=1
k=int(.35*sr);cs=np.cumsum(np.concatenate([np.zeros(k),sp,np.zeros(k)]));sm=(cs[k:]-cs[:-k])[k//2:k//2+N]/k
m*=(1-.72*sm)[:,None];fo=np.clip((END-np.arange(N)/sr)/2.5,0,1)[:,None];m*=fo
for tag in('f','m'):
  v,vs=sf.read(S+f'voice_{tag}.wav')
  v=np.interp(np.arange(N)/sr,np.arange(len(v))/vs,v,right=0)
  room=np.fft.irfft(np.fft.rfft(v,M)*np.fft.rfft(ir*np.exp(-x*5),M),M)[:N]
  print(tag,'voice rms',np.sqrt((v[sp>0]**2).mean()),'music rms under voice',np.sqrt((m[sp>0]**2).mean()))
  sf.write(S+f'mix_{tag}.wav',np.clip((m*(.42 if tag=='f' else .36)+(v*1.25+room*.05)[:,None])*.7,-1,1),sr)
