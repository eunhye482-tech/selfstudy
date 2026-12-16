import json,re,sys
v=json.load(open('vocab_counts.json'))
Q=json.load(open('exam1.json'))
def texts(x):
  out=[x.get('passage',''),x.get('given',''),x.get('summary','')]
  if x['type'] in('글의 주제','글의 제목','심경 변화','빈칸 추론 (낱말)','빈칸 추론 (구)','요약문 완성'): out+=x['choices']
  for p in x.get('parts',[]): out.append(p[1])
  if 'chart' in x: c=x['chart'];out+= [c['title']]+[r[0] for r in c['rows']]
  if 'notice' in x:
    n=x['notice'];out+=[n['title'],n['lead']]
    for k,val in n['items']: out+=[k]+(val if isinstance(val,list) else [val])
  return ' '.join(out)
ALLOW={'green','hill'}  # 학교 이름 등 꼭 필요한 고유명사만
def ok(w):
  return w in v or w in ALLOW
def ok_loose(w):
  if w in v: return True
  for suf,rep in [('s',''),('es',''),('ies','y'),('ed',''),('ed','e'),('d',''),('ing',''),('ing','e'),("'s",''),('er',''),('est',''),('ly','')]:
    if w.endswith(suf) and w[:-len(suf)]+rep in v: return True
  return False
bad={};words={}
for i,x in enumerate(Q,1):
  t=re.sub(r'\{\d\||\}|\[\[\d\]\]|<<[^>]*>>','',texts(x))
  for tok in re.findall(r"[A-Za-z]+(?:'[a-z]+)?",t):
    words.setdefault(tok.lower(),set()).add(i)
    if not ok(tok.lower()): bad.setdefault(i,set()).add(tok)
print(bad)
json.dump({k:sorted(s) for k,s in words.items()},open('exam_words.json','w'))
