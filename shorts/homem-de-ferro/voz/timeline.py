import numpy as np, scipy.io.wavfile as wf, scipy.signal as sg, json, re, unicodedata, difflib, subprocess
from faster_whisper import WhisperModel
SR=24000
LINES=[l.strip() for l in open('/tmp/voice/roteiro.txt',encoding='utf8') if l.strip()]
GAPS=[.22,.10,.10,.18,.10,.14,.16,.06,.12,.16,.16,.16,.18]   # depois de cada linha
START=.10
def norm(w):
    w=unicodedata.normalize('NFD',w.lower());w=''.join(c for c in w if unicodedata.category(c)!='Mn');return re.sub(r'[^a-z0-9]','',w)
def load16(f):
    b=subprocess.run(["ffmpeg","-v","error","-i",f,"-ac","1","-ar","16000","-f","f32le","-"],capture_output=True).stdout
    return np.frombuffer(b,np.float32)
model=WhisperModel("small",device="cpu",compute_type="int8")
clips=[];t=START;starts=[];words=[]
audio=np.zeros(int(60*SR),np.float32)
for i,line in enumerate(LINES):
    f=f'/tmp/voice/t_{i:02d}.wav';sr,x=wf.read(f);x=x.astype(np.float32)/32768
    dur=len(x)/SR
    audio[int(t*SR):int(t*SR)+len(x)]+=x
    seg,_=model.transcribe(load16(f),language='pt',word_timestamps=True,initial_prompt=line)
    asr=[(w.word.strip(),w.start,w.end) for s in seg for w in s.words]
    toks=line.split()
    A=[norm(a[0]) for a in asr];B=[norm(b) for b in toks]
    sm=difflib.SequenceMatcher(None,B,A,autojunk=False)
    tm=[None]*len(toks)
    for a,b,n in sm.get_matching_blocks():
        for k in range(n):tm[a+k]=(asr[b+k][1],asr[b+k][2])
    # interpola faltantes
    sp0=asr[0][1] if asr else 0;sp1=asr[-1][2] if asr else dur
    idx=[k for k in range(len(toks)) if tm[k]]
    def fill(lo,hi,t0,t1):
        ks=list(range(lo,hi));
        if not ks:return
        ws=[max(2,len(toks[k])) for k in ks];tot=sum(ws);c=t0
        for k,w in zip(ks,ws):
            d=(t1-t0)*w/tot;tm[k]=(c,c+d);c+=d
    prev=-1;pt=sp0
    for k in idx+[len(toks)]:
        nt=tm[k][0] if k<len(toks) else sp1
        fill(prev+1,k,pt,nt)
        if k<len(toks):pt=tm[k][1]
        prev=k
    print(i,'asr:',' '.join(a[0] for a in asr),'| match',len(idx),'/',len(toks))
    for k,tk in enumerate(toks):words.append({'w':tk,'s':round(t+tm[k][0],3),'e':round(t+tm[k][1],3),'line':i})
    starts.append(t);clips.append(dur)
    t+=dur+(GAPS[i] if i<len(GAPS) else 0)
END=starts[-1]+clips[-1]+.25
audio=audio[:int(END*SR)]
wf.write('/tmp/voice/narr_24k.wav',SR,(np.clip(audio,-1,1)*32767).astype(np.int16))
P='/home/user/monitor-aparelho/shorts/homem-de-ferro/'
json.dump([{'w':w['w'],'s':w['s'],'e':w['e'],'line':w['line']} for w in words],open(P+'words.json','w'),ensure_ascii=False)
def ws(line,key,nth=0):
    c=[w for w in words if w['line']==line and norm(w['w'])==key]
    if len(c)<=nth: raise SystemExit('nao achei '+key)
    return c[nth]['s']
pre=.06
st=[round(x-pre,3) for x in starts];st[0]=0
TL={'L':[st[0],st[1],st[4],st[6],st[7],st[10],st[11],st[12],st[13]],'end':round(END,3),'char':[2,5,8],
 'w':{'parabens':ws(0,'parabens'),'tres':ws(1,'tres'),'dois':ws(1,'dois'),'daconta':st[2],'um':starts[3],'lindo':ws(4,'lindo'),'moleza':st[5],
      'freia':ws(6,'freia'),'trinta':ws(6,'trinta'),'maseu':st[8],'cerebro':ws(9,'cerebro')}}
TL['cd']=[round(clips[i],3) for i in (2,5,8)]
TL['w']={k:round(float(v),3) for k,v in TL['w'].items()}
json.dump(TL,open(P+'tl.json','w'))
print(TL)
