import ex2,mbox2,json,re,math
TARGET=70
def pick(n):
    d,r=ex2.items(n)
    S=d['sections']; ex=len(S)-1
    bysec={}
    for o in r: bysec.setdefault(o['sec'],[]).append(o)
    pss=[i for i in range(ex) if bysec.get(i)]
    tot=sum(len(bysec[i]) for i in pss)
    out={}
    for i in pss:
        L=bysec[i]
        k=min(len(L),max(5,round(TARGET*len(L)/tot)),30)
        # prefer >=6 words, then longer; keep original order
        sc=sorted(range(len(L)),key=lambda j:(-(len(L[j]['en'].split())>=6),-len(L[j]['en'].split())))
        keep=sorted(sc[:k]); out[i]=[L[j] for j in keep]
    E=list(bysec.get(ex,[]))
    have={o['en'].lower() for v in out.values() for o in v}|{o['en'].lower() for o in E}
    longc=[(e,k) for e,k in mbox2.cands(n) if e.lower() not in have]
    E=[o for o in E if o['en'].lower() not in {x['en'].lower() for v in out.values() for x in v}]
    for e,k in longc: E.append(dict(sec=ex,en=e,ko=k,exp='',long=1))
    out[ex]=E[:30]
    return d,out
if __name__=='__main__':
    T=0
    for n in range(1,19):
        d,o=pick(n); c=sum(len(v) for v in o.values()); T+=c
        print(n,d['title'],c,{k:len(v) for k,v in o.items()})
    print(T)
