import numpy as np, scipy.signal as sg, scipy.io.wavfile as wf, json, subprocess
SR=48000
TL=json.load(open('/home/user/monitor-aparelho/shorts/homem-de-ferro/tl.json'))
L=TL['L'];W=TL['w']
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

def clang(t0,g=.4):
    n=int(1.2*SR);t=np.arange(n)/SR;x=sum(np.sin(2*np.pi*f*t)*np.exp(-t*d) for f,d in [(523,4),(1187,6),(1873,8),(2690,10),(3410,12)])
    add(x/4,t0,g)
def roar(t0,dur,g=.5,f0=200,f1=1800):
    n=int(dur*SR);x=noise(n);e=np.minimum(1,np.arange(n)/SR/.08)*np.exp(-np.maximum(0,np.arange(n)/SR-dur*.5)*3)
    y=np.zeros(n);k=8
    for s in range(k):
        a=int(s*n/k);b=int((s+1)*n/k);c=f0*(f1/f0)**(s/k);seg_=bp(x[a:b],c*.5,c*1.5);y[a:b]=seg_
    add(y*e/np.max(np.abs(y)+1e-9),t0,g)
def boing(t0,g=.3):
    n=int(.5*SR);t=np.arange(n)/SR;f=420*np.exp(-t*3)*(1+.25*np.sin(2*np.pi*18*t));add(np.sin(2*np.pi*np.cumsum(f)/SR)*env_exp(n,.18),t0,g)
# ---------- musica ----------
mus=np.zeros(N)
def tone(f,t0,g,dur,kind='saw'):
    n=int(dur*SR);t=np.arange(n)/SR
    x=sg.sawtooth(2*np.pi*f*t) if kind=='saw' else np.sin(2*np.pi*f*t)
    x=lp(x,2400) if kind=='saw' else x
    x*=np.minimum(1,t/.005)*env_exp(n,dur*.45)
    i=int(t0*SR);j=min(N,i+n)
    if 0<=i<N: mus[i:j]+=g*x[:j-i]
bpm=120;e8=60/bpm/2
root=[73.42,73.42,58.27,65.41]   # Re, Re, Sib, Do (heroico menor)
arp=[[293.66,349.23,440,587.33],[293.66,349.23,440,523.25],[233.08,293.66,349.23,466.16],[261.63,329.63,392,523.25]]
def energy(t):
    if t<L[1]: return .55
    if t<W['um']: return .35
    if L[3]<=t<W['freia']+.6 and t>=W['freia']-.05: return 0.0
    if t<L[4]: return 1.0
    if t<L[6]: return .6
    if t<L[7]: return .8
    return .6
for i in range(int(D/e8)+1):
    t=i*e8;bar=(i//8)%4;en=energy(t)
    if en<=0: continue
    tone(root[bar],t,.30*en,e8*.95,'saw')
    if i%2==0: tone(arp[bar][(i//2)%4]*(2 if en>.9 else 1),t,.07*en,e8*1.8,'sin')
    if i%4==0 and en>.5: add(lp(noise(int(.12*SR)),180)*env_exp(int(.12*SR),.05)+np.sin(2*np.pi*55*np.arange(int(.12*SR))/SR)*env_exp(int(.12*SR),.06),t,.35*en)  # bumbo
    if i%4==2 and en>.5: add(bp(noise(int(.15*SR)),1500,6000)*env_exp(int(.15*SR),.05),t,.12*en)       # caixa
# ---------- SFX ----------
sweep(0.0,.4,300,900,.1)
for k in range(3): blip(W['parabens']+.4+k*.62,1200,.12,.05)
whoosh(L[1]-.15,.35,.4)
for k,key in enumerate(['tres','dois','um']): blip(W[key],[660,660,1320][k],.2,.18)
roar(W['um'],2.2,.55,120,2200);thud(W['um'],.8)
whoosh(L[2]-.15,.4,.45)
w=bp(noise(int((W['freia']-L[2])*SR)),300,1500);add(w*np.hanning(len(w))**.2,L[2],.12)
for k in range(4): blip(L[3]+.2+k*.22,1500,.14,.1)
thud(W['freia'],1.0);clang(W['freia']+.02,.35);roar(W['freia'],.6,.5,2000,400)
thud(W['trinta'],.7);whoosh(W['trinta']-.1,.25,.3)
whoosh(L[4]-.15,.35,.35);chime(L[4]+.15,.1,(1318,1760))
boing(W['cerebro'],.35);thud(W['cerebro'],.5)
whoosh(L[5]-.15,.35,.35);blip(L[5]+.2,700,.12);blip(L[5]+.7,400,.14,.2)
for k in range(8): blip(L[6]+.05+k*.2,[880,660][k%2],.13,.12)
d6=L[7]-L[6]
for k in range(int(d6*9)):
    if k%3==0: add(lp(noise(int(.06*SR)),900)*env_exp(int(.06*SR),.02),L[6]+k/9,.25)
if d6>1.7: sweep(L[6]+1.6,d6-1.6,900,200,.15)
whoosh(L[7]-.15,.35,.35);blip(L[7]+.02,988,.16,.14);blip(L[7]+.09,1318,.16,.14)
whoosh(L[8]-.15,.35,.4)
for k in range(2): blip(D-1.6+k*.5,1200,.1,.05)
for k in ('daconta','moleza','maseu'): whoosh(W[k]-.15,.3,.3)
clang(W['um']-.28,.12);clang(L[2]+1.3,.12)
mix_sfx=mix.copy()
# ---------- voz ----------
subprocess.run(['ffmpeg','-y','-v','error','-i','/tmp/voice/narr_24k.wav','-af','highpass=f=75,acompressor=threshold=-21dB:ratio=3:attack=6:release=90:makeup=2,equalizer=f=3200:t=q:w=1.2:g=1.5','-ar','48000','/tmp/voice/narr_48k.wav'],check=True)
sr,v=wf.read('/tmp/voice/narr_48k.wav'); v=v.astype(np.float32)/32768
if len(v)<N: v=np.pad(v,(0,N-len(v)))
v=v[:N]
# duck: envelope da voz
win=int(.05*SR); env=np.sqrt(np.convolve(v**2,np.ones(win)/win,'same')); env=lp(env,8,1); env=np.clip(env/ (np.percentile(env,95)+1e-9),0,1)
duck=1-.55*env
music=mus*duck*.5
sfx=mix_sfx*(1-.35*env)
out=v*1.0+music+sfx*.75
out=lp(out,14000,2)
out*= (1/np.max(np.abs(out)))*.9
fade=np.ones(N); fade[:int(.005*SR)]=np.linspace(0,1,int(.005*SR)); out*=fade   # sem fade-out: o video faz loop
wf.write('/tmp/voice/full_audio_raw.wav',SR,np.stack([out,out],1).astype(np.float32))
print('ok',D)
