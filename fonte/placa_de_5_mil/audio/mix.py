import re,numpy as np,scipy.signal as sg,scipy.io.wavfile as wf,json,sys,subprocess
D,O=sys.argv[1:3];SR=48000;T=json.load(open(O+'/tl.json'));W=json.load(open(O+'/words.json'));L=T['L'];END=T['end'];N=int(SR*END);r=np.random.default_rng(3)
def ff(f,af):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-af',af,'-ac','1','-ar','48000','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).copy()
fit=lambda x:np.pad(x,(0,max(0,N-len(x))))[:N]
CH='highpass=f=80,acompressor=threshold=-21dB:ratio=3:attack=6:release=90:makeup=2,equalizer=f=3200:t=q:w=1.2:g=2'
vb=fit(ff(D+'/bia.wav',CH));vt=fit(ff(D+'/teo.wav',CH))
rms=lambda x:np.sqrt((x[np.abs(x)>.02]**2).mean());vt=vt*rms(vb)/rms(vt);vo=vb+vt
fx=np.zeros(N);mu=np.zeros(N)
def add(b,x,a,g=1):
    i=int(max(0,a)*SR);x=x[:max(0,N-i)];b[i:i+len(x)]+=g*x
nz=lambda d:r.standard_normal(int(d*SR));tt=lambda d:np.arange(int(d*SR))/SR
bp=lambda x,a,b:sg.sosfilt(sg.butter(2,[a,b],'band',fs=SR,output='sos'),x);lp=lambda x,f:sg.sosfilt(sg.butter(2,f,fs=SR,output='sos'),x)
nn=lambda x:x/(np.abs(x).max()+1e-9)
def whoosh(a,d=.4,g=.3,lo=500,hi=3500):add(fx,nn(bp(nz(d),lo,hi))*np.sin(np.linspace(0,np.pi,int(d*SR)))**2,a,g)
def thud(a,g=.8,f0=55):q=tt(.6);add(fx,np.sin(2*np.pi*np.cumsum(f0+90*np.exp(-q*28))/SR)*np.exp(-q/.14)+.4*nn(lp(nz(.6),900))*np.exp(-q/.05),a,g)
def pop(a,f=520,g=.22):q=tt(.12);add(fx,np.sin(2*np.pi*np.cumsum(f*(1+1.2*q/.12))/SR)*np.exp(-q/.035)*np.minimum(1,q/.003),a,g)
def sweep(a,d,f0,f1,g):q=tt(d);add(fx,np.sin(2*np.pi*np.cumsum(f0*(f1/f0)**(q/d))/SR)*np.sin(np.pi*q/d)**.7,a,g)
def whistle(a,d=.32,g=.2):q=tt(d);add(fx,(np.sin(2*np.pi*2350*q+3*np.sin(2*np.pi*38*q))+.6*np.sin(2*np.pi*2790*q+3*np.sin(2*np.pi*38*q))+.15*nn(bp(nz(d),2000,4000)))*np.minimum(1,np.minimum(q/.012,(d-q)/.04)),a,g)
def page(a,g=.16):add(fx,nn(bp(nz(.09),1800,8000))*np.sin(np.linspace(0,np.pi,int(.09*SR)))**.6,a,g)
w=lambda i,p:next(x['s'] for x in W if x['line']==i and x['w'].lower().startswith(p));s=[x['s'] for x in L];e=[x['e'] for x in L]
# mesmos instantes do main.js
def crowd(a,d,g):x=nn(bp(nz(d),350,1600)+.5*bp(nz(d),700,1100));add(fx,x*np.sin(np.linspace(0,np.pi,int(d*SR)))**.7,a,g)
def buzz(a,d,g=.2,f=110):q=tt(d);add(fx,np.sign(np.sin(2*np.pi*f*q))*.5*np.minimum(1,np.minimum(q/.01,(d-q)/.03)),a,g)
def zap(a,g=.3):add(fx,nn(bp(nz(.22),2500,9000))*(np.sin(2*np.pi*47*tt(.22))>0)*np.exp(-tt(.22)/.09),a,g)
fw=lambda i,p:next((x['s'] for x in W if x['line']==i and re.match(p,x['w'],re.I)),s[i])
s2=fw(0,'^e$')-.05;f15=fw(0,'^15')-.06;ola=fw(5,'^olha')-.1;gen=fw(7,'^gênio')-.12;que=max(fw(8,'^que')-.1,END-1.0)
whoosh(0,.25,.25);sweep(.02,.3,500,1100,.12);[pop(.1+j*.06,f,.16) for j,f in enumerate((660,880,1100))]
whoosh(s2-.12,.28,.35);k=s2+.1
while k<e[0]:buzz(k,.07,.13,150);k+=.2857
thud(f15,1.0,55);sweep(f15,.5,700,180,.2)
whoosh(s[1]-.2,.3,.3);thud(s[1]+.35,.7,90);whoosh(s[1]+.35,.5,.4,300,2500)
whoosh(s[2]-.15,.3,.3);[pop(s[2]+j*.09,f,.14) for j,f in enumerate((784,659,523))];pop(fw(2,'^férias')-.08,480)
whoosh(s[3]-.2,.35,.4);[thud(s[3]+j*.2,.3,95) for j in range(int((e[3]-s[3])/.2))]
thud(s[4]-.05,.9,60);buzz(s[4],e[4]-s[4],.08,880);add(fx,nn(bp(nz(.8),3000,9000))*np.exp(-tt(.8)/.3),s[4],.15)
whoosh(s[5]-.2,.3,.3);pop(s[5]+.1,420);whoosh(ola-.1,.55,.45);pop(ola+.45,520);sweep(ola+.1,.5,300,900,.1)
whoosh(s[6]-.2,.3,.3);buzz(s[6],.16,.22,95);buzz(s[6]+.24,.16,.22,95);thud(s[6],.6)
whoosh(s[7]-.12,.35,.4);thud(gen-.02,.7,110);zap(gen-.02,.35);thud(gen+.1,1.1,48);sweep(gen,.7,200,1600,.2);[pop(gen+.12+j*.07,f,.2) for j,f in enumerate((523,659,784,1047))]
crowd(gen+.1,1.4,.15);whoosh(s[8]-.2,.3,.3);whoosh(que-.1,.35,.35);sweep(que,END-que-.02,260,1000,.13)
# musica original: eletronica leve de jogo, 124 bpm
st=60/124/4;ch=[[57,60,64,69],[53,57,60,65],[55,59,62,67],[52,56,59,64]]
def pl(m,d,g,sq=0):q=tt(d);f=440*2**((m-69)/12);x=np.sin(2*np.pi*f*q)+sum(np.sin(2*np.pi*f*h*q)/h for h in(3,5,7))*sq;return g*x*np.exp(-q/(d*.3))*np.minimum(1,q/.003)
for k in range(int(END/st)+1):
    a=k*st;c=ch[(k//16)%4];j=k%16
    if j%4==0:q=tt(.3);add(mu,np.sin(2*np.pi*np.cumsum(50+110*np.exp(-q*38))/SR)*np.exp(-q/.1),a,.5)
    if j in(4,12):add(mu,nn(bp(nz(.14),1200,6000))*np.exp(-tt(.14)/.04),a,.18)
    if j%2==0:add(mu,nn(bp(nz(.04),7000,14000))*np.exp(-tt(.04)/.01),a,.06)
    if j%4!=0:add(mu,pl(c[0]-24,.16,.3,.6),a)
    add(mu,pl(c[[0,2,1,3,2,1,3,2][k%8]]+12,.2,.06,.7),a)
g=np.ones(N)
for a,b_,l in[(f15-.12,f15+.35,.08),(s[3]-.15,s[3],.0),(gen-.3,gen+.08,.06)]:g[int(a*SR):int(b_*SR)]=l
g=sg.filtfilt(*sg.butter(1,9,fs=SR),g)
v=vo/np.abs(vo).max()*.85;en=np.sqrt(np.maximum(0,lp(v**2,8)));en=np.clip(en/np.percentile(en,95),0,1)
out=v+mu*g*.42*(1-.5*en)+fx*.55*(1-.35*en);out=np.tanh(out*1.1)/1.1;f_=int(.004*SR);out[:f_]*=np.linspace(0,1,f_);out[-f_:]*=np.linspace(1,0,f_)
wf.write(D+'/raw.wav',SR,np.stack([out,out],1).astype(np.float32))
subprocess.run(['ffmpeg','-v','error','-y','-i',D+'/raw.wav','-af','loudnorm=I=-14.5:TP=-1.5:LRA=7','-ar','48000',D+'/final.wav'],check=True);print('mix ok',END)
