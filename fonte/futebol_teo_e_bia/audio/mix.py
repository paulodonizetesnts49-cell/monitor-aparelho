import numpy as np,scipy.signal as sg,scipy.io.wavfile as wf,json,sys,subprocess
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
thud(.24,.8,70);whoosh(.26,.45,.4);proib=w(0,'proib')-.12;whoosh(proib-.2,.35,.35);whistle(proib-.02,.34);thud(proib+.05,.6)
q=.0;whoosh(s[1]-.2,.3,.25);pop(s[1]+.1,700);m1=(s[1]+e[1])/2;whoosh(m1-.12,.25,.3);pop(m1,480)
sl=w(2,'decreto')+.04;sweep(max(e[1],sl-.42),.42,1300,260,.16);thud(sl,1.25,48);add(fx,nn(lp(nz(.3),2500))*np.exp(-tt(.3)/.05),sl,.55)
c=w(2,'1941')-.1;whoosh(c-.15,.35,.35);pop(c+.08,420)
whoosh(s[3]-.2,.3,.3);sweep(s[3],s[4]-s[3]-.12,220,900,.13);pop(s[3]+.02,560)
whoosh(s[4]-.2,.3,.25);n=w(4,'contra')-.12
q_=tt(.42);add(fx,nn(bp(nz(.42),500,3500)*(.6+.4*np.sin(2*np.pi*np.cumsum(14-16*q_)/SR)))*np.sin(np.pi*q_/.42),n-.2,.42);pop(n+.12,430,.26)
k=np.ceil((s[4]-.06)*1.75)/1.75
while k<s[5]-.1:thud(k,.3,95);k+=1/1.75
a=s[5]+.45;b=w(6,'1979')+.02;whoosh(s[5]-.2,.3,.25)
d=.13
while a<b-.03:page(a);a+=d;d=max(.05,d*.95)
sweep(b-.8,.78,260,1100,.13);thud(b,.95);[pop(b+.03+j*.07,f,.2) for j,f in enumerate((523,659,784))]
def crowd(a,d,g):x=nn(bp(nz(d),350,1600)+.5*bp(nz(d),700,1100));add(fx,x*np.sin(np.linspace(0,np.pi,int(d*SR)))**.7,a,g)
crowd(b,1.3,.2);crowd(.1,1.5,.12)
p=w(6,'o')if False else next(x['s'] for x in W if x['line']==6 and x['w']=='O');whoosh(p-.2,.35,.3);[pop(p+.1+j*.18,300-j*30,.14) for j in range(2)];pop(w(6,'aposentado')-.08,460)
whoosh(s[7]-.22,.32,.3);pop(w(7,'mito')-.04,520);re_=w(7,'responde')-.22;whoosh(re_-.12,.3,.28);sweep(re_,END-re_-.02,240,1200,.17);crowd(re_,END-re_,.1)
# musica original: samba leve sintetico, 120 bpm (surdo, tamborim, baixo e cavaquinho)
st=.125;tam=[1,0,1,0,1,1,0,1,0,1,0,1,1,0,1,0];ch=[[57,60,64,67],[62,65,69,72],[55,59,62,65],[60,64,67,71]]
def pl(m,d,g):q=tt(d);f=440*2**((m-69)/12);return g*(np.sin(2*np.pi*f*q)+.45*np.sin(4*np.pi*f*q)+.2*np.sin(6*np.pi*f*q))*np.exp(-q/(d*.25))*np.minimum(1,q/.002)
for k in range(int(END/st)+1):
    a=k*st;c=ch[(k//16)%4];j=k%16
    if j%8==4:q=tt(.4);add(mu,np.sin(2*np.pi*np.cumsum(58+40*np.exp(-q*30))/SR)*np.exp(-q/.13),a,.5)
    if j%8==0:q=tt(.25);add(mu,np.sin(2*np.pi*np.cumsum(78+40*np.exp(-q*30))/SR)*np.exp(-q/.06),a,.28)
    if tam[j]:add(mu,nn(bp(nz(.05),900,3800))*np.exp(-tt(.05)/.01),a,.11);[add(mu,pl(n_+12,.22,.045),a+x*.006) for x,n_ in enumerate(c)]
    add(mu,nn(bp(nz(.04),6000,13000))*np.exp(-tt(.04)/.01),a,.05 if j%4 else .08)
    if j in(0,6,8,14):add(mu,pl(c[0]-24+(7 if j in(6,14) else 0),.3,.3),a)
g=np.ones(N)
for a,b_,l in[(sl-.4,sl+.05,.1),(s[4]-.22,s[4],.0),(n-.2,n+.25,.08),(b-.25,b,.15)]:g[int(a*SR):int(b_*SR)]=l
g=sg.filtfilt(*sg.butter(1,9,fs=SR),g)
v=vo/np.abs(vo).max()*.85;en=np.sqrt(np.maximum(0,lp(v**2,8)));en=np.clip(en/np.percentile(en,95),0,1)
out=v+mu*g*.42*(1-.5*en)+fx*.55*(1-.35*en);out=np.tanh(out*1.1)/1.1;f_=int(.004*SR);out[:f_]*=np.linspace(0,1,f_);out[-f_:]*=np.linspace(1,0,f_)
wf.write(D+'/raw.wav',SR,np.stack([out,out],1).astype(np.float32))
subprocess.run(['ffmpeg','-v','error','-y','-i',D+'/raw.wav','-af','loudnorm=I=-14.5:TP=-1.5:LRA=7','-ar','48000',D+'/final.wav'],check=True);print('mix ok',END)
