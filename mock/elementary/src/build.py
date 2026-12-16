# -*- coding: utf-8 -*-
import json, re, html, sys, subprocess, os
W = '/home/user/work/'
N = int(sys.argv[1])
OUT = sys.argv[2]  # output dir
MID = os.environ.get('LEVEL') == 'mid'
PFX = 'm' if MID else ''
LV = '중급' if MID else '초급'
exam = json.load(open(W + f'data/{PFX}e{N}.json'))
vocab = json.load(open(W + f'data/{PFX}v{N}.json'))
CIRC = ['', '①', '②', '③', '④', '⑤']

# ---- web ----
t = open(W + 'web_template.html').read()
t = t.replace('__EXAM__', json.dumps(exam, ensure_ascii=False)).replace('__VOCAB__', json.dumps(vocab, ensure_ascii=False))
RANGE = '수능 18~40번 유형' if (N <= 10 and not MID) else '수능 20~24·29~40번 유형'
t = t.replace('수능 18~40번 유형', RANGE)
SLUG = 'intermediate' if MID else 'elementary'
t = t.replace('초급 모의고사 1회', f'{LV} 모의고사 {N}회').replace("KEY='elemMock1'", f"KEY='{'midMock' if MID else 'elemMock'}{N}'").replace('elementary-mock-1.pdf', f'{SLUG}-mock-{N}.pdf').replace('초급모의고사1회', f'{LV}모의고사{N}회').replace('모두 초급 독해 지문에 나온 단어이고', f'모두 {LV} 독해 지문에 나온 단어이고')
open(OUT + '/index.html', 'w').write(t)

# ---- print ----
e = html.escape
def mark(s, ul=False):
    s = e(s)
    s = re.sub(r'\{(\d)\|([^}]*)\}', lambda m: (f'<b class="cn">{CIRC[int(m[1])]}</b><u>{m[2]}</u>' if ul else f'<b class="cn">{CIRC[int(m[1])]}</b> {m[2]}'), s)
    s = re.sub(r'\{_\|([^}]*)\}', r'<u>\1</u>', s)
    s = re.sub(r'\[\[(\d)\]\]', lambda m: f'<b class="cn">( {CIRC[int(m[1])]} )</b>', s)
    s = re.sub(r'&lt;&lt;([^&]*)&gt;&gt;', lambda m: (f'<b class="cn">{m[1]}</b><span class="blank s"></span>' if m[1] else '<span class="blank"></span>'), s)
    return s.replace('\n', '<br>')

def chart(c):
    Wd, H, L, B, T, R, mx = 520, 250, 46, 36, 34, 10, 50
    gw = (Wd - L - R) / len(c['rows']); bw = 26
    s = f'<svg viewBox="0 0 {Wd} {H}" width="430" style="font-family:\'Liberation Serif\',serif">'
    s += f'<text x="{Wd/2}" y="18" text-anchor="middle" font-size="15" font-weight="700">{e(c["title"])}</text>'
    for v in range(0, mx + 1, 10):
        y = H - B - (H - B - T) * v / mx
        s += f'<line x1="{L}" x2="{Wd-R}" y1="{y}" y2="{y}" stroke="#bbb"/><text x="{L-6}" y="{y+4}" text-anchor="end" font-size="12">{v}</text>'
    s += f'<text x="8" y="{T-16}" font-size="12">(%)</text>'
    for i, r in enumerate(c['rows']):
        x0 = L + gw * i + gw / 2 - bw - 2
        for j, k in enumerate([1, 2]):
            h = (H - B - T) * r[k] / mx; x = x0 + j * (bw + 4); y = H - B - h
            s += f'<rect x="{x}" y="{y}" width="{bw}" height="{h}" fill="{"#333" if j else "#fff"}" stroke="#333" stroke-width="1.3"/><text x="{x+bw/2}" y="{y-4}" text-anchor="middle" font-size="12">{r[k]}</text>'
        s += f'<text x="{L+gw*i+gw/2}" y="{H-B+18}" text-anchor="middle" font-size="13.5">{e(r[0])}</text>'
    lx = Wd - 170
    s += f'<line x1="{L}" x2="{Wd-R}" y1="{H-B}" y2="{H-B}" stroke="#333"/><rect x="{lx}" y="{T-6}" width="12" height="12" fill="#fff" stroke="#333"/><text x="{lx+17}" y="{T+5}" font-size="12.5">{c["series"][0]}</text><rect x="{lx+70}" y="{T-6}" width="12" height="12" fill="#333"/><text x="{lx+87}" y="{T+5}" font-size="12.5">{c["series"][1]}</text></svg>'
    return s

def notice(n):
    s = f'<div class="notice"><h3>{e(n["title"])}</h3><div class="ld">{e(n["lead"])}</div><ul>'
    for k, v in n['items']:
        if isinstance(v, list):
            s += f'<li><b>{e(k)}</b><ul>' + ''.join(f'<li>{e(x)}</li>' for x in v) + '</ul></li>'
        else:
            s += f'<li><b>{e(k)}</b>: {e(v)}</li>'
    return s + '</ul></div>'

EN = {'함축 의미', '심경 변화', '글의 주제', '글의 제목', '빈칸 추론 (낱말)', '빈칸 추론 (구)', '요약문 완성'}
qs = []
for i, q in enumerate(exam, 1):
    s = f'<div class="q"><div class="qh"><b>{i}.</b> {e(q["stem"])}</div>'
    if q.get('chart'): s += f'<div class="chart">{chart(q["chart"])}</div>'
    if q.get('notice'): s += notice(q['notice'])
    if q.get('given'): s += f'<div class="box">{e(q["given"])}</div>'
    if q.get('passage'): s += f'<div class="ps">{mark(q["passage"], q["orig"] in (29, 30))}</div>'
    if q.get('parts'): s += ''.join(f'<p class="pt"><b>({a})</b> {e(b)}</p>' for a, b in q['parts'])
    if q.get('notes'): s += '<div class="nt">' + ' &nbsp; '.join(f'* {e(a)}: {e(b)}' for a, b in q['notes']) + '</div>'
    if q.get('summary'): s += f'<div class="arrow">↓</div><div class="box">{mark(q["summary"])}</div>'
    if q['choices'][0] == '①':
        s += '<div class="ch inline">' + ''.join(f'<span>{c}</span>' for c in CIRC[1:]) + '</div>'
    elif q.get('choicesAB'):
        s += '<table class="ab"><tr><th></th><th>(A)</th><th></th><th>(B)</th></tr>' + ''.join(f'<tr><td>{CIRC[k+1]}</td><td>{e(a)}</td><td>……</td><td>{e(b)}</td></tr>' for k, (a, b) in enumerate(q['choicesAB'])) + '</table>'
    else:
        cls = 'ch en' if q['type'] in EN else 'ch'
        s += f'<div class="{cls}">' + ''.join(f'<div>{CIRC[k+1]} {e(c)}</div>' for k, c in enumerate(q['choices'])) + '</div>'
    s += '</div>'
    qs.append(s)

half = (len(vocab) + 1) // 2
def vt(rows, start, blank=False):
    return f'<table class="vt{" tall" if blank else ""}"><tr><th>#</th><th>단어</th><th>뜻</th></tr>' + ''.join(
        f'<tr><td class="n">{start+k}</td><td class="w">{e(v["w"])}</td><td>{"" if blank else e(v["m"])}</td></tr>' for k, v in enumerate(rows)) + '</table>'
vocab_html = f'<div class="two">{vt(vocab[:half],1)}{vt(vocab[half:],half+1)}</div>'
test_html = f'<div class="two">{vt(vocab[:half],1,True)}{vt(vocab[half:],half+1,True)}</div>'

key = '<table class="key"><tr><th>번호</th>' + ''.join(f'<th>{i}</th>' for i in range(1, 18)) + '</tr><tr><th>정답</th>' + ''.join(f'<td>{CIRC[q["answer"]]}</td>' for q in exam) + '</tr></table>'
exps = ''.join(f'<div class="ex"><b>{i}. {e(q["type"])} — 정답 {CIRC[q["answer"]]}</b><br>{e(q["exp"])}</div>' for i, q in enumerate(exam, 1))
omr = '<table class="omr"><tr><th>번호</th><th colspan="5">답</th></tr>' + ''.join(f'<tr><td>{i}</td>' + ''.join(f'<td>{c}</td>' for c in CIRC[1:]) + '</tr>' for i in range(1, 18)) + '</table>'

P = f'''<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><style>
@page{{size:A4;margin:16mm 15mm 16mm}}
body{{font-family:'NanumMyeongjo','Nanum Myeongjo',serif;color:#111;font-size:10.5pt;line-height:1.6}}
.en,.ps,.box,.pt,.notice,.vt td.w,.ab td,.chart{{font-family:'Liberation Serif','NanumMyeongjo',serif}}
h1{{font-family:'NanumGothic',sans-serif;font-size:20pt;text-align:center;margin:0 0 1mm}}
.subt{{text-align:center;font-family:'NanumGothic',sans-serif;color:#333;margin-bottom:3mm}}
h2{{font-family:'NanumGothic',sans-serif;font-size:13pt;border-bottom:2px solid #111;padding-bottom:2px;margin:0 0 3mm}}
.guide{{border:1px solid #444;padding:2mm 4mm;margin:0 0 4mm;font-family:'NanumGothic',sans-serif;font-size:9.5pt}}
.guide li{{margin:1px 0}}
.two{{display:flex;gap:6mm}} .two>*{{flex:1}}
.vt{{border-collapse:collapse;width:100%;font-size:8.8pt}} .vt td{{white-space:nowrap}} .vt th,.vt td{{border:1px solid #999;padding:.2mm 2mm;height:4.3mm;line-height:1.15}}
.vt th{{background:#eee;font-family:'NanumGothic',sans-serif}} .vt td.n{{width:7mm;text-align:center;color:#666;font-size:8.5pt}} .vt td.w{{font-weight:700;width:27mm;font-size:10pt}}
.vt.tall td{{height:6mm}} .pb{{page-break-before:always}}
.q{{break-inside:avoid;margin:0 0 9mm}}
.qh{{font-family:'NanumMyeongjo',serif;font-weight:700;font-size:11pt;margin-bottom:2mm}}
.ps{{font-size:11.5pt;line-height:1.75;text-align:justify}}
.ps u{{text-underline-offset:2px}}
.cn{{font-family:'NanumGothic',sans-serif}}
.blank{{display:inline-block;width:42mm;border-bottom:1px solid #111;height:1em}} .blank.s{{width:24mm}}
.box{{border:1px solid #111;padding:2mm 3mm;margin:2mm 0;font-size:11.5pt;line-height:1.7}}
.arrow{{text-align:center;margin:1mm 0 -1mm}}
.pt{{font-size:11.5pt;line-height:1.7;margin:0 0 2mm;text-align:justify}}
.ch{{margin-top:2.5mm;font-size:10.8pt}} .ch div{{margin:1mm 0}} .ch.en{{font-family:'Liberation Serif','NanumMyeongjo',serif;font-size:11.5pt}}
.ch.inline{{display:flex;gap:16mm;padding-left:4mm;font-family:'NanumGothic',sans-serif}}
.ab{{margin-top:2mm;font-size:11.5pt;border-collapse:collapse}} .ab td,.ab th{{padding:.6mm 3mm;text-align:left}}
.notice{{border:1.5px solid #111;padding:3mm 5mm;font-size:11pt}} .notice h3{{text-align:center;margin:0 0 1mm;font-size:15pt}} .notice .ld{{text-align:center;font-style:italic;margin-bottom:2mm}} .notice ul{{margin:0;padding-left:5mm}}
.chart{{text-align:center;margin-bottom:2mm}}
.key{{border-collapse:collapse;width:100%;font-family:'NanumGothic',sans-serif;font-size:9.5pt;margin-bottom:5mm}} .key th,.key td{{border:1px solid #555;text-align:center;padding:1.3mm 0}} .key th{{background:#eee}}
.ex{{margin:0 0 3.2mm;font-size:9.8pt;line-height:1.55;break-inside:avoid}} .ex b{{font-family:'NanumGothic',sans-serif}}
.omr{{border-collapse:collapse;font-family:'NanumGothic',sans-serif;font-size:10pt;margin:0 auto}} .omr td,.omr th{{border:1px solid #777;width:13mm;height:8mm;text-align:center}} .omr th{{background:#eee}}
.nt{{font-size:9.5pt;text-align:right;margin-top:1mm;font-family:'Liberation Serif','NanumMyeongjo',serif}}
.ft{{font-family:'NanumGothic',sans-serif;font-size:8.5pt;color:#666;text-align:center;margin-top:4mm}}
</style></head><body>
<h1>{LV} 모의고사 {N}회</h1>
<div class="subt">영어 읽기 영역 · 17문항 ({RANGE}) · 권장 시간 30분</div>
<div class="guide"><b>이렇게 풀어요</b><ol style="margin:1mm 0 0;padding-left:5mm">
<li>1쪽: 주요 단어 {len(vocab)}개를 먼저 외워요. 모두 {LV} 독해 지문에 나온 단어예요.</li>
<li>2쪽: 뜻을 가린 단어 테스트로 확인해요. 뜻 칸에 직접 써 보세요.</li>
<li>3쪽부터: 모의고사 1~17번을 풀고, 마지막 쪽 답안표에 표시해요.</li>
<li>채점은 맨 뒤의 정답과 해설로 하거나, 사이트(모의고사 &gt; {LV})에서 답만 골라 채점할 수 있어요.</li></ol></div>
<h2>STEP 1 · 주요 단어 학습</h2>
{vocab_html}
<div class="pb"></div><h2>STEP 2 · 단어 테스트 (뜻을 써 보세요)</h2>
{test_html}
<div class="pb"></div><h2>STEP 3 · 모의고사 (1~17번)</h2>
{''.join(qs)}
<div class="pb"></div><h2>답안표</h2>
<p style="font-family:NanumGothic,sans-serif;font-size:9.5pt;text-align:center">고른 답에 동그라미를 치세요.</p>
{omr}
<div class="pb"></div><h2>정답과 해설</h2>
{key}
{exps}
</body></html>'''
open(W + f'print{PFX}{N}.html', 'w').write(P)
print('ok')
