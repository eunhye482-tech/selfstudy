// 미니모의고사 한 회를 만듭니다.
//   MINI_KEY=<mini_mock.teacher_key> node scripts/build-mini.mjs <회차> <문항.json> [교사용 PDF 저장 폴더]
//
// 문항.json 에는 정답과 해설이 들어 있으니 저장소에 올리지 마세요. (저장소가 공개예요.)
// 만들어지는 파일: mini/<회차>/exam.json, test.pdf (학생용) / teacher.enc, teacher-pdf.enc (잠근 교사용)
// PDF 글꼴은 npm 의 pretendard 패키지를 씁니다. 위치는 PRETENDARD 로 알려 주세요.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { webcrypto } from 'node:crypto';

const { chromium } = createRequire(import.meta.url)('playwright');
const [round, source, pdfDir] = process.argv.slice(2);
const key = Buffer.from(process.env.MINI_KEY || '', 'base64');
if (!round || !source || key.length !== 32) throw new Error('회차, 문항.json, MINI_KEY(32바이트 base64)가 필요해요.');
const fontDir = process.env.PRETENDARD || 'node_modules/pretendard/dist/web/static/woff2';
const out = path.join(import.meta.dirname, '..', 'mini', round);
const exam = JSON.parse(fs.readFileSync(source, 'utf8'));
const NO = ['', '①', '②', '③', '④', '⑤'];
const name = `고2 영어 미니 모의고사 ${round}회`;
const total = exam.reduce((sum, q) => sum + q.pt, 0);
// 구성은 문항 유형에서 읽습니다. 1~23회는 주제 2 · 제목 2 · 빈칸 추론 4, 24회부터는 주제 3 · 제목 2 · 빈칸 추론 3이에요.
const kinds = ['주제', '제목', '빈칸 추론'].map(k => `${k} ${exam.filter(q => q.type.startsWith(k)).length}`).join(' · ');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const fonts = [['Regular', 400], ['Bold', 700]].map(([file, weight]) =>
  `@font-face{font-family:P;font-weight:${weight};src:url(data:font/woff2;base64,${fs.readFileSync(path.join(fontDir, `Pretendard-${file}.woff2`)).toString('base64')})}`).join('');
const base = `${fonts}*{box-sizing:border-box}body{margin:0;font:10pt/1.5 P;color:#111;word-break:keep-all}.en{font-family:"Liberation Serif",serif}
header{display:flex;align-items:flex-end;justify-content:space-between;border-bottom:2px solid #111;padding-bottom:6px;margin-bottom:12px}
h1{font-size:18pt;margin:0;line-height:1.2}.sub{font-size:9.5pt;color:#444}.name span{display:inline-block;border-bottom:1px solid #111;width:90px;margin-left:6px}
.pg{break-after:page}.pg:last-child{break-after:auto}`;

// ---------------------------------------------------------------- 학생용: 단어·숙어 1쪽 + 시험 2쪽
const list = items => `<table>${items.map(([w, ko]) => `<tr><td class="en">${esc(w)}</td><td>${esc(ko)}</td></tr>`).join('')}</table>`;
const vocabPage = `<section class="pg"><header><div><h1>${name}</h1><div class="sub">시험 전에 먼저 외우는 1~8번 지문 단어와 숙어</div></div><div class="name sub">이름<span></span></div></header>
<div class="vs">${exam.map(q => `<div class="v"><b class="vn">${q.n}번 지문</b><h3>단어</h3>${list(q.words)}<h3>숙어·표현</h3>${list(q.idioms)}</div>`).join('')}</div></section>`;
const question = q => `<div class="q"><div class="st">${q.n}. ${q.stem}${q.pt === 3 ? ' <span class="pt">[3점]</span>' : ''}</div><div class="p en">${esc(q.p).replace('____', '<span class="bl"></span>')}</div>`
  + (q.notes.length ? `<div class="nt">${q.notes.map((n, i) => '*'.repeat(i + 1) + ' ' + n[0] + ': ' + n[1]).join(' &nbsp; ')}</div>` : '')
  + `<div class="o en${q.o.every(o => !o.includes(' ')) ? ' sh' : ''}">${q.o.map((o, i) => `<div><i>${NO[i + 1]}</i>${esc(o)}</div>`).join('')}</div></div>`;
const examPages = [0, 4].map(start => `<section class="pg">${start
  ? `<header><b>${name}</b><span class="sub">${[...new Set(exam.slice(start).map(q => q.type.split('(')[0]))].join(' · ')}</span></header>`
  : `<header><div><h1>${name}</h1><div class="sub">${kinds} &nbsp;|&nbsp; 8문항 ${total}점 (3점 표시가 없는 문항은 2점)</div></div><div class="name sub">이름<span></span></div></header>`}
<div class="cols">${[start, start + 2].map(i => `<div class="c">${exam.slice(i, i + 2).map(question).join('')}</div>`).join('')}</div></section>`).join('');
const studentCss = `.vs{display:grid;grid-template-columns:repeat(4,1fr);gap:4mm 4mm}.v{border-top:1.5px solid #111;padding-top:3px;min-width:0}.vn{font-size:10pt}
.v h3{font-size:7.6pt;color:#555;margin:1mm 0 0;font-weight:700}.v table{border-collapse:collapse;width:100%;font-size:7.7pt;line-height:1.2;letter-spacing:-.02em}.v td{padding:.17mm 0;vertical-align:baseline;border-bottom:.5px solid #ddd}.v td.en{font-size:8.5pt;letter-spacing:0;padding-right:1.3mm;width:1%;white-space:nowrap}
.cols{display:grid;grid-template-columns:1fr 1fr;column-gap:8mm}.c{min-width:0;position:relative}.c+.c:before{content:'';position:absolute;left:-4mm;top:0;height:100%;border-left:1px solid #bbb}
.q{break-inside:avoid;margin-bottom:5mm}.st{font-weight:700;margin-bottom:5px}.p{font-size:9.8pt;line-height:1.34;text-align:justify;text-indent:1em}.nt{text-align:right;font-size:8.8pt;margin:3px 0}
.o{margin-top:4px;font-size:9.8pt;line-height:1.34}.o div{padding-left:1.5em;text-indent:-1.5em}.o i{font:10pt P;margin-right:.45em}.sh{display:flex;flex-wrap:wrap}.sh div{width:33%}
.bl{display:inline-block;width:96px;border-bottom:1px solid #111;height:.95em}.pt{font-weight:400}`;

// ---------------------------------------------------------------- 교사용: 문항마다 1쪽
const line = s => esc(s).replace(/\[/g, '<mark>').replace(/\]/g, '</mark>').replace(/ \/ /g, ' <i>/</i> ');
let sentence;
const rows = q => {
  sentence = 0;
  let begins = true;
  return q.lines.map(([en, ko]) => {
    const number = begins ? ++sentence : '';
    begins = /[.?!]”?\]?$/.test(en);
    return `<div class="r"><b>${number}</b><div class="e en">${line(en)}</div><div class="k">${line(ko)}</div></div>`;
  }).join('');
};
const answerTable = `<table class="at"><tr><th>번호</th>${exam.map(q => `<th>${q.n}</th>`).join('')}</tr><tr><th>정답</th>${exam.map(q => `<td>${NO[q.ans]}</td>`).join('')}</tr></table>`;
const teacherPages = exam.map((q, i) => `<section class="pg"><header>${i ? `<b>${name}</b><span class="sub">교사용 정답과 해설</span>` : `<div><h1>${name}</h1><div class="sub">교사용 정답과 해설</div></div>${answerTable}`}</header>
<h2>${q.n}. ${q.type} · 정답 ${NO[q.ans]} <span class="en">${esc(q.o[q.ans - 1])}</span></h2><p class="g"><b>요지</b> ${q.gist}</p>
<h3>직독직해</h3>${rows(q)}
<h3>정답 근거</h3><p>${q.why}</p>${q.pos ? `<p class="sub">빈칸 자리: ${q.pos} · 단서 방식: ${q.how}</p>` : ''}
<h3>오답 풀이</h3><ul>${Object.entries(q.wrong).map(([n, t]) => `<li><b>${NO[n]}</b> <span class="en">${esc(q.o[n - 1])}</span><br>${t}</li>`).join('')}</ul>
<h3>자연스러운 해석</h3><p class="t">${q.ko}</p></section>`).join('');
const teacherCss = `.at{border-collapse:collapse}.at td,.at th{border:1px solid #999;padding:2px 9px;text-align:center}.at th{background:#eee}
h2{font-size:12.5pt;margin:0 0 3px}h3{font-size:9.5pt;margin:7px 0 3px;padding:1px 7px;background:#eef0f3;border-left:3px solid #3d4a5c}p{margin:2px 0;font-size:9.3pt;line-height:1.5}.g{font-size:10pt}
.r{display:grid;grid-template-columns:6mm 1fr;break-inside:avoid;margin-bottom:.4mm}.r>b{grid-row:1/3;font-size:8.5pt;color:#3d4a5c;padding-top:.6mm}.e{font-size:10.4pt;line-height:1.35;white-space:nowrap}.k{font-size:8.9pt;line-height:1.4;color:#1f4f8f;white-space:nowrap}
.r i{color:#c2410c;font-style:normal;font-weight:700}mark{background:#fff0a8;color:inherit;font-weight:700}ul{margin:0;padding:0;list-style:none;display:grid;grid-template-columns:1fr 1fr;gap:1mm 5mm;font-size:8.8pt;line-height:1.38}.t{color:#333;font-size:9pt}`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 710, height: 1040 } });
async function pdf(css, body, pages) {
  await page.setContent(`<!DOCTYPE html><html lang="ko"><meta charset="utf-8"><style>${base}${css}</style>${body}`);
  await page.evaluate(() => document.fonts.ready);
  await page.emulateMedia({ media: 'print' });
  // 한 쪽을 조금 넘는 부분만 살짝 줄여서 쪽수를 맞춥니다. (A4 여백을 뺀 높이 276mm = 1043px)
  const small = await page.evaluate(() => [...document.querySelectorAll('.pg')].map(section => {
    let zoom = 1;
    while (zoom > .86 && section.getBoundingClientRect().height > 1036) section.style.zoom = zoom = +(zoom - .01).toFixed(2);
    return zoom;
  }));
  if (Math.min(...small) < 1) console.log('줄인 쪽:', small.join(' '));
  const wide = await page.evaluate(() => [...document.querySelectorAll('.e,.k,.cols,.vs')].filter(x => x.scrollWidth > x.clientWidth).map(x => x.textContent.slice(0, 60)));
  if (wide.length) throw new Error('한 줄을 넘어요: ' + wide.join('\n'));
  const file = await page.pdf({ format: 'A4', printBackground: true, margin: { top: '11mm', bottom: '10mm', left: '11mm', right: '11mm' } });
  const count = (file.toString('latin1').match(/\/Type\s*\/Page\b/g) || []).length;
  if (count !== pages) throw new Error(`PDF 가 ${pages}쪽이어야 하는데 ${count}쪽이에요.`);
  return file;
}
const cryptoKey = await webcrypto.subtle.importKey('raw', key, 'AES-GCM', false, ['encrypt']);
async function lock(data) {
  const iv = webcrypto.getRandomValues(new Uint8Array(12));
  return Buffer.concat([iv, Buffer.from(await webcrypto.subtle.encrypt({ name: 'AES-GCM', iv }, cryptoKey, data))]);
}

fs.mkdirSync(out, { recursive: true });
const studentPdf = await pdf(studentCss, vocabPage + examPages, 3);
const teacherPdf = await pdf(teacherCss, teacherPages, exam.length);
await browser.close();
fs.writeFileSync(path.join(out, 'test.pdf'), studentPdf);
fs.writeFileSync(path.join(out, 'exam.json'), JSON.stringify(exam.map(({ n, type, pt, stem, p, notes, o, words, idioms }) => ({ n, type, pt, stem, p, notes, o, words, idioms }))));
fs.writeFileSync(path.join(out, 'teacher.enc'), await lock(Buffer.from(JSON.stringify(exam))));
fs.writeFileSync(path.join(out, 'teacher-pdf.enc'), await lock(teacherPdf));
if (pdfDir) {
  fs.writeFileSync(path.join(pdfDir, `고2-미니모의고사-${round}회-시험지.pdf`), studentPdf);
  fs.writeFileSync(path.join(pdfDir, `고2-미니모의고사-${round}회-교사용-정답해설.pdf`), teacherPdf);
}
console.log(`${name}: 학생용 3쪽, 교사용 ${exam.length}쪽`);
