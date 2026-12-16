import glob,importlib.util,sys
sys.path.insert(0,'/home/user/m3')
import msel
CODES={};SEQ={};KO={}
for f in sorted(glob.glob('/home/user/m3/c/c*.py')):
    ns={};exec(open(f).read(),ns)
    for n,v in ns['CODES'].items(): CODES.setdefault(n,{}).update(v)
    for n,v in ns['SEQ'].items(): SEQ.setdefault(n,{}).update(v)
    for n,v in ns.get('KO',{}).items(): KO.setdefault(n,{}).update(v)
def build(n):
    d,o=msel.pick(n); res={}
    for si,L in o.items():
        s=SEQ[n].get(si)
        assert s is not None,(n,si)
        assert len(s)==len(L),(n,si,len(s),len(L))
        items=[]
        for j,(x,ch) in enumerate(zip(L,s)):
            if ch=='x': continue
            assert ch in CODES[n],(n,si,j,ch)
            ko=KO.get(n,{}).get((si,j),x['ko'])
            items.append(dict(en=x['en'],ko=ko,g=CODES[n][ch]))
        res[si]=items
    return d,res
if __name__=='__main__':
    T=0
    for n in range(1,19):
        d,r=build(n); c=sum(len(v) for v in r.values()); T+=c; print(n,c,{k:len(v) for k,v in r.items()})
    print(T)
