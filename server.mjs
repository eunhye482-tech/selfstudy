import { createServer } from 'node:http';
import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { createReadStream, mkdirSync, statSync, readFileSync } from 'node:fs';
import { resolve, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const root = dirname(fileURLToPath(import.meta.url));
const normalizeName = name => name.trim().normalize('NFC');
const studentPasswords = new Map();
const configuredStudents = JSON.parse(process.env.MIDTERM_STUDENT_ACCOUNTS || '{}');
for (const [name, password] of Object.entries(configuredStudents)) {
  const account = normalizeName(name);
  if (!account || studentPasswords.has(account)) throw new Error('학생 이름은 서로 달라야 합니다.');
  studentPasswords.set(account, password);
}
for (const name of (process.env.MIDTERM_STUDENTS || '').split(',').map(normalizeName).filter(Boolean)) {
  if (!studentPasswords.has(name)) studentPasswords.set(name, process.env.MIDTERM_STUDENT_PASSWORD);
}
const roster = new Set(studentPasswords.keys());
const teacher = process.env.MIDTERM_TEACHER?.trim().normalize('NFC') || '선생님';
const teacherPassword = process.env.MIDTERM_TEACHER_PASSWORD;
const validPassword = password => typeof password === 'string' && password.length > 0 && password.length <= 256;
if (!roster.size || roster.has(teacher) || !validPassword(teacherPassword) ||
    [...studentPasswords.values()].some(password => !validPassword(password) || password === teacherPassword)) {
  throw new Error('학생 명단과 학생·교사용 비밀번호를 설정하세요. 교사 이름과 비밀번호는 학생 계정과 구분해야 합니다.');
}
const salt = randomBytes(32);
const passwordHash = password => scryptSync(password, salt, 32);
const teacherHash = passwordHash(teacherPassword);
const studentHashes = new Map([...studentPasswords].map(([name, password]) => [name, passwordHash(password)]));
studentPasswords.clear();
const categories = ['문법', '독해', '말하기', '쓰기', '듣기', '모의고사'];
const data = resolve(process.env.MIDTERM_DATA_DIR || resolve(root, '.midterm-data'));
mkdirSync(data, { recursive: true, mode: 0o700 });
const db = new DatabaseSync(resolve(data, 'midterm.sqlite'));
db.exec(`
  PRAGMA journal_mode = WAL;
  CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, name TEXT, role TEXT, expires INTEGER);
  CREATE TABLE IF NOT EXISTS logins (name TEXT, time INTEGER);
  CREATE TABLE IF NOT EXISTS words (name TEXT, word TEXT, PRIMARY KEY (name, word));
  CREATE TABLE IF NOT EXISTS reading_books (name TEXT PRIMARY KEY, content TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS totals (name TEXT, day TEXT, category TEXT, ms INTEGER, PRIMARY KEY (name, day, category));
  CREATE TABLE IF NOT EXISTS activity (name TEXT PRIMARY KEY, token TEXT, tab TEXT, category TEXT, time INTEGER);
`);
// Counters measure uninterrupted use within this server process.
db.exec('DELETE FROM activity');
const sql = (query, ...args) => db.prepare(query).run(...args);
const get = (query, ...args) => db.prepare(query).get(...args);
const all = (query, ...args) => db.prepare(query).all(...args);
const day = time => new Date(time + 9 * 3600000).toISOString().slice(0, 10);
const tokenHash = token => createHash('sha256').update(token).digest('hex');
const sessionCookie = 'midterm_session';
const secure = process.env.MIDTERM_HTTPS === '1';
const attempts = new Map();
const studyAssets = /^\/(?:grade[123]|grammar|mock|speaking|reading|media|questions)\//;
const types = { '.json': 'application/json', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.wav': 'audio/wav', '.ogg': 'audio/ogg', '.mp4': 'video/mp4', '.m4a': 'audio/mp4', '.woff2': 'font/woff2', '.gif': 'image/gif', '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.pdf': 'application/pdf', '.mp3': 'audio/mpeg', '.png': 'image/png' };
const json = (res, status, data) => {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
};

async function readBody(req) {
  let size = 0;
  const chunks = [];
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 8192) throw new Error('Invalid body');
    chunks.push(chunk);
  }
  const value = JSON.parse(Buffer.concat(chunks).toString());
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Invalid body');
  return value;
}

function addStudyTime(name, category, start, end) {
  const midnight = Date.parse(day(end) + 'T00:00:00+09:00');
  const add = (date, duration) => sql(
    'INSERT INTO totals VALUES (?, ?, ?, ?) ON CONFLICT(name, day, category) DO UPDATE SET ms = ms + excluded.ms',
    name, date, category, duration
  );
  if (start < midnight) add(day(start), midnight - start);
  add(day(end), end - Math.max(start, midnight));
}

function readingBooks(name) {
  const row = get('SELECT content FROM reading_books WHERE name = ?', name);
  const books = row ? JSON.parse(row.content) : [{ name: '기본 단어장', words: [] }];
  const legacy = all('SELECT word FROM words WHERE name = ?', name);
  if (legacy.length) {
    const [first] = books;
    for (const { word } of legacy) {
      if (!books.some(book => book.words.some(([term]) => term.toLowerCase() === word.toLowerCase()))) first.words.push([word,'',null]);
    }
    sql('INSERT OR REPLACE INTO reading_books VALUES (?, ?)', name, JSON.stringify(books));
    sql('DELETE FROM words WHERE name = ?', name);
  }
  return books;
}

function changeReadingBooks(res, name, { type, name: bookName, word }) {
  const books = readingBooks(name);
  const book = books.find(item => item.name === bookName);
  const error = () => json(res, 400, { error: '단어장 요청을 확인하세요.' });
  if (type === 'create') {
    if (typeof bookName !== 'string' || !bookName.trim() || bookName.length > 30 || books.length >= 100) return error();
    if (!book) books.push({ name: bookName.trim(), words: [] });
  } else {
    if (!book || !Array.isArray(word) || typeof word[0] !== 'string' || !word[0].trim() || word[0].length > 100 || typeof word[1] !== 'string' || word[1].length > 300) return error();
    const [english, korean, audio] = word;
    const matches = ([term, meaning]) => term.toLowerCase() === english.toLowerCase() && meaning === korean;
    if (type === 'remove') book.words = book.words.filter(entry => !matches(entry));
    else if (type === 'add') {
      if (book.words.length >= 5000) return error();
      const audioId = Number.isSafeInteger(audio) && audio > 0 ? audio
        : typeof audio === 'string' && /^\/2\/audio\/\d+\.mp3$/.test(audio) ? audio : null;
      const existing = book.words.find(([term, meaning]) => term.toLowerCase() === english.toLowerCase() && (meaning === korean || !meaning || !korean));
      if (!existing) book.words.push([english,korean,audioId]);
      else if (!existing[1] && korean) existing.splice(0,3,english,korean,audioId);
    } else return error();
  }
  sql('INSERT OR REPLACE INTO reading_books VALUES (?, ?)', name, JSON.stringify(books));
  return json(res, 200, books);
}

async function api(req, res, url, session, now) {
  const path = url.pathname;
  const post = req.method === 'POST';
  if (post && (req.headers['sec-fetch-site'] === 'cross-site' || req.headers['content-type']?.split(';')[0] !== 'application/json')) {
    return json(res, 403, { error: '요청을 확인할 수 없습니다.' });
  }
  if (path === '/api/login' && post) {
    const ip = req.socket.remoteAddress;
    for (const [key, value] of attempts) if (value.until <= now) attempts.delete(key);
    const rate = attempts.get(ip) || { count: 0, until: now + 60000 };
    if (rate.count >= 30) return json(res, 429, { error: '잠시 후 다시 시도하세요.' });
    const { name, password } = await readBody(req);
    const account = typeof name === 'string' ? name.trim().normalize('NFC') : '';
    const role = account === teacher ? 'teacher' : 'student';
    const expected = role === 'teacher' ? teacherHash : studentHashes.get(account);
    if (!validPassword(password) || !timingSafeEqual(passwordHash(password), expected || teacherHash) || !expected) {
      rate.count++;
      attempts.set(ip, rate);
      return json(res, 401, { error: '이름 또는 비밀번호를 확인하세요.' });
    }
    const token = randomBytes(32).toString('base64url');
    sql('DELETE FROM sessions WHERE expires <= ?', now);
    if (session) sql('DELETE FROM sessions WHERE token = ?', session.token);
    sql('INSERT INTO sessions VALUES (?, ?, ?, ?)', tokenHash(token), account, role, now + 12 * 3600000);
    if (role === 'student') sql('INSERT INTO logins VALUES (?, ?)', account, now);
    res.setHeader('Set-Cookie', `${sessionCookie}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=43200${secure ? '; Secure' : ''}`);
    return json(res, 200, { role });
  }
  if (!session) return json(res, 401, { error: '로그인이 필요합니다.' });
  if (path === '/api/session' && req.method === 'GET') return json(res, 200, { name: session.name, role: session.role });
  if (path === '/api/logout' && post) {
    sql('DELETE FROM activity WHERE token = ?', session.token);
    sql('DELETE FROM sessions WHERE token = ?', session.token);
    res.setHeader('Set-Cookie', `${sessionCookie}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${secure ? '; Secure' : ''}`);
    return json(res, 200, {});
  }
  if (path === '/api/report' && req.method === 'GET') {
    if (session.role !== 'teacher') return json(res, 403, { error: '교사 계정이 필요합니다.' });
    const date = url.searchParams.get('day') || day(now);
    if (!/^\d{4}-\d\d-\d\d$/.test(date) || !Number.isFinite(Date.parse(date)) || day(Date.parse(date + 'T00:00:00+09:00')) !== date) {
      return json(res, 400, { error: '날짜를 확인하세요.' });
    }
    const start = Date.parse(date + 'T00:00:00+09:00');
    return json(res, 200, {
      date, categories, students: [...roster].sort((a, b) => a.localeCompare(b, 'ko')),
      logins: all('SELECT name, time FROM logins WHERE time >= ? AND time < ? ORDER BY time', start, start + 86400000),
      totals: all('SELECT name, category, ms FROM totals WHERE day = ?', date)
    });
  }
  if (session.role !== 'student') return json(res, 403, { error: '학생 계정이 필요합니다.' });
  if (path === '/api/reading-books' && req.method === 'GET') return json(res, 200, readingBooks(session.name));
  if (path === '/api/reading-books' && post) return changeReadingBooks(res, session.name, await readBody(req));
  if (path === '/api/study' && post) {
    const { category, tab } = await readBody(req);
    if (typeof tab !== 'string' || !/^[a-z0-9-]{16,64}$/i.test(tab) || (category !== null && !categories.includes(category))) {
      return json(res, 400, { error: '학습 영역을 확인하세요.' });
    }
    const last = get('SELECT * FROM activity WHERE name = ?', session.name);
    const sameTab = last?.token === session.token && last.tab === tab;
    const elapsed = now - (last?.time ?? now);
    if (sameTab && elapsed > 0 && elapsed <= 25000) addStudyTime(session.name, last.category, last.time, now);
    if (category) sql('INSERT OR REPLACE INTO activity VALUES (?, ?, ?, ?, ?)', session.name, session.token, tab, category, now);
    else if (sameTab) sql('DELETE FROM activity WHERE name = ?', session.name);
    return json(res, 200, {});
  }
  return json(res, 404, { error: '페이지를 찾을 수 없습니다.' });
}

function serveFile(req, res, pathname, session) {
  const file = resolve(root, '.' + pathname);
  if (!file.startsWith(root + (process.platform === 'win32' ? '\\' : '/'))) return res.writeHead(404).end();
  const type = types[extname(file)];
  let size;
  try {
    const stat = statSync(file);
    if (!type || !stat.isFile()) throw new Error('Missing file');
    size = stat.size;
  } catch {
    res.writeHead(404).end();
    return;
  }
  if (session?.role === 'student' && extname(file) === '.html') {
    const scope = tokenHash('account:' + session.name);
    const bridge = /^\/grade[123]\/index\.html$/.test(pathname) ? '<script src="/account.js"></script><link rel="stylesheet" href="/wordbook.css">' : '<script src="/account.js" defer></script><script src="/study-frame.js" defer></script>';
    const html = readFileSync(file, 'utf8').replace(/<head\b[^>]*>/i, head => head + '<meta name="midterm-account" content="' + scope + '">' + bridge);
    res.writeHead(200, { 'Content-Type': type, 'Content-Length': Buffer.byteLength(html) });
    return res.end(req.method === 'HEAD' ? undefined : html);
  }
  const headers = { 'Content-Type': type, 'Content-Length': size, 'Accept-Ranges': 'bytes' };
  let start = 0;
  let end = size - 1;
  if (req.headers.range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
    if (!match || (!match[1] && !match[2])) return res.writeHead(416, { 'Content-Range': `bytes */${size}` }).end();
    start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
    end = match[1] && match[2] ? Math.min(end, Number(match[2])) : end;
    if (start >= size || end < start) return res.writeHead(416, { 'Content-Range': `bytes */${size}` }).end();
    headers['Content-Range'] = `bytes ${start}-${end}/${size}`;
    headers['Content-Length'] = end - start + 1;
  }
  res.writeHead(req.headers.range ? 206 : 200, headers);
  if (req.method === 'HEAD' || size === 0) return res.end();
  createReadStream(file, { start, end }).on('error', () => res.destroy()).pipe(res);
}

createServer(async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  try {
    const url = new URL(req.url, 'http://localhost');
    const path = url.pathname;
    const now = Date.now();
    const raw = req.headers.cookie?.match(/(?:^|;\s*)midterm_session=([\w-]{43})(?:;|$)/)?.[1];
    const record = raw && get('SELECT * FROM sessions WHERE token = ? AND expires > ?', tokenHash(raw), now);
    const session = record && ((record.role === 'teacher' && record.name === teacher) || (record.role === 'student' && roster.has(record.name))) ? record : null;
    if (path.startsWith('/api/')) return await api(req, res, url, session, now);
    if (req.method !== 'GET' && req.method !== 'HEAD') return res.writeHead(405).end();
    const redirect = target => res.writeHead(302, { Location: target }).end();
    if (path === '/' || path === '/index.html') return redirect(session?.role === 'teacher' ? '/teacher.html' : session ? '/grade1/' : '/login.html');
    if (['/login.html', '/account.js', '/listening.css', '/study-theme.css', '/wordbook.css'].includes(path)) return serveFile(req, res, path);
    if (path === '/teacher.html') {
      return session?.role === 'teacher' ? serveFile(req, res, path) : redirect('/');
    }
    if (!session) return redirect('/login.html');
    if (session.role !== 'student') return redirect('/teacher.html');
    if (['/listening.js','/study-frame.js'].includes(path)) return serveFile(req, res, path);
    if (/^\/(?:2|4)\//.test(path)) return redirect('https://eunhye482-tech.github.io' + path + url.search);
    if (/^\/grade[123]$/.test(path)) return redirect(path + '/');
    if (studyAssets.test(path)) {
      const decoded = decodeURIComponent(path);
      if (decoded.split('/').some(part => part.startsWith('.') || part.includes('\\'))) return res.writeHead(404).end();
      return serveFile(req, res, decoded.endsWith('/') ? decoded + 'index.html' : decoded, session);
    }
    res.writeHead(404).end();
  } catch (error) {
    if (!res.headersSent) json(res, error instanceof SyntaxError || error.message === 'Invalid body' ? 400 : 500, { error: '요청을 처리할 수 없습니다.' });
    else res.destroy();
  }
}).listen(Number(process.env.PORT || 8080), process.env.MIDTERM_HOST || '127.0.0.1');
