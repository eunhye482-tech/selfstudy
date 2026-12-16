import re,vocab
from wordfreq import zipf_frequency as zf
from lemminflect import getAllLemmas
D=vocab.alldict()
TH=5.0
NAMES=set('alice busan california canada cho doenjangjjigae emily galileo god jack james jane jeff jeju-do jude judy ken kyle lee louis mary mike nina robin romeo sang-jun ted thomas tom van vincent'.split())
def lemma(t):
    t=t.lower()
    if t in D: return t
    L=getAllLemmas(t)
    cands=[]
    for pos in ('VERB','NOUN','ADJ','ADV'):
        for l in L.get(pos,()): cands.append(l.lower())
    for c in cands:
        if c in D: return c
    return cands[0] if cands else t
def proper(en):
    P=set()
    for m in re.finditer(r"(?<![.?!]\s)(?<!^)\b([A-Z][a-z]+)",en):
        P.add(m.group(1).lower())
    return P
def sentwords(en):
    P=proper(en); out=[]
    for t in re.findall(r"[A-Za-z]+(?:[-'][A-Za-z]+)*",en):
        tl=t.lower()
        if "'" in tl or tl in P or tl in NAMES or len(tl)<3: continue
        l=lemma(tl)
        if zf(l,'en')>=TH: continue
        if l not in out: out.append(l)
    return out
