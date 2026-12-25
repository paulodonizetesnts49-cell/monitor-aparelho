import certifi;certifi.where=lambda:'/root/.ccr/ca-bundle.crt'
import edge_tts,asyncio
P='pt-BR-ThalitaMultilingualNeural';C='pt-BR-AntonioNeural'
J=[(7,P,'É em mim! Gênio!','-4%','+10Hz'),(7,P,'É em mim, seu gênio!','+0%','+10Hz'),(7,P,'É, em mim... gênio!','-6%','+12Hz'),(7,P,'É em mim, gênio!','-14%','+8Hz'),
(4,C,'Socorro! Sou eu!','-6%','+30Hz'),(4,C,'Socorro! Sou eu!','+0%','+40Hz'),(4,C,'Socorro, sou eu!','-4%','+20Hz')]
async def m():
    n={}
    for i,v,t,r,p in J:
        k=n.get(i,0);n[i]=k+1;await edge_tts.Communicate(t,v,rate=r,pitch=p).save(f'm_{i:02d}_{k}.mp3')
asyncio.run(m())
