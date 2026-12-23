import sys,json,time,torch,torchaudio as ta
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
torch.set_num_threads(2)
D=sys.argv[1]; idx=[int(x) for x in sys.argv[2].split(',')]
m=ChatterboxMultilingualTTS.from_pretrained(device="cpu");print("loaded",flush=True)
L=json.load(open(D+"/lines.json"))
for i in sorted(idx,key=lambda i:L[i][0]=="v"):
    who,txt,ex=L[i]
    kw=dict(audio_prompt_path=D+"/ref.wav") if who=="v" else {}
    for take in range(1 if len(txt)>60 else 2):
        torch.manual_seed(100*take+i);t=time.time()
        w=m.generate(txt,language_id="pt",exaggeration=ex,cfg_weight=.4,**kw)
        ta.save(f"{D}/m_{i:02d}_{take}.wav",w,m.sr);print(i,take,round(w.shape[-1]/m.sr,2),round(time.time()-t),flush=True)
print("FIM",flush=True)
