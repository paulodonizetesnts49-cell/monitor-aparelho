import certifi;certifi.where=lambda:'/root/.ccr/ca-bundle.crt'
import edge_tts,asyncio,json
L=json.load(open('lines.json'))
async def main():
    for i,(w,t,_) in enumerate(L):
        if w!='b':continue
        for k,(r,p) in enumerate([('+10%','+8Hz'),('+16%','+14Hz')]):
            await edge_tts.Communicate(t,'pt-BR-FranciscaNeural',rate=r,pitch=p).save(f'm_{i:02d}_{k}.mp3')
asyncio.run(main())
