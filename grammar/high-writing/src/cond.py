import re
GOOD=re.compile(r'[+「~]|[A-Za-z]{2,}')
def secLabel(t):
    t=re.sub(r'^Unit [\d-]+\s*','',t)
    return t
def gram(exp,tgt,seclabel):
    e=exp.replace('p.p.','PPX').replace('e.g.','EGX')
    e=re.sub(r'^\(\d\)\s*','',e)
    segs=[x.strip() for x in re.split(r'(?<=[.])\s+|\s(?=\(\d\))',e) if x.strip()]
    for s in segs[:2]:
        s=s.rstrip('.').strip()
        cand=[]
        if '→' in s:
            l,r=s.split('→',1); l=l.strip(); r=r.strip().rstrip('.')
            cand=[r,l]
        else: cand=[s]
        for c in cand:
            c=c.replace('PPX','p.p.').replace('EGX','e.g.').strip(' :')
            if c in ('맞다','틀리다','맞음') or c.startswith('맞다') : continue
            if tgt and c.lower()==tgt.lower() and '+' not in c:
                # bare answer word; still ok as "사용할 표현"
                pass
            if len(c)<3 or len(c)>55: continue
            if not GOOD.search(c): continue
            if re.search(r'(이므로|때문에|하므로|이니까)$',c): continue
            return c
    return seclabel
def wcount(en):
    s=re.sub(r'^-\s*|\s-\s',' ',en)
    return len([t for t in s.split() if re.search(r'[A-Za-z0-9]',t)])
