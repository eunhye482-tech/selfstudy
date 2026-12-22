# 간결한 회차 작성 도우미. 정답 위치(번호)는 자동으로 고르게 배정하므로 해설에 번호를 쓰지 않는다.
#  객관식: choices 첫 번째가 항상 정답.
import random, re
from lib import Round, add, P
C='①②③④⑤'; ORD=['ACB','BAC','BCA','CAB','CBA']

def sp(t): return re.split(r'(?<=[.?!}\]"”])\s+(?=[A-Z\[{"“(])',t)
def wc(*t): return sum(len(x.split()) for x in t)
def trim(kw,typ,lim=200):
    if typ=='ord':
        z=[i for i,c in enumerate(kw['_z']) ] if False else None
        parts=kw['parts']; k=kw.pop('_last'); L=sp(parts[k][1])
        while len(L)>2 and wc(kw['given'],*[c for _,c in parts])>lim+10:
            L.pop(); parts[k][1]=' '.join(L)
        return
    L=sp(kw['passage']); extra=wc(kw.get('given',''))
    pat={'ch':r'<<|\{_','ab':r'<<|\{_','fix':r'\{','irr':r'\{','ins':r'\[\['}[typ]
    prot=[i for i,x in enumerate(L) if re.search(pat,x)]
    floor=(prot[-1]+(2 if typ=='ins' else 1)) if prot else 7
    while len(L)>max(floor,7) and wc(*L)+extra>lim: L.pop()
    kw['passage']=' '.join(L)

class M:
    def __init__(s, n, sid, allow=(), notes=None):
        s.R=Round(n, sid=sid, allow=allow); s.n=n; s.sid=sid; s.items={}; s.notes=notes or {}
    def S(s,o): return s.R.ps(o, []) and None
    def sents(s,o): return next(p for p in P[s.sid] if p['n']==o)['s']
    def J(s,o,seq): return ' '.join(s.sents(o)[i] if isinstance(i,int) else i for i in seq)
    def rep(s,o,r):  # r = {index: (old,new) 또는 새 문장}
        L=list(s.sents(o))
        for i,v in r.items():
            if isinstance(v,tuple): assert v[0] in L[i],(o,i,v[0]); L[i]=L[i].replace(v[0],v[1],1)
            else: L[i]=v
        return L
    def ch(s,o,choices,exp,r=None,drop=(),last=None):   # 20·22·23·24, 21(last=밑줄 문장)
        L=s.rep(o,r or {}); L=[x for i,x in enumerate(L) if i not in drop]+([last] if last else [])
        s.items[o]=('ch',dict(passage=' '.join(L),choices=choices,exp=exp))
    def blank(s,o,i,phrase,choices,exp,r=None,drop=()):   # 31~34
        L=s.rep(o,r or {}); assert phrase in L[i],(o,phrase); L[i]=L[i].replace(phrase,'<<>>',1)
        s.items[o]=('ch',dict(passage=' '.join(x for k,x in enumerate(L) if k not in drop),choices=choices,exp=exp))
    def mark(s,o,edits,exp):   # 29·30 : [(i, 원래표현) 또는 (i, 원래표현, 틀린표현)] 순서대로 5개
        L=list(s.sents(o)); wrong=None
        assert len(edits)==5 and [e[0] for e in edits]==sorted(e[0] for e in edits),(o,'order')
        done={}
        for k,e in enumerate(edits,1):
            i,old=e[0],e[1]; new=e[2] if len(e)>2 else old
            if len(e)>2: wrong=k
            st=done.get(i,0); m=re.compile(r'(?<![\w|])'+re.escape(old)+r'(?!\w)').search(L[i],st); assert m,(o,i,old)
            t='{%d|%s}'%(k,new); L[i]=L[i][:m.start()]+t+L[i][m.end():]; done[i]=m.start()+len(t)
        s.items[o]=('fix',dict(passage=' '.join(L),answer=wrong,exp=C[wrong-1]+' '+exp))
    def irr(s,o,head,four,sentence,exp,tail=None):   # 35 : head 문장 수, 이어지는 4문장 index
        s.items[o]=('irr',dict(head=head,four=four,bad=sentence,exp=exp,tail=tail))
    def order(s,o,intro,x,y,z,exp,r=None):   # 36·37 : x,y,z = 바른 순서의 문장 index 목록
        L=s.rep(o,r or {})
        s.items[o]=('ord',dict(given=' '.join(L[i] for i in intro),chunks=[' '.join(L[i] for i in c) for c in (x,y,z)],exp=exp))
    def ins(s,o,g,exp,r=None):   # 38·39 : g = 주어진 문장 index
        L=s.rep(o,r or {}); s.items[o]=('ins',dict(given=L[g],rest=[x for i,x in enumerate(L) if i!=g],g=g,exp=exp))
    def summ(s,o,summary,pairs,exp):   # 40 : pairs 첫 번째가 정답
        L=s.sents(o); s.items[o]=('ab',dict(passage=' '.join(L),summary=summary,pairs=pairs,exp=exp))
    def done(s,words,mean=None):
        order=[20,21,22,23,24,29,30,31,32,33,34,35,36,37,38,39,40]
        assert sorted(s.items)==order, set(order)-set(s.items)
        rnd=random.Random(1000+s.n)
        def feas(o):
            t,d=s.items[o]
            if t=='fix': return [d['answer']]
            if t=='ins':
                return [a for a in range(1,6) if 1<=d['g']-a+1 and d['g']-a+5<=len(d['rest'])]
            if t=='irr': return [1,2,3,4] if False else [1,2,3,4,5]
            return [1,2,3,4,5]
        for _ in range(5000):
            key={o:rnd.choice(feas(o)) for o in order}
            cnt=[list(key.values()).count(k) for k in range(1,6)]
            seq=[key[o] for o in order]
            if min(cnt)>=3 and max(cnt)<=4 and not any(seq[i]==seq[i+1]==seq[i+2] for i in range(15)): break
        else: raise SystemExit('no key')
        for o in order:
            t,d=s.items[o]; a=key[o]; kw={}
            if t=='ch' or t=='ab':
                src=d['choices'] if t=='ch' else d['pairs']
                rest=src[1:]; rnd.shuffle(rest); ch=rest[:a-1]+[src[0]]+rest[a-1:]
                if t=='ch': kw=dict(passage=d['passage'],choices=ch,answer=a,exp=d['exp'])
                else: kw=dict(passage=d['passage'],summary=d['summary'],ab=ch,answer=a,exp=d['exp'])
            elif t=='fix': kw=d
            elif t=='irr':
                L=s.sents(o); u=[L[i] for i in d['four']]; u.insert(a-1,d['bad'])
                h=L[:d['head']]; tail=d['tail'] if d['tail'] is not None else L[d['four'][-1]+1:]
                if d['tail'] is not None: tail=[L[i] for i in d['tail']]
                kw=dict(passage=' '.join(h+['{%d|%s}'%(k,x) for k,x in enumerate(u,1)]+tail),answer=a,exp=C[a-1]+' '+d['exp'])
            elif t=='ord':
                lab=ORD[a-1]; parts=sorted([[lab[i],d['chunks'][i]] for i in range(3)])
                kw=dict(given=d['given'],parts=parts,answer=a,exp=d['exp']+' 따라서 '+'−'.join('(%s)'%c for c in lab)+'입니다.',_last='ABC'.index(lab[2]))
            elif t=='ins':
                rest=d['rest']; start=d['g']-a+1; out=[]; k=0
                for i in range(len(rest)+1):
                    if start<=i<start+5: k+=1; out.append('[[%d]]'%k)
                    if i<len(rest): out.append(rest[i])
                kw=dict(given=d['given'],passage=' '.join(out),answer=a,exp=C[a-1]+' '+d['exp'])
            trim(kw,t)
            if o in s.notes: kw['notes']=s.notes[o]
            add(s.R,o,**kw)
        s.R.finish(words,mean)
