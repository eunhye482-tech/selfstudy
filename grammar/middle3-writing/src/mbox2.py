import json,re
from mbox import ssplit,kosplit
MK='①②③④⑤ⓐⓑⓒⓓⓔ'
def boxes(n):
    d=json.load(open(f'/home/user/midterm/grammar/middle3/data/g3c{n}.json'))
    out=[]
    for s in d['sections']:
        if not s['title'].startswith('중간'): continue
        for g in s['groups']:
            for it in g['items']:
                b=it.get('box');ko=it.get('ko','') or ''
                if not b or len(b)<120 or not ko: continue
                if re.search(r'^[A-Z][a-z]*:',b,re.M): continue  # dialog
                ok={}
                if it['t']=='mc':
                    q=it['q'];why=it.get('why') or []
                    neg=bool(re.search(r'어색|틀린|바르지 않|옳지 않',q))
                    for i,o in enumerate(it['opts']):
                        m=re.match(r'\s*([①-⑤ⓐ-ⓔ])',o)
                        if not m: continue
                        w=why[i] if i<len(why) else ''
                        if neg: ok[m.group(1)]= i not in it['ans']
                        else: ok[m.group(1)]= i in it['ans'] or w.startswith('맞다')
                def rep(m):
                    k=m.group(1)
                    return m.group(2) if ok.get(k) else '§BAD§'
                b2=re.sub(r'([①-⑤ⓐ-ⓔ])\s*_([^_]+)_',rep,b)
                LAB=r'(\([a-j]\)|[ⓐ-ⓙ]|•)'
                if re.search(r'(^|\n)\s*'+LAB,b2):
                    if it['t']!='mc': continue
                    a0=it['ans'][0] if it['ans'] else 0
                    txt=it['opts'][a0]+' '+((it.get('why') or [''])[a0] if a0<len(it.get('why') or []) else '').split('나머지')[0]
                    labs=set(re.findall(r'\([a-j]\)|[ⓐ-ⓙ]',txt))
                    neg=bool(re.search(r'어색|틀린|바르지 않|옳지 않',it['q']))
                    lines=[l.strip() for l in b2.split('\n') if l.strip()]
                    kos=[k.strip() for k in re.split(r'\s*(?=\([a-j]\)\s|[ⓐ-ⓙ]\s)',ko) if k.strip()]
                    if len(kos)!=len(lines) or not labs: continue
                    for l,k in zip(lines,kos):
                        m=re.match(r'(\([a-j]\)|[ⓐ-ⓙ])\s*(.*)',l); mk=re.match(r'(\([a-j]\)|[ⓐ-ⓙ])\s*(.*)',k)
                        if not m or not mk: continue
                        good=(m.group(1) not in labs) if neg else (m.group(1) in labs)
                        if good and '(' not in m.group(2): out.append((m.group(2),mk.group(2)))
                    continue
                out.append((b2,ko))
    return out
def cands(n,lo=8,hi=40):
    out=[];seen=set()
    for b,ko in boxes(n):
        es=ssplit(b.replace('\n',' '));ks=kosplit(ko)
        if len(es)!=len(ks): continue
        for e,k in zip(es,ks):
            if '§BAD§' in e or re.search(r'[①-⑩ⓐ-ⓩ㉠-㉯_\[\]\(\)가-힣]|\([A-E]\)',e): continue
            nw=len(e.split())
            if nw<lo or nw>hi or e in seen: continue
            seen.add(e);out.append((e,k))
    return out
if __name__=='__main__':
    import ex2
    for n in range(1,19):
        d,r=ex2.items(n); have={o['en'].lower() for o in r}
        c=[x for x in cands(n) if x[0].lower() not in have]
        print('=== CH',n,d['title'],len(c))
        for i,(e,k) in enumerate(c): print(i,'|',e,'|',k)
