import json,sys
import os
p=json.load(open('passages_mid.json' if os.environ.get('LEVEL')=='mid' else 'passages.json'))
for x in p[sys.argv[1]]:
    print('##',x['n'])
    for i,s in enumerate(x['s']): print(f' {i}: {s}')
