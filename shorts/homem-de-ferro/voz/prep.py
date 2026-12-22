import numpy as np, scipy.io.wavfile as wf, scipy.signal as sg, json, subprocess, re, unicodedata, difflib, sys
SR=24000
def load(f):
    sr,x=wf.read(f);x=x.astype(np.float32)
    if x.ndim>1:x=x.mean(1)
    if x.max()>2:x/=32768
    return x
def frames_db(x,win=240):
    n=len(x)//win;r=np.sqrt((x[:n*win].reshape(n,win)**2).mean(1)+1e-12);return 20*np.log10(r+1e-9)
def tidy(x,gap_max=.28,thr=-42,lead=.03,tail=.10):
    db=frames_db(x);win=240;act=db>thr
    # runs de fala
    runs=[];i=0
    while i<len(act):
        if act[i]:
            j=i
            while j<len(act) and act[j]:j+=1
            runs.append([i,j]);i=j
        else:i+=1
    # junta runs com gap < .12s
    m=[runs[0]]
    for r in runs[1:]:
        if (r[0]-m[-1][1])*win/SR<.12:m[-1][1]=r[1]
        else:m.append(r)
    out=[];pos=[]
    cf=int(.008*SR)
    def seg(a,b):return x[a*win:b*win]
    first=max(0,m[0][0]*win-int(lead*SR));
    pieces=[]
    for k,(a,b) in enumerate(m):
        s=max(0,a*win-int(.02*SR)) if k else first; e=min(len(x),b*win+int(.03*SR))
        if k==len(m)-1:e=min(len(x),b*win+int(tail*SR))
        pieces.append(x[s:e])
    res=pieces[0]
    gaps=[]
    for k in range(1,len(pieces)):
        g=(m[k][0]-m[k-1][1])*win/SR
        gl=min(g,gap_max) if g>.3 else g
        gaps.append((g,gl))
        res=np.concatenate([res,np.zeros(int(gl*SR),np.float32),pieces[k]])
    return res,gaps
clips=[]
for i in range(14):
    x=load(f'/tmp/voice/m_{i:02d}.wav');y,g=tidy(x)
    y=y*np.hanning(len(y))**.02
    # fade curtos
    f=int(.006*SR);y[:f]*=np.linspace(0,1,f);y[-f:]*=np.linspace(1,0,f)
    wf.write(f'/tmp/voice/t_{i:02d}.wav',SR,(y*32767).astype(np.int16))
    print(i,round(len(x)/SR,2),'->',round(len(y)/SR,2),[(round(a,2),round(b,2)) for a,b in g])
