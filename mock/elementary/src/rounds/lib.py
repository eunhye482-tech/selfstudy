# -*- coding: utf-8 -*-
# 회차 파일 공통 도구: 문항 등록, 초급 어휘 검사, 단어 학습 목록 생성, 사용 지문 기록
import json, re, os, sys
from collections import Counter
W = '/home/user/work/'
MID = os.environ.get('LEVEL') == 'mid'           # 중급 모의고사: 중급 독해 지문·어휘 사용
PFX = 'm' if MID else ''
V = json.load(open(W + ('vocab_mid_counts.json' if MID else 'vocab_counts.json')))  # 쓸 수 있는 단어 형태
VOC = json.load(open(W + ('voc_mid.json' if __import__('os').environ.get('LEVEL') == 'mid' else 'voc.json')))
P = json.load(open(W + ('passages_mid.json' if MID else 'passages.json')))
GM = {"notice": "알아차리다", "silence": "침묵", "nest": "둥지", "gate": "(학교) 정문, 문", "suffer": "고통받다, 어려움을 겪다", "encourage": "격려하다, 북돋우다", "raise": "기르다; 올리다", "design": "디자인, 설계", "fresh": "신선한, 새로운", "cotton": "목화, 면", "plant": "식물; 심다"}
EN_TYPES = ('함축 의미', '글의 주제', '글의 제목', '심경 변화', '빈칸 추론 (낱말)', '빈칸 추론 (구)', '요약문 완성')

def src(sid, n):
    for p in P[sid]:
        if p['n'] == n: return ' '.join(p['s'])
    raise KeyError((sid, n))

def texts(x):
    out = [x.get('passage', ''), x.get('given', ''), x.get('summary', '')]
    if x['type'] in EN_TYPES: out += x['choices']
    for p in x.get('parts', []): out.append(p[1])
    if 'chart' in x:
        c = x['chart']; out += [c['title']] + [r[0] for r in c['rows']] + c['series']
    if 'notice' in x:
        n = x['notice']; out += [n['title'], n['lead']]
        for k, val in n['items']: out += [k] + (val if isinstance(val, list) else [val])
    return re.sub(r'\{[\d_]\||\}|\[\[\d\]\]|<<[^>]*>>', '', ' '.join(out))

def toks(t): return re.findall(r"[A-Za-z]+(?:'[a-z]+)?", t)

class Round:
    def __init__(self, n, allow=(), sid=None):
        self.n = n; self.sid = sid; self.Q = []; self.allow = {a.lower() for a in allow}; self.sources = []
    def q(self, **k):
        if 'source' in k: self.sources.append(k['source'])
        self.Q.append(k)
    # 원문 문장으로 지문 만들기: int=문장, str=새 문장, ('u',x)=번호 밑줄 문장, 'M'=삽입 위치,
    # ('r',i,old,new)=문장 i 일부 바꾸기
    def sent(self, n, i):
        for p in P[self.sid]:
            if p['n'] == n: return p['s'][i]
        raise KeyError(n)
    def ps(self, n, seq):
        out = []; u = m = 0
        def one(x):
            if isinstance(x, int): return self.sent(n, x)
            if isinstance(x, tuple) and x[0] == 'r':
                t = self.sent(n, x[1])
                for a, b in zip(x[2::2], x[3::2]):
                    assert a in t, (n, x[1], a); t = t.replace(a, b, 1)
                return t
            return x
        for x in seq:
            if x == 'M':
                m += 1; out.append('[[%d]]' % m)
            elif isinstance(x, tuple) and x[0] == 'u':
                u += 1; out.append('{%d|%s}' % (u, one(x[1])))
            else: out.append(one(x))
        return ' '.join(out)
    def check(self):
        bad = {}
        for i, x in enumerate(self.Q, 1):
            for t in toks(texts(x)):
                star = {w.lower() for w, _ in x.get('notes', [])}
                if t.lower() not in V and t.lower() not in self.allow and t.lower() not in star: bad.setdefault(i, set()).add(t)
        return bad
    def finish(self, words, mean=None):
        mean = mean or {}
        assert len(self.Q) == 17, len(self.Q)
        bad = self.check()
        ans = Counter(x['answer'] for x in self.Q)
        print('answers', sorted(ans.items()))
        for i,x in enumerate(self.Q,1):
            assert len({str(c) for c in (x.get('choicesAB') or x['choices'])})==5, ('dup choice',i)
        for i,x in enumerate(self.Q,1):
            if x['type']=='글의 순서':
                seq=[]
                for c in re.findall(r'\(([ABC])\)',x['exp']):
                    if c not in seq: seq.append(c)
                want=re.findall(r'[ABC]',ORDER[x['answer']-1])
                if seq!=want: print('ORDER-MISMATCH',i,seq,want)
        for i,x in enumerate(self.Q,1):
            n=re.findall(r'\{(\d)\|',x.get('passage',''))
            m=re.findall(r'\[\[(\d)\]\]',x.get('passage',''))
            assert n in ([],list('12345')), (i,n)
            assert m in ([],list('12345')), (i,m)
        lg=[i for i,x in enumerate(self.Q,1) if len(x['choices'][0])>2 and not x.get('choicesAB') and x['type'] not in ('글의 순서',) and len(x['choices'][x['answer']-1])>1.25*max(len(c) for j,c in enumerate(x['choices']) if j!=x['answer']-1)]
        if lg: print('LONG-ANSWER', lg)
        if bad: print('NOT IN VOCAB:', bad); sys.exit(1)
        # 사용 지문 기록 (중복 금지)
        led_p = W + PFX + 'used.json'
        led = json.load(open(led_p)) if os.path.exists(led_p) else {}
        mine = [f'{s}#{n}' for s, n in self.sources]
        for r, lst in led.items():
            if int(r) != self.n:
                dup = set(lst) & set(mine)
                assert not dup, f'{r}회와 지문 중복: {dup}'
        assert len(set(mine)) == len(mine), 'same passage twice'
        led[str(self.n)] = mine; json.dump(led, open(led_p, 'w'), indent=0)
        # 단어 학습
        alltext = ' '.join(texts(x) for x in self.Q).lower()
        used_src = set(self.sources)
        sents = [(s, k) for sid, v in P.items() for p in v if (sid, p['n']) not in used_src for s, k in zip(p['s'], p['k'])]
        out = []; miss = []
        for w in words:
            if w.lower()[:4] not in alltext: miss.append('시험에없음:' + w)
            m = mean.get(w) or GM.get(w) or ', '.join(x for x in VOC.get(w, [])[:2])
            if not m: miss.append('뜻없음:' + w); continue
            pat = re.compile(r"\b" + re.escape(w) + (r"(s|es|ed|d|ing)?\b" if ' ' not in w else r"\b"), re.I)
            c = [x for x in sents if pat.search(x[0]) and 5 <= len(x[0].split()) <= 14 and 'passage' not in x[0].lower()]
            c.sort(key=lambda x: len(x[0]))
            e = c[0] if c else ('', '')
            out.append(dict(w=w, m=m, ex=e[0], exk=e[1]))
        if miss and len(out) < 55: print(miss); sys.exit(1)
        if miss: print('skipped words:', len(miss))
        if len(out) > 64:  # 한 쪽(2단 32줄)에 맞추기: 가장 흔한(쉬운) 단어부터 뺀다
            keep = set(sorted(range(len(out)), key=lambda i: V.get(out[i]['w'].lower(), 0))[:64])
            out = [x for i, x in enumerate(out) if i in keep]
        json.dump(self.Q, open(W + f'data/{PFX}e{self.n}.json', 'w'), ensure_ascii=False, indent=1)
        json.dump(out, open(W + f'data/{PFX}v{self.n}.json', 'w'), ensure_ascii=False)
        print(f'{self.n}회 OK: 17문항, 단어 {len(out)}개')

# 11회부터: 수능 20~24·29~40번 유형만, 원본 세트의 같은 번호 지문을 같은 유형으로 각색
T2 = {20: ("필자의 주장", "다음 글에서 필자가 주장하는 바로 가장 적절한 것은?"),
      21: ("함축 의미", "밑줄 친 부분이 다음 글에서 의미하는 바로 가장 적절한 것은?"),
      22: ("글의 요지", "다음 글의 요지로 가장 적절한 것은?"),
      23: ("글의 주제", "다음 글의 주제로 가장 적절한 것은?"),
      24: ("글의 제목", "다음 글의 제목으로 가장 적절한 것은?"),
      29: ("어법", "다음 글의 밑줄 친 부분 중, 어법상 틀린 것은?"),
      30: ("어휘", "다음 글의 밑줄 친 부분 중, 문맥상 낱말의 쓰임이 적절하지 않은 것은?"),
      31: ("빈칸 추론 (낱말)", "다음 빈칸에 들어갈 말로 가장 적절한 것을 고르시오."),
      32: ("빈칸 추론 (구)", "다음 빈칸에 들어갈 말로 가장 적절한 것을 고르시오."),
      33: ("빈칸 추론 (구)", "다음 빈칸에 들어갈 말로 가장 적절한 것을 고르시오."),
      34: ("빈칸 추론 (구)", "다음 빈칸에 들어갈 말로 가장 적절한 것을 고르시오."),
      35: ("무관한 문장", "다음 글에서 전체 흐름과 관계 없는 문장은?"),
      36: ("글의 순서", "주어진 글 다음에 이어질 글의 순서로 가장 적절한 것을 고르시오."),
      37: ("글의 순서", "주어진 글 다음에 이어질 글의 순서로 가장 적절한 것을 고르시오."),
      38: ("문장 삽입", "글의 흐름으로 보아, 주어진 문장이 들어가기에 가장 적절한 곳을 고르시오."),
      39: ("문장 삽입", "글의 흐름으로 보아, 주어진 문장이 들어가기에 가장 적절한 곳을 고르시오."),
      40: ("요약문 완성", "다음 글의 내용을 한 문장으로 요약하고자 한다. 빈칸 (A), (B)에 들어갈 말로 가장 적절한 것은?")}
NUM = ["①", "②", "③", "④", "⑤"]
ORDER = ["(A) − (C) − (B)", "(B) − (A) − (C)", "(B) − (C) − (A)", "(C) − (A) − (B)", "(C) − (B) − (A)"]

def add(R, o, **k):
    ty, stem = T2[o]
    k.setdefault('type', ty); k.setdefault('stem', stem)
    if o == 21: k['stem'] = '밑줄 친 부분이 다음 글에서 의미하는 바로 가장 적절한 것은?'
    if o in (29, 30, 35, 38, 39): k.setdefault('choices', NUM)
    if o in (36, 37): k.setdefault('choices', ORDER); k.setdefault('passage', '')
    if 'ab' in k:
        ab = k.pop('ab'); k['choicesAB'] = ab; k['choices'] = [a + ' … ' + b for a, b in ab]
    R.q(orig=o, source=(R.sid, o), **k)
