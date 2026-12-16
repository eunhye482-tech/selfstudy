import json,glob,re
def alldict():
    D={}
    for f in glob.glob('/home/user/midterm/grammar/*/data/*.json'):
        d=json.load(open(f))
        def walk(x):
            if isinstance(x,dict):
                if 'w' in x and 'm' in x and isinstance(x['w'],str): D.setdefault(x['w'].lower(),x['m'])
                for v in x.values(): walk(v)
            elif isinstance(x,list):
                for v in x: walk(v)
        walk(d)
    return D
def forms(w):
    f={w,w+'s',w+'es',w+'ed',w+'d',w+'ing',w+'er',w+'ly'}
    if w.endswith('y'): f|={w[:-1]+'ies',w[:-1]+'ied'}
    if w.endswith('e'): f|={w[:-1]+'ing'}
    if len(w)>2 and w[-1] not in 'aeiouwy' and w[-2] in 'aeiou': f|={w+w[-1]+'ed',w+w[-1]+'ing'}
    return f
