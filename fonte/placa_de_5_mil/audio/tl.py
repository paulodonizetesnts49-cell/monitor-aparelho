import json,re,sys,glob,unicodedata,difflib,subprocess,numpy as np,scipy.io.wavfile as wf
from faster_whisper import WhisperModel
D=sys.argv[1];O=sys.argv[2];SR=24000
L=json.load(open(D+'/lines.json'));GAP=[.14,.16,.12,.12,.12,.12,.10,.55,0]
def norm(w):
    w=''.join(c for c in unicodedata.normalize('NFD',w.lower()) if unicodedata.category(c)!='Mn');w=re.sub(r'[^a-z0-9]','',w);return w
def ff(f,af,sr):
    b=subprocess.run(['ffmpeg','-v','error','-i',f]+(['-af',af] if af else [])+['-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True,check=True).stdout;return np.frombuffer(b,np.float32).copy()
def tidy(x):
    w=240;n=len(x)//w;db=20*np.log10(np.sqrt((x[:n*w].reshape(n,w)**2).mean(1))+1e-9);thr=max(-45,db.max()-34);a=np.where(db>thr)[0]
    out=[];last=None
    for i in range(max(0,a[0]-3),min(n,a[-1]+10)):
        if db[i]>thr:last=i
        if last is not None and i-last>22 and i<a[-1]-4:continue
        out.append(x[i*w:(i+1)*w])
    x=np.concatenate(out);f=120;x[:f]*=np.linspace(0,1,f);x[-f:]*=np.linspace(1,0,f);return x
m=WhisperModel('small',device='cpu',compute_type='int8')
t=.10;words=[];TL=[];tr=[]
for i,(who,txt,_) in enumerate(L):
    toks=txt.split();B=[norm(x) for x in toks];best=None
    for f in sorted(glob.glob(f'{D}/m_{i:02d}_*.*')):
        x=tidy(ff(f,'loudnorm=I=-18:TP=-2',SR));wf.write('/tmp/_gpu.wav',SR,(x*32000).astype(np.int16));y=ff('/tmp/_gpu.wav',None,16000)
        s,_=m.transcribe(y,language='pt',word_timestamps=True);W=[(w.word.strip(),w.start,w.end) for q in s for w in q.words]
        W=[x for x in W];r=difflib.SequenceMatcher(None,''.join(B),''.join(norm(w[0]) for w in W)).ratio();d=len(x)/SR
        print(i,f[-6:],round(r,2),round(d,2),' '.join(w[0] for w in W));sc=r-.03*max(0,d-len(txt)/13)
        if best is None or sc>best[0]:best=(sc,x,W)
    _,x,W=best;d=len(x)/SR;A=[norm(w[0]) for w in W];tm=[None]*len(toks)
    for a,b,n in difflib.SequenceMatcher(None,B,A,autojunk=False).get_matching_blocks():
        for k in range(n):tm[a+k]=[W[b+k][1],W[b+k][2]]
    k=0
    while k<len(toks):
        if tm[k]:k+=1;continue
        j=k
        while j<len(toks) and not tm[j]:j+=1
        t0=tm[k-1][1] if k else 0;t1=tm[j][0] if j<len(toks) else d
        if t1-t0<.08*(j-k):t1=min(d,t0+.12*(j-k))
        tot=sum(len(B[q])+1 for q in range(k,j));c=t0
        for q in range(k,j):e=(t1-t0)*(len(B[q])+1)/tot;tm[q]=[c,c+e];c+=e
        k=j
    for w,(a,b) in zip(toks,tm):words.append(dict(w=w,s=round(t+a,3),e=round(t+max(b,a+.08),3),line=i))
    TL.append(dict(s=round(t,3),e=round(t+d,3)));tr.append((who,t,x));t+=d+GAP[i]
END=round(t+.30,3);N=int(END*SR);n1=np.zeros(N,np.float32);n2=np.zeros(N,np.float32)
for who,a,x in tr:
    q=(n1 if who!='d' else n2);i=int(a*SR);x=x[:N-i];q[i:i+len(x)]+=x
wf.write(D+'/bia.wav',SR,n1);wf.write(D+'/teo.wav',SR,n2)
env=[float(np.sqrt(np.mean((n1+n2)[int(k*SR/24):int((k+1)*SR/24)]**2)+1e-12)) for k in range(int(END*24)+1)];p=np.percentile(env,95);env=[round(min(1,e/p),2) for e in env]
o=[];i=0
while i<len(words):
    w=dict(words[i]);n=norm(w['w']);pu=re.sub(r'[^.,!?]','',w['w'])
    if n=='cinco':o.append(dict(w='R$ 5 mil,',s=w['s'],e=words[i+1]['e'],line=w['line']));i+=2;continue
    if n=='quinze':o.append(dict(w='15 FPS!',s=w['s'],e=words[i+3]['e'],line=w['line']));i+=4;continue
    if n=='placa' and w['line']==6:o.append(dict(w='placa-mãe?!',s=w['s'],e=words[i+1]['e'],line=6));i+=2;continue
    o.append(w);i+=1
json.dump(o,open(O+'/words.json','w'),ensure_ascii=False);json.dump(env,open(O+'/env.json','w'));json.dump(dict(L=TL,end=END,who=[l[0] for l in L]),open(O+'/tl.json','w'));print('END',END,TL)
