import json,sys,os
p=json.load(open('passages_mid.json' if os.environ.get('LEVEL')=='mid' else 'passages.json'))
for sid in sys.argv[1:]: print(sid, ' '.join(f"{x['n']}:{len(x['s'])-1}" for x in p[sid]))
