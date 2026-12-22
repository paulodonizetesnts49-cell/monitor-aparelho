import numpy as np, scipy.io.wavfile as wf, scipy.signal as sg, json, re, unicodedata, difflib, subprocess
from faster_whisper import WhisperModel
SR=24000
LINES=[l.strip() for l in open('/tmp/voice/roteiro2.txt',encoding='utf8') if l.strip()]
GAPS=[.15,.45,.10,.12,.30,.08,.10]   # depois de cada linha
START=.10
def norm(w):
    w=unicodedata.normalize('NFD',w.lower());w=''.join(c for c in w if unicodedata.category(c)!='Mn');return re.sub(r'[^a-z0-9]','',w)
def load16(f):
    b=subprocess.run(["ffmpeg","-v","error","-i",f,"-ac","1","-ar","16000","-f","f32le","-"],capture_output=True).stdout
    return np.frombuffer(b,np.float32)
model=WhisperModel("small",device="cpu",compute_type="int8")
clips=[];t=START;starts=[];words=[]
audio=np.zeros(int(40*SR),np.float32)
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
END=starts[-1]+clips[-1]+.04
audio=audio[:int(END*SR)]
wf.write('/tmp/voice/narr_24k.wav',SR,(np.clip(audio,-1,1)*32767).astype(np.int16))
# exibicao: junta tokens falados em tokens de tela
def merge(ws):
    out=[];i=0
    while i<len(ws):
        a=norm(ws[i]['w']);seq=[norm(x['w']) for x in ws[i:i+3]]
        if seq[:3]==['um','cinquenta','avos']:
            out.append({'w':'1/50','s':ws[i]['s'],'e':ws[i+2]['e']});i+=3;continue
        if seq[:3]==['quarenta','mil','quilometros']:
            w3=ws[i+2]['w'];out.append({'w':'40 MIL KM'+(w3[-1] if w3[-1] in '.,' else ''),'s':ws[i]['s'],'e':ws[i+2]['e']});i+=3;continue
        if a=='cinquenta':
            out.append({'w':'50'+(ws[i]['w'][-1] if ws[i]['w'][-1] in '.,:;' else ''),'s':ws[i]['s'],'e':ws[i]['e']});i+=1;continue
        if a=='quarenta' and norm(ws[i+1]['w'])=='mil':
            pass
        out.append({'w':ws[i]['w'],'s':ws[i]['s'],'e':ws[i]['e']});i+=1
    return out
disp=merge(words)
json.dump(disp,open('/home/claude/r3d/words.json','w'),ensure_ascii=False)
def wstart(line,pred):
    for w in words:
        if w['line']==line and pred(norm(w['w'])):return w['s']
    raise SystemExit('nao achei palavra')
pre=.06
TL={'a1':starts[1]-pre,'a2':starts[2]-pre,'b1':starts[3]-pre,
 'bm':wstart(3,lambda n:n=='e' and True) ,
 'b3':starts[4]-pre,'c1':starts[5]-.12,'c2':wstart(5,lambda n:n=='entao')-pre,
 'c3':starts[6]-pre,'c3b':wstart(6,lambda n:n=='so')-pre,'d':starts[7]-pre,'end':round(END,3)}
# "E os sabios": o 'e' do inicio da 2a frase (apos "sombra.")
ws4=[w for w in words if w['line']==3];k=[j for j,w in enumerate(ws4) if norm(w['w'])=='sombra'][0]
TL['bm']=ws4[k+1]['s']-pre
TL={k:round(v,3) for k,v in TL.items()}
json.dump(TL,open('/home/claude/r3d/tl.json','w'));json.dump({'starts':starts,'durs':clips,'words':words},open('/tmp/voice/timing_raw.json','w'),ensure_ascii=False)
print(TL)
