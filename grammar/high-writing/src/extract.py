import json,re,sys
HANG=re.compile('[가-힣]')
def clean(s):
    s=s.replace('_','')
    s=re.sub(r'\s+',' ',s).strip()
    return s
def okEN(s):
    return (re.match(r'^["\'A-Z0-9]',s) and re.search(r'[.?!"\']$',s) and '( )' not in s and '{}' not in s
            and not HANG.search(s) and len(s.split())>=4 and '/' not in s and '[' not in s)
def items(n):
    d=json.load(open(f'/home/user/midterm/grammar/high/data/hc{n}.json'))
    out=[]
    for si,s in enumerate(d['sections']):
        for gi,g in enumerate(s['groups']):
            inst=g.get('inst','')
            for ii,it in enumerate(g['items']):
                base=dict(sec=si,id=f'{si}.{gi}.{ii}',exp=it.get('exp',''),inst=inst)
                cands=[]
                if it.get('full'):
                    f=it['full'].split('\n=')[0]
                    if '→' in f: f=f.split('→')[-1]
                    if '\n' in f: f=f.split('\n')[0]
                    tgt=None
                    if it['t']=='mc' and it.get('inline'):
                        tgt=' / '.join(it['opts'][a] for a in it['ans'])
                    cands.append((f,it.get('ko',''),tgt))
                elif it.get('say'):
                    cands.append((it['say'],it.get('ko',''),None))
                elif it['t']=='sa' and '틀리면' not in inst and '틀린' not in inst:
                    q=it['q']; a=it['a']
                    if re.search(r'\(\d\)',q) and q.count('{}')==len(a):
                        parts=re.split(r'\(\d\)\s*',q)[1:]
                        for p,ans in zip(parts,a):
                            m=re.match(r'(.*?)\(([^)]*)\)\s*(\[\d+단어\])?\s*\n?→\s*\{\}',p.strip(),re.S)
                            if m: cands.append((ans,m.group(1).strip(),None))
                    elif q.count('{}')==len(a) and a and a!=['O']:
                        line=q
                        if '→' in q: line=q.split('→')[-1]
                        elif '\n=' in q: line=q.split('\n=')[-1]
                        line=line.strip()
                        if line.count('{}')!=len(a): continue
                        i=0
                        def rep(m):
                            nonlocal i
                            v=a[i].split('/')[0].strip(); i+=1; return v
                        line=re.sub(r'\{\}',rep,line)
                        line=re.sub(r'\s*\([^)]*,[^)]*\)\s*$','',line)  # word bank
                        tgt=' / '.join(x.split('/')[0].strip() for x in a)
                        cands.append((line,it.get('ko',''),tgt))
                for en,ko,tgt in cands:
                    en=clean(en); ko=clean(ko)
                    if ' = ' in en: en=en.split(' = ')[-1].strip()
                    if '•' in ko or '•' in en: continue
                    if re.search(r'\bX\b',en): continue
                    for sep in ('→','='):
                        if sep in ko: ko=ko.split(sep)[-1].strip()
                    if len(ko)>110 or len(en.split())>32: continue
                    if okEN(en) and HANG.search(ko or ''):
                        out.append(dict(base,en=en,ko=ko,tgt=tgt))
    seen=set();res=[]
    for o in out:
        k=o['en'].lower()
        if k in seen: continue
        seen.add(k);res.append(o)
    return d,res
if __name__=='__main__':
    tot=0
    for n in range(1,19):
        d,r=items(n);tot+=len(r);print(n,len(r))
    print(tot)
