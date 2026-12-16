import json,sys,importlib
mod=importlib.import_module(sys.argv[1])
P='/home/user/midterm/grammar/high-writing/data/'
for n in mod.C:
    d=json.load(open(P+f'w{n}.json'));i=0;miss=[]
    for u in d['units']:
        new=[]
        for it in u['items']:
            if i in mod.D[n]: i+=1;continue
            if i not in mod.C[n]: miss.append(i)
            else: it['c'][0]=mod.C[n][i]
            new.append(it);i+=1
        u['items']=new
    d['units']=[u for u in d['units'] if u['items']]
    if miss: print('MISSING',n,miss);continue
    json.dump(d,open(P+f'w{n}.json','w'),ensure_ascii=False,separators=(',',':'))
    print(n,i,sum(len(u['items']) for u in d['units']))
