import sys, time, torch, torchaudio as ta
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
torch.set_num_threads(4)
m=ChatterboxMultilingualTTS.from_pretrained(device="cpu")
EX=[.65,.6,.85,.75,.55,.85,.6,.55,.9,.55,.5,.6,.55,.55]
lines=[l.strip() for l in open(sys.argv[1],encoding="utf8") if l.strip()]
only=[int(x) for x in sys.argv[3].split(',')] if len(sys.argv)>3 else range(len(lines))
for i in only:
    t1=time.time()
    w=m.generate(lines[i],language_id="pt",audio_prompt_path="/tmp/voice/ref.wav",exaggeration=EX[i],cfg_weight=.4)
    ta.save(f"{sys.argv[2]}_{i:02d}.wav",w,m.sr)
    print(i,round(w.shape[-1]/m.sr,2),"s em",round(time.time()-t1),"s",flush=True)
