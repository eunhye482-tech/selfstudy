import json,re
def boxes(n):
    d=json.load(open(f'/home/user/midterm/grammar/high/data/hc{n}.json'))
    out=[]
    for s in d['sections']:
        if not (s['title'].startswith('단원종합') or s['title'].startswith('실전')): continue
        for g in s['groups']:
            for it in g['items']:
                b=it.get('box')
                if not b or len(b)<150: continue
                if it['t']=='mc' and re.search(r'\(A\)\s*\[',b):
                    ch=[x.strip() for x in it['opts'][it['ans'][0]].split('–')]
                    labs=re.findall(r'\(([A-E])\)\s*\[',b)
                    if len(ch)==len(labs):
                        for lab,c in zip(labs,ch):
                            b=re.sub(r'\(%s\)\s*\[[^\]]*\]'%lab,c,b)
                out.append((b,it.get('ko',''),it['q'][:60],it.get('ans'),it.get('opts')))
    return out
def ssplit(t):
    t=re.sub(r'\s+',' ',t).strip()
    return [x.strip() for x in re.split(r'(?<=[.!?])["”]?\s+(?=[A-Z"“])',t) if x.strip()]
def kosplit(t):
    t=re.sub(r'\s+',' ',t).strip().strip('… ')
    return [x.strip() for x in re.split(r'(?<=[.!?])\s+',t) if x.strip()]
def cands(n):
    out=[];seen=set()
    for b,ko,q,_,_ in boxes(n):
        b=b.replace('…','').strip()
        es=ssplit(b);ks=kosplit(ko)
        if len(es)!=len(ks): continue
        for e,k in zip(es,ks):
            if re.search(r'[①-⑩ⓐ-ⓩ_\[\]\(\)]|\([A-E]\)',e): continue
            nw=len(e.split())
            if nw<14 or nw>40: continue
            if e in seen: continue
            seen.add(e);out.append((e,k))
    return out
