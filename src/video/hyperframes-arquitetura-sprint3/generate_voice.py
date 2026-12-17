import json
from pathlib import Path
import soundfile as sf
from kokoro_onnx import Kokoro
ROOT=Path(__file__).resolve().parent
req=json.loads((ROOT/'audio_request.json').read_text(encoding='utf-8'))
out=ROOT/'assets'/'voice-v2'; out.mkdir(parents=True,exist_ok=True)
k=Kokoro(r'C:\Users\Inteli\.cache\hyperframes\tts\models\kokoro-v1.0.onnx',r'C:\Users\Inteli\.cache\hyperframes\tts\voices\voices-v1.0.bin')
meta=[]
for line in req['lines']:
    samples,rate=k.create(line['text'],voice=req['voice'],speed=1.25,lang=req['lang'])
    path=out/f"{line['id']}.wav"; sf.write(path,samples,rate)
    meta.append({'id':line['id'],'path':path.relative_to(ROOT).as_posix(),'duration_s':len(samples)/rate})
(ROOT/'audio_meta_v2.json').write_text(json.dumps({'voices':meta},ensure_ascii=False,indent=2),encoding='utf-8')
