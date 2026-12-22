# 원문(중급 독해 데이터)의 기계적 낱말 치환 되돌리기
import re,sys
R=[(r'a at a later point','a later'),(r'At a later point','Later'),(r'at a later point','later'),(r'\bapproximately\b','about'),
(r'\bas a outcome\b','as a result'),(r'\ba outcome\b','an outcome'),(r'\bportion(s?)\b',r'part\1'),(r'\ba especially\b','a very'),(r'\bespecially (small|large)\b',r'very \1'),
(r'\bappear beyond\b','look beyond'),(r'\binitial (had|gave)\b',r'first \1'),(r'\ban previous\b','an earlier'),(r'\babout every other\b','about each other'),(r'\bemploy\b','use')]
for f in sys.argv[1:]:
    s=open(f).read(); o=s
    for a,b in R: s=re.sub(a,b,s)
    if s!=o: open(f,'w').write(s); print('fixed',f)
