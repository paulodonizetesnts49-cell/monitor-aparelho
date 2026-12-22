import numpy as np, scipy.signal as sg, scipy.io.wavfile as wf, json, subprocess
SR=48000
TL=json.load(open('/home/claude/r3d/tl.json'))
TL['cm']=min(TL['c1']+1.25,TL['c2']-.9)
D=TL['end']; N=int(SR*D)
rng=np.random.default_rng(11)
mix=np.zeros(N)
def add(x,t0,g=1.0):
    i=int(t0*SR); j=min(N,i+len(x))
    if i<N and j>i: mix[i:j]+=g*x[:j-i]
def env_exp(n,tau): return np.exp(-np.arange(n)/SR/tau)
def noise(n): return rng.standard_normal(n)
def bp(x,lo,hi,o=2):
    b,a=sg.butter(o,[lo/(SR/2),hi/(SR/2)],'band'); return sg.lfilter(b,a,x)
def lp(x,f,o=2):
    b,a=sg.butter(o,f/(SR/2),'low'); return sg.lfilter(b,a,x)
def whoosh(t0,dur=.4,g=.4):
    n=int(dur*SR); x=noise(n); out=np.zeros(n); k=6
    for s in range(k):
        a=int(s*n/k); b=int((s+1)*n/k); c=500*(1+s*1.1)
        sgm=bp(x[a:b] if b-a>64 else x[a:a+65],c*.7,c*1.4); out[a:b]=sgm[:b-a]
    e=np.sin(np.linspace(0,np.pi,n))**2
    add(out*e/np.max(np.abs(out)+1e-9),max(0,t0),g)
def thud(t0,g=.9):
    n=int(.45*SR); t=np.arange(n)/SR; f=55+60*np.exp(-t*30); ph=2*np.pi*np.cumsum(f)/SR
    add(np.sin(ph)*env_exp(n,.12)+.5*lp(noise(n),900)*env_exp(n,.05),t0,g)
def pluck(f,t0,g=.12,dur=.5):
    n=int(dur*SR); t=np.arange(n)/SR
    add((np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*f*2*t)*np.exp(-t*12)+.2*np.sin(2*np.pi*f*3.01*t)*np.exp(-t*18))*env_exp(n,.16),t0,g)
def ha(t0,f0,g=.2,dur=.11):
    n=int(dur*SR); t=np.arange(n)/SR; f=f0*(1+.18*np.sin(2*np.pi*14*t))*(1-.15*t/dur); ph=2*np.pi*np.cumsum(f)/SR
    s=sg.sawtooth(ph); v=bp(s,650,1000)+.8*bp(s,1500,2200)+.4*bp(s,2800,3400); v=v*np.sin(np.pi*t/dur)**.8
    add(v/np.max(np.abs(v)+1e-9),t0,g)
def blip(t0,f,g=.12,dur=.09):
    n=int(dur*SR); t=np.arange(n)/SR; add(np.sin(2*np.pi*f*t)*env_exp(n,.035),t0,g)
def sweep(t0,dur,f0,f1,g=.2):
    n=int(dur*SR); t=np.arange(n)/SR; f=f0*(f1/f0)**(t/dur); x=np.sin(2*np.pi*np.cumsum(f)/SR)*(t/dur)**1.3
    add(x+bp(noise(n),2000,7000)*(t/dur)**2*.15,t0,g)
def chime(t0,g=.22,fs=(880,1318,1760,2349)):
    for k,fq in enumerate(fs):
        n=int(1.4*SR); t=np.arange(n)/SR; add(np.sin(2*np.pi*fq*t)*env_exp(n,.6),t0+k*.05,g*(1-.18*k))
# mapeia tempo de cena (A) -> tempo de video
def sv(t):
    if t<3.5: return t/3.5*TL['a1']
    if t<7: return TL['a1']+(t-3.5)/3.5*(TL['a2']-TL['a1'])
    return TL['a2']+(t-7)/5.5*(TL['b1']-TL['a2'])
# ---------- musica ----------
mus=np.zeros(N)
def mpl(f,t0,g,dur=.5):
    n=int(dur*SR); t=np.arange(n)/SR
    x=(np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*f*2*t)*np.exp(-t*12)+.2*np.sin(2*np.pi*f*3.01*t)*np.exp(-t*18))*env_exp(n,.16)
    i=int(t0*SR);j=min(N,i+n)
    if i<N: mus[i:j]+=g*x[:j-i]
bpm=104; step=60/bpm/2
scale=[261.63,293.66,329.63,392.0,440.0,523.25,587.33]
pat=[0,2,4,2,3,4,5,4, 2,4,5,6,5,4,3,2]
for i in range(int(D/step)):
    t=i*step
    if i%2==0 or i%8 in (3,5): mpl(scale[pat[i%16]],t,.09)
    if i%4==0: mpl([65.41,98.0,87.31,98.0][(i//4)%4],t,.2,.6)
# secao do diagrama: mais espacial (pad suave)
for k,f in enumerate([220,277.18,329.63]):
    n=int((TL['d']-TL['c1'])*SR); t=np.arange(n)/SR
    x=np.sin(2*np.pi*f*t)*np.sin(np.pi*np.linspace(0,1,n))**1.5*.05
    i=int(TL['c1']*SR); mus[i:i+n]+=x[:max(0,min(n,N-i))]
# ---------- SFX ----------
thud(sv(.44),.9); add(lp(noise(int(.5*SR)),2500)*env_exp(int(.5*SR),.12),sv(.44),.25)
for t in (1.8,3.5,5.2,7.0,8.8): whoosh(sv(t)-.15,.4,.42)
for t in (TL['b1'],TL['bm'],TL['b3'],TL['b3']+1.55,TL['c1'],TL['cm'],TL['c3b'],TL['d']): whoosh(t-.15,.35,.4)
# risada (cena 1.0 -> 5.6) com o tempo esticado do video
t0v,t1v=sv(1.0),sv(5.6)
for v in range(7):
    t=t0v+v*.05; f0=[170,210,250,190,300,230,330][v]
    while t<t1v:
        k=rng.integers(3,6)
        for j in range(k):
            tt=t+j*.17
            if tt<t1v: ha(tt,f0*(1+.04*rng.standard_normal()),.06*(1-.5*(tt>sv(3.6))))
        t+=k*.17+rng.uniform(.12,.4)
add(bp(noise(int((t1v-t0v)*SR)),300,2200)*np.hanning(int((t1v-t0v)*SR))*.5,t0v,.10)
# globo
n=int(.28*SR); t=np.arange(n)/SR; f=350+1500*t/.28
add(np.sin(2*np.pi*np.cumsum(f)/SR)*env_exp(n,.1),sv(3.9),.32)
for i,fq in enumerate([1318,1568,2093,2637]): pluck(fq,sv(4.0)+i*.07,.1,.7)
# vento + riser + chegada da luz (cena Siene)
w=lp(noise(int((TL['b1']-TL['a2'])*SR)),500); w*=(0.6+0.4*np.sin(np.linspace(0,9,len(w))))
add(w*np.hanning(len(w))**.3,TL['a2'],.11)
sweep(sv(8.4),sv(10.4)-sv(8.4),200,1600,.35)
chime(sv(10.4),.2); thud(sv(10.4),.7)
# B: ? e gatilho
for i in range(6): blip(TL['bm']+.45+i*.07,[660,740,830,700,780,880][i],.10)
blip(TL['b3']-1.1,988,.16,.14); blip(TL['b3']-1.1+.07,1318,.16,.14)
blip(TL['b3']+1.55+.2,1046,.16,.14)
# C: raios, gravetos, cunha, fatias, anel
sweep(TL['c1']-.02,.8,300,1800,.22)
for k in range(2): blip(TL['c1']+.6+k*.12,[660,990][k],.14,.12)
sweep(TL['cm'],.5,500,2000,.2); chime(TL['cm']+.45,.16,(1046,1568))
nsl=49; stp=(TL['c3']-TL['c2']-.5)/49
for k in range(nsl): blip(TL['c2']+k*stp,500+k*18,.07,.06)
chime(TL['c2']+(TL['c3']-TL['c2']-.5)+.05,.24,(1046,1568,2093,3136)); thud(TL['c2']+(TL['c3']-TL['c2']-.5)+.05,.5)
sweep(TL['c3'],TL['c3b']-TL['c3']-.3,250,2400,.26)
chime(TL['c3b']-.1,.26,(784,988,1318,1568,2093)); thud(TL['c3b']-.05,.6)
# acabamento da trilha
mix_sfx=mix.copy()
# ---------- voz ----------
subprocess.run(['ffmpeg','-y','-v','error','-i','/tmp/voice/narr_24k.wav','-af','highpass=f=75,acompressor=threshold=-21dB:ratio=3:attack=6:release=90:makeup=2,equalizer=f=3200:t=q:w=1.2:g=1.5','-ar','48000','/tmp/voice/narr_48k.wav'],check=True)
sr,v=wf.read('/tmp/voice/narr_48k.wav'); v=v.astype(np.float32)/32768
if len(v)<N: v=np.pad(v,(0,N-len(v)))
v=v[:N]
# duck: envelope da voz
win=int(.05*SR); env=np.sqrt(np.convolve(v**2,np.ones(win)/win,'same')); env=lp(env,8,1); env=np.clip(env/ (np.percentile(env,95)+1e-9),0,1)
duck=1-.55*env
music=mus*duck*.55
sfx=mix_sfx*(1-.35*env)
out=v*1.0+music+sfx*.75
out=lp(out,14000,2)
out*= (1/np.max(np.abs(out)))*.9
fade=np.ones(N); fade[:int(.005*SR)]=np.linspace(0,1,int(.005*SR)); out*=fade   # sem fade-out: o video faz loop
wf.write('/tmp/voice/full_audio_raw.wav',SR,np.stack([out,out],1).astype(np.float32))
print('ok',D)
