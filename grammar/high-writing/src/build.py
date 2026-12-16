import json,re,sys
sys.path.insert(0,'/home/user/w')
import extract,words,cond
from extra import X
from wordfreq import zipf_frequency as zf
OUT='/home/user/midterm/grammar/high-writing/'
def meaning(w): return words.D.get(w) or X.get(w)
summary=[]
for n in range(1,19):
    d,r=extract.items(n)
    A=json.load(open(f'/home/user/midterm/grammar/high/audio/hc{n}.json'))
    aud={}
    units=[]
    for si,s in enumerate(d['sections']):
        its=[o for o in r if o['sec']==si]
        if not its: continue
        sl=cond.secLabel(s['title'])
        if sl.startswith('단원종합') or sl.startswith('실전'): sl=d['title']
        voc=[];seen=set();items=[]
        for o in its:
            ws=[w for w in words.sentwords(o['en']) if meaning(w)]
            for w in ws:
                if w not in seen: seen.add(w);voc.append({'w':w,'m':meaning(w)})
                if w in A: aud[w]=A[w]
            g=cond.gram(o['exp'],o['tgt'],sl)
            g=re.sub(r'\s*그대로 맞다$','',g)
            if g!=sl and not re.search(r'[가-힣]',g):
                g=f'{sl} – {g}'
            hard=sorted(ws,key=lambda w:zf(w,'en'))[:3]
            hard=[w for w in ws if w in hard]
            c=[f'문법: {g}']
            if hard: c.append('주어진 단어를 활용할 것 (필요하면 형태를 바꿀 것): '+', '.join(hard))
            c.append(f'{cond.wcount(o["en"])}단어로 쓸 것'+(' (축약형은 한 단어로 셀 것)' if re.search(r"[A-Za-z]'[A-Za-z]",o['en']) else ''))
            for tk in o['en'].split():
                tw=re.sub(r'^[^A-Za-z0-9]+|[^A-Za-z0-9]+$','',tk.replace('’',"'")).lower()
                if tw in A: aud[tw]=A[tw]
            k=o['en'].lower()
            if k in A: aud[k]=A[k]
            items.append({'ko':o['ko'],'en':o['en'],'c':c})
        units.append({'id':s['id'],'title':s['title'],'vocab':voc,'items':items})
    out={'id':f'w{n}','no':n,'title':d['title'],'units':units}
    json.dump(out,open(OUT+f'data/w{n}.json','w'),ensure_ascii=False,separators=(',',':'))
    json.dump(aud,open(OUT+f'audio/w{n}.json','w'),separators=(',',':'))
    summary.append((n,d['title'],sum(len(u['items']) for u in units)))
print(summary, sum(x[2] for x in summary))
