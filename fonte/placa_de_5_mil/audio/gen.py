import sys,json,time,torch,torchaudio as ta
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
torch.set_num_threads(2);D=sys.argv[1]
m=ChatterboxMultilingualTTS.from_pretrained(device="cpu");L=json.load(open(D+"/lines.json"))
for i in map(int,sys.argv[2].split(',')):
    for k in range(4):
        torch.manual_seed(100*k+i);w=m.generate(L[i][1],language_id="pt",exaggeration=L[i][2],cfg_weight=.45,audio_prompt_path=D+"/ref.wav")
        ta.save(f"{D}/m_{i:02d}_{k}.wav",w,m.sr);print(i,k,round(w.shape[-1]/m.sr,2),flush=True)
print("FIM")
