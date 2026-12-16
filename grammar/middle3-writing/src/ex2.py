import json,re
HANG=re.compile('[가-힣]')
def clean(s):
    s=s.replace('_','');s=re.sub(r'\s+',' ',s).strip();return s
def okEN(s):
    return (re.match(r'^["\'A-Z0-9]',s) and re.search(r'[.?!"\']$',s) and '( )' not in s and '{}' not in s
            and not HANG.search(s) and len(s.split())>=4 and '/' not in s and '[' not in s and not re.search(r'\b[AB]:|—|–| - |\(|\)|→',s))
def okKO(k):
    return k and HANG.search(k) and '/' not in k and '–' not in k and not re.search(r'[AB]:',k) and len(k)<120
def items(n):
    d=json.load(open(f'/home/user/midterm/grammar/middle3/data/g3c{n}.json'))
    out=[]
    for si,s in enumerate(d['sections']):
        for gi,g in enumerate(s['groups']):
            inst=g.get('inst','')
            for ii,it in enumerate(g['items']):
                base=dict(sec=si,id=f'{si}.{gi}.{ii}',exp=it.get('exp',''),inst=inst)
                C=[];ko=it.get('ko','') or ''
                q=it.get('q','');a=it.get('a') or []
                if it.get('full'):
                    f=it['full'].split('\n=')[0]
                    if '→' in f: f=f.split('→')[-1]
                    f=f.split('\n')[0]; C.append((f,ko,None))
                elif it.get('say'): C.append((it['say'],ko,None))
                elif it['t']=='sa' and it.get('fw'):
                    if '_' in q and len(a)==1:
                        fixed=q if a[0]=='O' else re.sub(r'_[^_]+_',a[0].split('/')[0].strip(),q,count=1)
                        C.append((fixed,ko,None))
                elif it['t']=='sa' and '{}' not in q and len(a)==1 and okEN(clean(a[0].split(' / ')[0])):
                    C.append((a[0].split(' / ')[0],ko,None))
                elif it['t']=='sa' and q.count('{}')==len(a) and a and a!=['O']:
                    lines=[l for l in q.split('\n') if '{}' in l]
                    if len(lines)==1 and lines[0].count('{}')==len(a):
                        line=lines[0]
                        if '→' in line: line=line.split('→')[-1]
                        i=[0]
                        def rep(m):
                            v=a[i[0]].split('/')[0].strip(); i[0]+=1; return v
                        line=re.sub(r'\{\}',rep,line.strip())
                        line=re.sub(r'\s*\([^)]*\)\s*$','',line)
                        line=re.sub(r'\s*\([^)]*\)\s*(?=[.?!]$)','',line)
                        C.append((line,ko,None))
                elif it['t']=='mc' and it.get('inline') and '( )' in q and len(it.get('ans',[]))==1:
                    o=it['opts'][it['ans'][0]]
                    if '–' not in o and '/' not in o:
                        C.append((q.replace('( )',o).replace('  ',' '),ko,None))
                elif it['t']=='mc' and not it.get('inline'):
                    qq=q; good=[]
                    if re.search(r'어색한|틀린|바르지 않은|옳지 않은',qq): good=[i for i in range(len(it['opts'])) if i not in it['ans']]
                    elif re.search(r'바른|맞는|옳은|자연스러운',qq): good=list(it['ans'])
                    for gi2 in good:
                        o=it['opts'][gi2]; w=(it.get('why') or ['']*9)[gi2] or ''
                        m=re.match(r'맞다\.\s*(.+)',w)
                        if m and not re.search(r'[a-z]{2,}',m.group(1)) and re.search(r'[다요까]\.?$|[.?!]$',m.group(1).split(' (')[0]): C.append((o,m.group(1).split(' (')[0],None))
                for en,k,_ in C:
                    en=clean(en);k=clean(k)
                    for sep in ('→','='):
                        if sep in k: k=k.split(sep)[-1].strip()
                    if okEN(en) and okKO(k) and len(en.split())<=32:
                        out.append(dict(base,en=en,ko=k))
    seen=set();res=[]
    for o in out:
        kk=o['en'].lower()
        if kk in seen: continue
        seen.add(kk);res.append(o)
    return d,res
if __name__=='__main__':
    tot=0
    for n in range(1,19):
        d,r=items(n);tot+=len(r);print(n,d['title'],len(r))
    print(tot)
