import numpy as np,scipy.signal as sg,scipy.io.wavfile as wf,json,sys,subprocess
D,O=sys.argv[1:3];SR=48000;T=json.load(open(O+'/tl.json'));W=json.load(open(O+'/words.json'));L=T['L'];END=T['end'];N=int(SR*END);r=np.random.default_rng(3)
def ff(f,af):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-af',af,'-ac','1','-ar','48000','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).copy()
fit=lambda x:np.pad(x,(0,max(0,N-len(x))))[:N]
v=fit(ff(D+'/voz.wav','highpass=f=75,acompressor=threshold=-21dB:ratio=3:attack=6:release=90:makeup=2,equalizer=f=3200:t=q:w=1.2:g=2'))
ia=fit(ff(D+'/ia.wav','highpass=f=250,lowpass=f=7500'));t=np.arange(N)/SR
ia=.85*ia+.28*ia*np.sin(2*np.pi*62*t);d=int(.011*SR);ia[d:]+=.3*ia[:-d];ia=ia/np.abs(ia).max()*.75
fx=np.zeros(N);mu=np.zeros(N)
def add(b,x,a,g=1):
    i=int(max(0,a)*SR);x=x[:N-i];b[i:i+len(x)]+=g*x
nz=lambda d:r.standard_normal(int(d*SR));tt=lambda d:np.arange(int(d*SR))/SR
bp=lambda x,a,b:sg.sosfilt(sg.butter(2,[a,b],'band',fs=SR,output='sos'),x);lp=lambda x,f:sg.sosfilt(sg.butter(2,f,fs=SR,output='sos'),x)
nn=lambda x:x/(np.abs(x).max()+1e-9)
def whoosh(a,d=.4,g=.3,lo=500,hi=3500):x=nn(bp(nz(d),lo,hi))*np.sin(np.linspace(0,np.pi,int(d*SR)))**2;add(fx,x,a,g)
def thud(a,g=.8,f0=55):q=tt(.6);add(fx,np.sin(2*np.pi*np.cumsum(f0+90*np.exp(-q*28))/SR)*np.exp(-q/.14)+.4*nn(lp(nz(.6),900))*np.exp(-q/.05),a,g)
def clack(a,g=.25,f=900):q=tt(.12);add(fx,(np.sin(2*np.pi*f*q)+.6*np.sin(2*np.pi*f*2.76*q)+.5*nn(nz(.12)))*np.exp(-q/.018),a,g)
def beep(a,f=880,g=.16,d=.1):q=tt(d);add(fx,np.sin(2*np.pi*f*q)*np.minimum(1,q/.004)*np.exp(-q/(d*.5)),a,g)
def sweep(a,d,f0,f1,g):q=tt(d);add(fx,np.sin(2*np.pi*np.cumsum(f0*(f1/f0)**(q/d))/SR)*np.sin(np.pi*q/d)**.7,a,g)
def jet(a,b,g=.16):x=nn(lp(nz(b-a),1100)+.4*bp(nz(b-a),1500,5000));e=np.minimum(1,np.minimum(np.arange(len(x))/(.15*SR),np.arange(len(x))[::-1]/(.06*SR)));add(fx,x*e,a,g)
w=lambda i,p:next(x['s'] for x in W if x['line']==i and x['w'].lower().startswith(p))
s=[x['s'] for x in L]
sweep(.08,.35,300,900,.15)
for k in range(9):clack(.55+k*.075,.2,650+k*70)
thud(1.3,.5);whoosh(w(0,'parab')-.2);beep(w(0,'tr'),700,.12);beep(s[1]-.05,1200,.1);beep(s[1]+.06,1600,.1)
lz=s[3]-.08;jet(lz-.75,lz+.02,.3);thud(lz-.4,.7);whoosh(lz-.2,.5,.45);jet(lz,s[5]-.1,.15);whoosh((lz+w(3,'primeira')-.35)/2-.15);whoosh(w(3,'primeira')-.55,.6,.4,300,2000)
c=w(3,'cores');sweep(c-.1,.9,700,170,.16);whoosh(s[4]-.25,.6,.4,300,2000)
for k in range(5):thud(s[4]+.5+k*.62,.4,45);thud(s[4]+.66+k*.62,.25,42)
beep(s[6]-.05,520,.1,.2)
p=s[7]-.1;st=s[9]-.1;whoosh(p-.1,.6,.5);jet(p,st,.2)
for k in range(3):beep(p+k*(st-p)/3,1000+k*200,.24,.16)
whoosh(s[8]-.15,.5,.45);sweep(s[8],st-s[8],1500,260,.12);clack(st,.5,400);thud(st,.8)
vc=w(9,'voc');q=tt(.35);add(fx,nn(bp(nz(.35),300,1600))*np.exp(-q/.06)+.7*np.sin(2*np.pi*np.cumsum(180-200*q)/SR)*np.exp(-q/.08),vc+.02,.5)
b=w(10,'bate')+.02;sweep(s[10]-.1,b-s[10]+.1,250,700,.12);thud(b+.06,1.0,75)
for k in range(4):beep(b+.25+k*.13,1900+(k%2)*400,.06,.12)
x=s[11];whoosh(x-.2);jet(x-.08,w(11,'nas')-.06,.13);whoosh(w(11,'nas')-.2);
pu=w(11,'puxou')
for k in range(14):beep(pu-.05+k*.07,760-k*38,.09,.07)
f=w(11,'freada');whoosh(f-.45,.4,.45);v8=w(11,'28')
sweep(f-.3,max(.3,v8-f+.25),1300,250,.14);thud(v8-.03,1.1);clack(v8-.03,.3,300)
whoosh(s[12]-.25);beep(s[12]+.25,1200,.13);beep(s[12]+.34,1600,.13)
px=w(12,'pr');clack(px,.35);sweep(px+.08,.6,300,1500,.2);whoosh(px+.05,.6,.35)
for k in range(5):clack(px+.1+k*.05,.14,800+60*k)
beep(END-.75,700,.12)
# música original: baixo + marimba, 120 bpm; cala no túnel e na câmera lenta
st8=.25;pat=[0,None,7,12,None,10,7,None,3,None,7,10,12,None,7,5]
for k in range(int(END/st8)+1):
    a=k*st8;root=[45,45,41,43][(k//16)%4]
    def nt(m,d,g,h=.3):q=tt(d);f=440*2**((m-69)/12);add(mu,(np.sin(2*np.pi*f*q)+h*np.sin(4*np.pi*f*q))*np.exp(-q/(d*.3))*np.minimum(1,q/.003),a,g)
    if k%2==0:nt(root-12+(12 if k%8==6 else 0),.4,.35,.5)
    if pat[k%16] is not None:nt(root+24+pat[k%16],.35,.11)
    if k%4==0:q=tt(.2);add(mu,np.sin(2*np.pi*np.cumsum(48+110*np.exp(-q*40))/SR)*np.exp(-q/.07),a,.4)
    if k%4==2:q=tt(.12);add(mu,nn(bp(nz(.12),1500,7000))*np.exp(-q/.03),a,.13)
    q=tt(.05);add(mu,nn(bp(nz(.05),6000,12000))*np.exp(-q/.012),a,.05)
g=np.ones(N)
for a,b_,l in [(s[4]+.8,p,.12),(st,b+.05,.12),(s[12]-.1,px,.45)]:g[int(a*SR):int(b_*SR)]=l
g=sg.filtfilt(*sg.butter(1,6,fs=SR),g)
vo=v/np.abs(v).max()*.85+ia;e=np.sqrt(np.maximum(0,lp(vo**2,8)));e=np.clip(e/np.percentile(e,95),0,1)
out=vo+mu*g*.42*(1-.5*e)+fx*.62*(1-.3*e);out=np.tanh(out*1.1)/1.1;f_=int(.004*SR);out[:f_]*=np.linspace(0,1,f_);out[-f_:]*=np.linspace(1,0,f_)
wf.write(D+'/raw.wav',SR,np.stack([out,out],1).astype(np.float32))
subprocess.run(['ffmpeg','-v','error','-y','-i',D+'/raw.wav','-af','loudnorm=I=-14.5:TP=-1.5:LRA=7','-ar','48000',D+'/final.wav'],check=True);print('mix ok',END)
