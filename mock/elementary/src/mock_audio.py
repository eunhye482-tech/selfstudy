# 모의고사 단어 발음 mp3 (Kokoro af_heart). 없는 것만 만든다.
import json, glob, re, os, subprocess, sys, time
import soundfile as sf
from kokoro_onnx import Kokoro
OUT='/home/user/midterm/mock/audio'; os.makedirs(OUT, exist_ok=True)
words=set()
for f in glob.glob('/home/user/work/data/v*.json')+glob.glob('/home/user/work/data/mv*.json'):
    for v in json.load(open(f)):
        words.add((v['w'] if isinstance(v,dict) else v[0]).lower())
todo=[w for w in sorted(words) if not os.path.exists(f"{OUT}/{re.sub(r'[^a-z0-9]+','-',w)}.mp3")]
print(len(words),'words,',len(todo),'to make',flush=True)
k=Kokoro('/opt/kokoro/kokoro-v1.0.onnx','/opt/kokoro/voices-v1.0.bin'); t=time.time()
for i,w in enumerate(todo):
    if time.time()-t>540: print('time, left',len(todo)-i); break
    a,sr=k.create(w,voice='af_heart',speed=0.9,lang='en-us')
    sf.write('/tmp/mw.wav',a,sr)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/mw.wav','-ac','1','-b:a','32k',f"{OUT}/{re.sub(r'[^a-z0-9]+','-',w)}.mp3"],check=True)
print('done',len(glob.glob(OUT+'/*.mp3')))
