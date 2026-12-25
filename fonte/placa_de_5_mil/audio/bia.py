import certifi;certifi.where=lambda:'/root/.ccr/ca-bundle.crt'
import edge_tts,asyncio,json
L=json.load(open('lines.json'));V={'p':('pt-BR-ThalitaMultilingualNeural',[('+10%','+10Hz'),('+18%','+18Hz')]),'c':('pt-BR-AntonioNeural',[('+8%','+45Hz'),('+16%','+60Hz')])}
async def main():
    for i,(w,t,_) in enumerate(L):
        if w not in V:continue
        for k,(r,p) in enumerate(V[w][1]):await edge_tts.Communicate(t,V[w][0],rate=r,pitch=p).save(f'm_{i:02d}_{k}.mp3')
asyncio.run(main())
