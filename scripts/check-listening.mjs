import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const file = path => new URL(path, import.meta.url);
const script = readFileSync(file('../listening.js'), 'utf8');
const pronunciationHelpers = script.slice(script.indexOf('const stop='), script.indexOf('function seek'));
const { spokenWords, wordPronunciationPath, sentencePronunciationPath } = runInNewContext(
  pronunciationHelpers + '\n({ spokenWords, wordPronunciationPath, sentencePronunciationPath })');
const loadExams = grade => {
  const page = readFileSync(file(`../grade${grade}/index.html`), 'utf8');
  return JSON.parse(page.match(/window\.EXAMS=(\[.*?\]);?<\/script>/s)[1]);
};

const grade2Dates = [
  '2023-03', '2023-06', '2023-09', '2023-11',
  '2024-03', '2024-06', '2024-09', '2024-10',
  '2025-03', '2025-06', '2025-09', '2025-10',
  '2026-03', '2026-06', '2026-09', '2026-10',
];
const grade3Dates = [2023, 2024, 2025, 2026].flatMap(year =>
  ['03', year === 2023 ? '04' : '05', '06', '07', '09', '10', '11']
    .map(month => `${year}-${month}`));
const grade2 = loadExams(2);
const grade3 = loadExams(3);
assert.deepEqual(grade2.map(exam => exam.date), grade2Dates);
assert.deepEqual(grade3.map(exam => exam.date), grade3Dates);
const questionKeys = Array.from({ length: 16 }, (_, index) => String(index + 1));
const stats = [];
for (const exam of [...grade2, ...grade3]) {
  assert.deepEqual(Object.keys(exam.questions), questionKeys, exam.id);
  for (const [question, rows] of Object.entries(exam.questions)) {
    assert.ok(rows.length > 0, `${exam.id} / ${question}`);
    assert.ok(rows.every(row => row.text.trim()), `${exam.id} / ${question}`);
  }
  const rows = Object.values(exam.questions).flat();
  const missing = rows.filter(({ text, ko }) =>
    !ko?.trim() || !/[가-힣]/.test(ko) || text.trim() === ko.trim() ||
    /직접 작성한 한국어 해석|해석 준비 중|해석 미등록|번역 예정|\b(?:TODO|TBD)\b/iu.test(ko));
  stats.push({
    학년: exam.id.split('-')[0],
    회차: exam.date,
    전체: rows.length,
    해석: rows.length - missing.length,
    누락: missing.length,
  });
}
console.table(stats);
assert.ok(stats.every(row => row.누락 === 0), '한국어 해석 누락');

function checkAsset(path) {
  assert.ok(statSync(file(path), { throwIfNoEntry: false })?.size > 0, `파일 누락: ${path}`);
}

for (const { id, key, points } of grade3) {
  assert.equal(key.length, 17, id);
  assert.ok(key.every(choice => Number.isInteger(choice) && choice >= 1 && choice <= 5), id);
  assert.equal(points.length, 17, id);
  assert.ok(points.every(point => point === 2 || point === 3), id);
  assert.equal(points.reduce((total, point) => total + point, 0), 37, id);
  for (let question = 1; question <= 17; question++) {
    checkAsset(`../grade3/questions/${id}-${question}.png`);
  }
  checkAsset(`../grade3/media/audio/${id}-audio.mp3`);
  for (const kind of ['exam', 'answers', 'listening']) {
    checkAsset(`../grade3/media/${kind}/${id}-${kind}.pdf`);
  }
}

const words = new Set();
let sentenceCount = 0;
for (const exam of [...loadExams(1), ...grade2, ...grade3]) {
  for (const [question, rows] of Object.entries(exam.questions)) {
    for (const [index, { text }] of rows.entries()) {
      checkAsset(`../media/pronunciation/us-english/${sentencePronunciationPath(exam.id, question, index)}`);
      sentenceCount++;
      for (const [word] of spokenWords(text)) words.add(wordPronunciationPath(word));
    }
  }
}
for (const path of words) {
  checkAsset(`../media/pronunciation/us-english/${path}`);
}
console.log(`고3 ${grade3.length}회분 시험 자료 및 고1~고3 발음 MP3 확인 (단어 ${words.size}개, 문장 ${sentenceCount}개)`);
