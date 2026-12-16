import json,re
def rev(n):
    d=json.load(open(f'/home/user/midterm/grammar/high/data/hc{n}.json'))
    out=[]
    for s in d['sections']:
        if not s['title'].startswith('단원종합'): continue
        for g in s['groups']:
            for it in g['items']:
                if it['t']!='mc': continue
                q=it['q'];ko=it.get('ko','')
                parts=re.split(r'\s*[①②③④⑤]\s*',ko)[1:]
                if len(parts)!=len(it['opts']) or len(parts)<3: continue
                good_ans = bool(re.search(r'맞는|옳은|올바른|적절한 것',q)) and not re.search(r'어색|틀린|아닌|다른',q)
                bad_ans = bool(re.search(r'어색|틀린',q))
                for i,(o,k) in enumerate(zip(it['opts'],parts)):
                    ok=(i in it['ans']) if good_ans else ((i not in it['ans']) if bad_ans else False)
                    if not ok: continue
                    en=re.sub(r'\s+',' ',o.replace('_','')).strip()
                    if '=' in en or '\n' in o: continue
                    out.append((en,k.strip()))
    return out
if __name__=='__main__':
    t=0
    for n in range(1,19):
        r=rev(n);t+=len(r);print(n,len(r))
    print(t)
