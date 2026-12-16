import json,re,sys
sys.path.insert(0,'/home/user/w'); sys.path.insert(0,'/home/user/m3')
import words,cond,assemble
from extra import X
from extra2 import X2
try:
    from extra3 import X3
except Exception: X3={}
from wordfreq import zipf_frequency as zf
words.TH=5.0
OUT='/home/user/midterm/grammar/middle3-writing/'
def meaning(w): return words.D.get(w) or X.get(w) or X2.get(w) or X3.get(w)
miss=set();summ=[]
dry='--dry' in sys.argv
for n in range(1,19):
    d,res=assemble.build(n)
    A=json.load(open(f'/home/user/midterm/grammar/middle3/audio/g3c{n}.json'))
    aud={};units=[]
    ex=len(d['sections'])-1
    for si,items in res.items():
        if not items: continue
        s=d['sections'][si]; voc=[];seen=set();out=[]
        for it in items:
            en=it['en']; allw=words.sentwords(en)
            caps={t.lower() for t in re.findall(r"\b[A-Z][a-z]+",en)}
            allw=[w for w in allw if meaning(w) or w not in caps]
            for w in allw:
                if not meaning(w): miss.add(w)
            ws=[w for w in allw if meaning(w)]
            k=4 if cond.wcount(en)>=18 else 3
            hard=sorted(ws,key=lambda w:zf(w,'en'))[:k]; hard=[w for w in ws if w in hard]
            c=[it['g']]
            if hard: c.append('주어진 단어를 활용할 것 (필요하면 형태를 바꿀 것): '+', '.join(hard))
            c.append(f'{cond.wcount(en)}단어로 쓸 것'+(' (축약형은 한 단어로 셀 것)' if re.search(r"[A-Za-z]'[A-Za-z]",en) else ''))
            out.append({'ko':it['ko'],'en':en,'c':c})
            for w in ws:
                if w not in seen: seen.add(w); voc.append({'w':w,'m':meaning(w)})
            for tk in en.split():
                tw=re.sub(r'^[^A-Za-z0-9]+|[^A-Za-z0-9]+$','',tk.replace('’',"'")).lower()
                if tw in A: aud[tw]=A[tw]
            if en.lower() in A: aud[en.lower()]=A[en.lower()]
        title='단원종합문제' if si==ex else s['title']
        uid='rev' if si==ex else s['id']
        units.append({'id':uid,'title':title,'vocab':voc,'items':out})
    o={'id':f'w{n}','no':n,'title':d['title'],'units':units}
    if not dry:
        json.dump(o,open(OUT+f'data/w{n}.json','w'),ensure_ascii=False,separators=(',',':'))
        json.dump(aud,open(OUT+f'audio/w{n}.json','w'),separators=(',',':'))
    summ.append((n,sum(len(u['items']) for u in units),sum(len(u['vocab']) for u in units),len(aud)))
print(summ,sum(s[1] for s in summ))
print('MISSING',len(miss),sorted(miss))
