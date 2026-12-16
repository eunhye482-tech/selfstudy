import json,re,sys
sys.path.insert(0,'/home/user/w')
import box,words,cond
from extra import X
from extra2 import X2
from sel import S
from wordfreq import zipf_frequency as zf
OUT='/home/user/midterm/grammar/high-writing/'
def meaning(w): return words.D.get(w) or X.get(w) or X2.get(w)
miss=set();rep=[]
for n in range(1,19):
    d=json.load(open(OUT+f'data/w{n}.json'))
    have={it['en'].strip().lower() for u in d['units'] for it in u['items']}
    C=[x for x in box.cands(n) if x[0].strip().lower() not in have]
    u=[u for u in d['units'] if u['title'].startswith('단원종합')]
    assert u,n; u=u[0]
    A=json.load(open(f'/home/user/midterm/grammar/high/audio/hc{n}.json'))
    aud=json.load(open(OUT+f'audio/w{n}.json'))
    vs={v['w'] for v in u['vocab']}
    add=0
    for ref,g in S[n]:
        en,ko=ref if isinstance(ref,tuple) else C[ref]
        if en.strip().lower() in have: continue
        allw=words.sentwords(en)
        for w in allw:
            if not meaning(w): miss.add((n,w))
        ws=[w for w in allw if meaning(w)]
        k=4 if cond.wcount(en)>=18 else 3
        hard=sorted(ws,key=lambda w:zf(w,'en'))[:k]
        hard=[w for w in ws if w in hard]
        c=[g]
        if hard: c.append('주어진 단어를 활용할 것 (필요하면 형태를 바꿀 것): '+', '.join(hard))
        c.append(f'{cond.wcount(en)}단어로 쓸 것'+(' (축약형은 한 단어로 셀 것)' if re.search(r"[A-Za-z]'[A-Za-z]",en) else ''))
        u['items'].append({'ko':ko,'en':en,'c':c}); add+=1; have.add(en.lower())
        for w in ws:
            if w not in vs: vs.add(w); u['vocab'].append({'w':w,'m':meaning(w)})
            if w in A: aud[w]=A[w]
        for tk in en.split():
            tw=re.sub(r'^[^A-Za-z0-9]+|[^A-Za-z0-9]+$','',tk.replace('’',"'")).lower()
            if tw in A: aud[tw]=A[tw]
        if en.lower() in A: aud[en.lower()]=A[en.lower()]
    if '--dry' not in sys.argv:
        json.dump(d,open(OUT+f'data/w{n}.json','w'),ensure_ascii=False,separators=(',',':'))
        json.dump(aud,open(OUT+f'audio/w{n}.json','w'),separators=(',',':'))
    rep.append((n,add,len(u['items']),sum(len(x['items']) for x in d['units'])))
print(rep, sum(r[1] for r in rep), sum(r[3] for r in rep))
print('MISSING',sorted(miss))
