import numpy as np, scipy.signal as sg, scipy.io.wavfile as wf
SR=48000; D=12.5; N=int(SR*D)
rng=np.random.default_rng(7)
mix=np.zeros(N)
def add(x,t0,g=1.0):
    i=int(t0*SR); j=min(N,i+len(x))
    if i<N: mix[i:j]+=g*x[:j-i]
def env_exp(n,tau): return np.exp(-np.arange(n)/SR/tau)
def noise(n): return rng.standard_normal(n)
def bp(x,lo,hi,o=2):
    b,a=sg.butter(o,[lo/(SR/2),hi/(SR/2)],'band'); return sg.lfilter(b,a,x)
def lp(x,f,o=2):
    b,a=sg.butter(o,f/(SR/2),'low'); return sg.lfilter(b,a,x)
def whoosh(t0,dur=.45,g=.5):
    n=int(dur*SR); x=noise(n); out=np.zeros(n)
    k=6
    for s in range(k):
        a=int(s*n/k); b=int((s+1)*n/k)
        c=500*(1+s*1.1)
        seg=bp(x[a:b] if b-a>64 else x[a:a+65],c*.7,c*1.4)
        out[a:b]=seg[:b-a]
    e=np.sin(np.linspace(0,np.pi,n))**2
    add(out*e/np.max(np.abs(out)+1e-9),t0,g)
def thud(t0,g=.9):
    n=int(.45*SR); t=np.arange(n)/SR
    f=55+60*np.exp(-t*30); ph=2*np.pi*np.cumsum(f)/SR
    x=np.sin(ph)*env_exp(n,.12)+.5*lp(noise(n),900)*env_exp(n,.05)
    add(x,t0,g)
def pluck(f,t0,g=.12,dur=.5):
    n=int(dur*SR); t=np.arange(n)/SR
    x=(np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*f*2*t)*np.exp(-t*12)+.2*np.sin(2*np.pi*f*3.01*t)*np.exp(-t*18))*env_exp(n,.16)
    add(x,t0,g)
def ha(t0,f0,g=.2,dur=.11):
    n=int(dur*SR); t=np.arange(n)/SR
    f=f0*(1+.18*np.sin(2*np.pi*14*t)) *(1-.15*t/dur)
    ph=2*np.pi*np.cumsum(f)/SR
    src=sg.sawtooth(ph)
    v=bp(src,650,1000)+.8*bp(src,1500,2200)+.4*bp(src,2800,3400)
    v=v*np.sin(np.pi*t/dur)**.8
    add(v/np.max(np.abs(v)+1e-9),t0,g)
# música (marimba pentatônica + baixo), 104 bpm
bpm=104; step=60/bpm/2
scale=[261.63,293.66,329.63,392.0,440.0,523.25,587.33]
pat=[0,2,4,2,3,4,5,4, 2,4,5,6,5,4,3,2]
for i in range(int(D/step)):
    t=i*step
    if i%2==0 or i%8 in (3,5): pluck(scale[pat[i%16]]*(1 if i%32<16 else 1),t,.09)
    if i%4==0: pluck([65.41,98.0,87.31,98.0][(i//4)%4],t,.2,.6)
# plano 1: thud + poeira
thud(.44,.9); add(lp(noise(int(.5*SR)),2500)*env_exp(int(.5*SR),.12),.44,.25)
# whooshes nos cortes
for t in (1.8,3.5,5.2,7.0,8.8): whoosh(t-.18,.45,.45)
# risada da multidão 1.0 -> 5.6
for v in range(7):
    t=1.0+v*.05
    f0=[170,210,250,190,300,230,330][v]
    while t<5.8:
        k=rng.integers(3,6)
        for j in range(k):
            tt=t+j*.17
            if tt<5.8: ha(tt,f0*(1+.04*rng.standard_normal()),.07*(1-.5*(tt>3.6)))
        t+=k*.17+rng.uniform(.12,.4)
add(bp(noise(int(4.8*SR)),300,2200)*np.hanning(int(4.8*SR))*.5,1.0,.12)
# globo
n=int(.28*SR); t=np.arange(n)/SR; f=350+1500*t/.28
add(np.sin(2*np.pi*np.cumsum(f)/SR)*env_exp(n,.1),3.9,.35)
for i,fq in enumerate([1318,1568,2093,2637]): pluck(fq,4.0+i*.07,.1,.7)
# vento no deserto
w=lp(noise(int(5.5*SR)),500)*(0.6+0.4*np.sin(np.linspace(0,9,int(5.5*SR))))
add(w*np.hanning(int(5.5*SR))**.3,7.0,.12)
# riser da luz
n=int(2.0*SR); t=np.arange(n)/SR; f=200+1400*(t/2.0)**2
x=np.sin(2*np.pi*np.cumsum(f)/SR)*(t/2.0)**1.5*.5+bp(noise(n),2000,7000)*(t/2.0)**2*.12
add(x,8.4,.5)
# chegada da luz: sino + boom
for fq,gg in [(880,1),(1318,.7),(1760,.5),(2349,.3)]:
    n=int(1.8*SR); t=np.arange(n)/SR; add(np.sin(2*np.pi*fq*t)*env_exp(n,.7),10.4,.22*gg)
thud(10.4,.7)
# acabamento
mix=lp(mix,12000,2)
mix/=np.max(np.abs(mix))*1.0
mix*=.85
fade=np.ones(N); fade[-int(.25*SR):]=np.linspace(1,0,int(.25*SR)); mix*=fade
st=np.stack([mix,mix],1).astype(np.float32)
wf.write('/tmp/previa_audio.wav',SR,st)
print('ok',len(mix)/SR)
