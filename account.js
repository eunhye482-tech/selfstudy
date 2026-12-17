// 학생 로그인 · 학습 기록(단어장 포함) 서버 보관 · 영역별 학습 시간 기록 (Supabase)
//
// - 학생 이름 + 선생님이 정해 준 비밀번호로 로그인합니다. 학생이 비밀번호를 바꾸는 기능은 없어요.
// - 로그인하면 이 사이트가 브라우저에 저장하는 학습 기록(독해 단어장, 문법·쓰기 풀이, 모의고사 답안 등)을
//   서버에 올려 두고, 다른 기기에서 로그인해도 그대로 불러옵니다.
// - 문법/독해/말하기/쓰기/듣기/모의고사 중 지금 공부 중인 메뉴의 시간을 하루 단위로 기록합니다.
//   5분 넘게 아무 조작이 없거나(소리 재생 중은 제외) 화면을 내리면 시간을 세지 않아요.
// - 위쪽 '내 단어장'은 독해 단어장과 같은 단어장을 씁니다.
//
// grade1~3/index.html 에서 account/config.js 다음, listening.js 보다 먼저 불러옵니다.
(function () {
  const cfg = window.MIDTERM_SUPABASE || {};
  const AUTH = 'midtermAuth:';
  const TOKEN = AUTH + 'token';
  const NAME = AUTH + 'name';
  const SNAP = AUTH + 'snap';
  const TIME = AUTH + 'time';
  const BOOKS = 'reading4:books'; // reading/study.js 의 단어장 저장 위치
  const MAIN_BOOK = '기본 단어장';
  const SECTIONS = ['문법', '독해', '말하기', '쓰기', '듣기', '모의고사'];
  const IDLE_MS = 5 * 60 * 1000;
  const ls = window.localStorage;

  if (!cfg.url || !cfg.key) {
    // 아직 Supabase 설정 전: 로그인 없이 예전처럼 열어요(기록은 이 기기에만 저장).
    window.midtermAccount = null;
    return;
  }

  // ------------------------------------------------------------------ 서버 호출
  async function rpc(fn, args, keepalive) {
    const headers = { apikey: cfg.key, 'Content-Type': 'application/json' };
    if (cfg.key.startsWith('eyJ')) headers.Authorization = 'Bearer ' + cfg.key; // 예전 anon 키
    const res = await fetch(cfg.url.replace(/\/$/, '') + '/rest/v1/rpc/' + fn, {
      method: 'POST', headers, body: JSON.stringify(args), keepalive: !!keepalive
    });
    const text = await res.text();
    let body = null;
    try { body = text ? JSON.parse(text) : null; } catch { body = null; }
    const fail = code => { const e = new Error(code); e.code = code; return e; };
    if (!res.ok) throw fail((body && body.message) || ('HTTP ' + res.status));
    if (body && body.error) throw fail(body.error);
    return body;
  }

  // ------------------------------------------------------------------ 학습 기록 동기화
  function hash(str) {
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return (h >>> 0).toString(36) + ':' + str.length;
  }
  function dataKeys() {
    const out = [];
    for (let i = 0; i < ls.length; i++) {
      const k = ls.key(i);
      if (k && !k.startsWith(AUTH)) out.push(k);
    }
    return out;
  }
  function readJSON(key, fallback) {
    try { return JSON.parse(ls.getItem(key)) || fallback; } catch { return fallback; }
  }
  function writeJSON(key, value) {
    try { ls.setItem(key, JSON.stringify(value)); return true; } catch { return false; }
  }
  function clearData() {
    for (const k of dataKeys()) ls.removeItem(k);
  }
  function applyServer(data) {
    clearData();
    const snap = {};
    for (const [k, v] of Object.entries(data || {})) {
      try { ls.setItem(k, v); snap[k] = hash(v); } catch {}
    }
    writeJSON(SNAP, snap);
  }

  let pushing = null;
  async function push(keepalive) {
    const token = ls.getItem(TOKEN);
    if (!token) return;
    if (pushing) await pushing.catch(() => {});
    const snap = readJSON(SNAP, {});
    const set = {}, sent = {}, del = [];
    const present = new Set();
    for (const k of dataKeys()) {
      present.add(k);
      const v = ls.getItem(k);
      const h = hash(v);
      if (snap[k] !== h) { set[k] = v; sent[k] = h; }
    }
    for (const k of Object.keys(snap)) if (!present.has(k)) del.push(k);
    if (!Object.keys(set).length && !del.length) return;
    const body = { p_token: token, p_set: set, p_del: del };
    const small = JSON.stringify(body).length < 60000;
    pushing = rpc('data_push', body, keepalive && small).then(() => {
      const now = readJSON(SNAP, {});
      Object.assign(now, sent);
      for (const k of del) delete now[k];
      writeJSON(SNAP, now);
    });
    try { await pushing; } finally { pushing = null; }
  }
  let pushTimer = 0;
  function schedulePush() {
    clearTimeout(pushTimer);
    pushTimer = setTimeout(() => push().catch(handleError), 3000);
  }

  // ------------------------------------------------------------------ 학습 시간
  const dayFormat = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' });
  const today = () => dayFormat.format(new Date());
  function currentSection() {
    // listening.js 의 현재 메뉴(menu)와 듣기 시험 화면(exam). 과목 화면이나 시험이 열려 있을 때만 셉니다.
    try {
      /* global menu, exam */
      const m = typeof menu === 'string' ? menu : null;
      const open = document.querySelector('#content iframe') || (typeof exam !== 'undefined' && exam);
      return SECTIONS.includes(m) && open ? m : null;
    } catch { return null; }
  }
  let lastActive = Date.now();
  let lastTick = Date.now();
  const mark = () => { lastActive = Date.now(); };
  const ACTIVITY = ['pointerdown', 'pointermove', 'keydown', 'touchstart', 'wheel', 'scroll', 'input'];
  function watch(win) {
    if (!win || win.__midtermWatched) return;
    win.__midtermWatched = true;
    for (const e of ACTIVITY) win.addEventListener(e, mark, { capture: true, passive: true });
  }
  function frames(doc, out = []) {
    for (const f of doc.querySelectorAll('iframe')) {
      try {
        const d = f.contentDocument;
        if (d) { out.push(f.contentWindow); frames(d, out); }
      } catch {}
    }
    return out;
  }
  function mediaPlaying(wins) {
    for (const w of wins) {
      try {
        for (const m of w.document.querySelectorAll('audio,video')) if (!m.paused && !m.ended) return true;
        if (w.speechSynthesis && w.speechSynthesis.speaking) return true;
      } catch {}
    }
    return false;
  }
  function tick() {
    const now = Date.now();
    const dt = Math.min(now - lastTick, 15000);
    lastTick = now;
    const wins = [window, ...frames(document)];
    wins.forEach(watch);
    const section = currentSection();
    if (!section || document.visibilityState !== 'visible') return;
    if (now - lastActive > IDLE_MS && !mediaPlaying(wins)) return;
    const t = readJSON(TIME, {});
    const key = today() + '|' + section;
    t[key] = (t[key] || 0) + dt / 1000;
    writeJSON(TIME, t);
  }
  async function flushTime(keepalive) {
    const token = ls.getItem(TOKEN);
    if (!token) return;
    const t = readJSON(TIME, {});
    const entries = [];
    for (const [k, sec] of Object.entries(t)) {
      const whole = Math.floor(sec);
      if (whole <= 0) continue;
      const [day, section] = k.split('|');
      entries.push({ day, section, seconds: whole });
    }
    if (!entries.length) return;
    const subtract = () => {
      const now = readJSON(TIME, {});
      for (const e of entries) {
        const k = e.day + '|' + e.section;
        now[k] = (now[k] || 0) - e.seconds;
        if (now[k] < 1 && !k.startsWith(today())) delete now[k];
      }
      writeJSON(TIME, now);
    };
    if (keepalive) {
      // 창을 닫는 중에는 결과를 기다릴 수 없으므로 먼저 빼 두고 보냅니다.
      subtract();
      rpc('time_log', { p_token: token, p_entries: entries }, true).catch(() => {});
      return;
    }
    await rpc('time_log', { p_token: token, p_entries: entries });
    subtract();
  }

  // ------------------------------------------------------------------ 단어장 (독해 단어장과 공유)
  function readBooks() {
    const books = readJSON(BOOKS, null);
    return Array.isArray(books) && books.length ? books : [{ name: MAIN_BOOK, words: [] }];
  }
  function saveBooks(books) {
    if (!writeJSON(BOOKS, books)) throw new Error('이 기기에 단어를 저장하지 못했어요.');
    booksChanged();
  }
  function addWord(english, korean, bookName) {
    english = english.trim(); korean = (korean || '').trim();
    if (!english) throw new Error('영어 단어를 적어 주세요.');
    const books = readBooks();
    const book = books.find(b => b.name === bookName) || books[0];
    const same = ([term]) => term.toLowerCase() === english.toLowerCase();
    const existing = book.words.find(w => same(w) && (w[1] === korean || !w[1] || !korean));
    if (existing) {
      if (!existing[1] && korean) existing.splice(0, 2, english, korean);
      else return false;
    } else book.words.push([english, korean, null]);
    saveBooks(books);
    return true;
  }
  function removeWord(bookName, index) {
    const books = readBooks();
    const book = books.find(b => b.name === bookName);
    if (!book) return;
    book.words.splice(index, 1);
    saveBooks(books);
  }
  const bookListeners = [];
  function booksChanged() {
    // 열려 있는 독해 화면은 브라우저의 storage 이벤트로 새 단어장을 읽어요(reading/study.js).
    bookListeners.forEach(fn => fn());
    schedulePush();
  }

  // ------------------------------------------------------------------ 화면
  const css = `
  .mt-login{position:fixed;inset:0;z-index:1000;background:#eef3f8;display:flex;overflow:auto;padding:16px;font:16px/1.6 system-ui,sans-serif;color:#172b45}
  .mt-entry{width:min(100%,760px);margin:auto}
  .mt-entry-title{text-align:center;font-size:15px;letter-spacing:.12em;font-weight:800;color:#365775;margin:0 0 20px}
  .mt-forms{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}
  .mt-login .mt-teacher button{background:#12685d}
  .mt-login .mt-teacher h2{color:#12685d}
  .mt-login .mt-err:empty{display:none}
  @media(max-width:680px){
    .mt-entry{max-width:400px}
    .mt-forms{grid-template-columns:1fr;gap:12px}
    .mt-login .mt-forms form{padding:18px}
    .mt-entry-title{margin-bottom:12px}
  }
  .mt-login form{display:flex;flex-direction:column;box-sizing:border-box;background:#fff;border:1px solid #dce4ee;border-radius:14px;padding:26px;width:100%;box-shadow:0 8px 30px #17345418}
  .mt-login h2{margin:0 0 4px;font-size:22px}.mt-login p{margin:0 0 auto;padding-bottom:8px;color:#66798d;font-size:14px}
  .mt-login label{display:block;font-size:14px;margin:10px 0 4px;color:#344d68}
  .mt-login input{width:100%;font:inherit;padding:10px;border:1px solid #b9c9da;border-radius:8px;box-sizing:border-box}
  .mt-login button{width:100%;margin-top:16px;font:inherit;font-weight:700;padding:11px;border-radius:8px;border:0;background:#1768bb;color:#fff;cursor:pointer}
  .mt-login button:disabled{opacity:.6}
  .mt-login .mt-err{color:#b42318;font-size:14px;min-height:22px;margin-top:8px}
  .mt-user{display:flex;gap:8px;align-items:center;justify-content:center;flex-wrap:wrap;margin-top:12px;font-size:14px;color:#dce8f5}
  .mt-user>button,.mt-user summary{font:inherit;font-size:13px;padding:4px 10px;border-radius:8px;border:1px solid #45617e;background:#294665;color:#fff;cursor:pointer;list-style:none}
  .mt-user summary::-webkit-details-marker{display:none}
  .mt-user details{position:relative}
  .mt-book{position:absolute;left:50%;transform:translateX(-50%);top:34px;z-index:50;width:min(92vw,520px);max-height:65vh;overflow:auto;background:#fff;color:#172b45;border:1px solid #c4d0e0;border-radius:12px;padding:14px;text-align:left;box-shadow:0 10px 30px #14304f33}
  .mt-word-dialog{width:min(360px,90vw);box-sizing:border-box;padding:22px;border:0;border-radius:16px;color:#172b45;background:white;font:16px/1.5 system-ui,sans-serif}
  .mt-word-dialog::backdrop{background:#10213966}
  .mt-word-dialog strong{font-size:21px;overflow-wrap:anywhere;margin-right:12px}
  .mt-word-dialog label{display:block;margin-top:12px;font-size:14px}
  .mt-word-dialog input,.mt-word-dialog select{display:block;width:100%;box-sizing:border-box;padding:10px;border:1px solid #bdcbd8;border-radius:8px;font-size:16px}
  .mt-word-dialog footer{display:flex;justify-content:flex-end;gap:8px;margin-top:18px}
  .mt-word-dialog button{background:#fce8eb;color:#832338;border:0;border-radius:8px;padding:9px;font-weight:700;cursor:pointer}
  .mt-word-dialog button[type=submit]{background:#9f283b;color:white}
  .mt-book form{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px}
  .mt-book input,.mt-book select{font:inherit;font-size:14px;padding:6px;border:1px solid #b9c9da;border-radius:6px;min-width:0;flex:1 1 120px}
  .mt-book button{font:inherit;font-size:13px;padding:4px 9px;border-radius:6px;border:1px solid #c4d0e0;background:#fff;color:#173454;cursor:pointer}
  .mt-book h3{margin:12px 0 6px;font-size:15px}.mt-book ul{margin:0;padding-left:18px}.mt-book li{margin-bottom:5px;overflow-wrap:anywhere}
  .mt-book .mt-status{font-size:13px;color:#1768bb;min-height:18px}
  .mt-note{position:fixed;left:50%;bottom:60px;transform:translateX(-50%);z-index:999;background:#172b45;color:#fff;padding:8px 14px;border-radius:8px;font:14px system-ui,sans-serif}`;
  function addStyle() {
    const s = document.createElement('style');
    s.textContent = css;
    document.head.append(s);
  }
  function note(text) {
    const n = document.createElement('div');
    n.className = 'mt-note';
    n.textContent = text;
    document.body.append(n);
    setTimeout(() => n.remove(), 4000);
  }
  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };
  const MESSAGES = {
    bad_login: '이름 또는 비밀번호가 맞지 않아요.',
    too_many_attempts: '여러 번 틀려서 10분 동안 로그인할 수 없어요.'
  };

  function showLogin() {
    const box = el('div', 'mt-login');
    box.innerHTML = '<div class="mt-entry"><div class="mt-entry-title">ENGLISH STUDY CENTER</div><div class="mt-forms"><form autocomplete="on"><h2>학생 로그인</h2><p>이름과 선생님이 알려 준 비밀번호로 로그인하세요.</p>'
      + '<label for="mt-name">이름</label><input id="mt-name" name="username" autocomplete="username" maxlength="40" required>'
      + '<label for="mt-pw">비밀번호</label><input id="mt-pw" name="password" type="password" autocomplete="current-password" required>'
      + '<button type="submit">학생 로그인</button><div class="mt-err" role="alert"></div></form>'
      + '<form class="mt-teacher"><h2>선생님 로그인</h2><p>선생님 비밀번호만 입력하세요.<br>학생 관리와 학습 기록을 확인할 수 있어요.</p>'
      + '<label for="mt-teacher-pw">선생님 비밀번호</label><input id="mt-teacher-pw" type="password" autocomplete="section-teacher current-password" required>'
      + '<button type="submit">선생님 로그인</button><div class="mt-err" role="alert"></div></form></div></div>';
    document.body.append(box);
    const teacher = box.querySelector('.mt-teacher');
    teacher.onsubmit = async event => {
      event.preventDefault();
      const button = teacher.querySelector('button');
      const error = teacher.querySelector('.mt-err');
      const input = teacher.querySelector('#mt-teacher-pw');
      if (button.disabled) return;
      button.disabled = true;
      error.textContent = '';
      button.textContent = '확인 중…';
      const password = input.value;
      try {
        const result = await rpc('teacher_students', { p_tpw: password });
        if (!Array.isArray(result?.students)) throw new Error();
        // teacher.html reads the existing tab-scoped login on entry.
        sessionStorage.setItem('midtermTeacher', password);
        input.value = '';
        location.replace('../teacher.html');
      } catch (ex) {
        error.textContent = ex.code === 'bad_teacher_password'
          ? '선생님 비밀번호가 맞지 않아요.'
          : MESSAGES[ex.code] || '로그인하지 못했어요. 잠시 후 다시 시도해 주세요.';
        button.disabled = false;
        button.textContent = '선생님 로그인';
      }
    };
    const form = box.querySelector('form');
    const err = box.querySelector('.mt-err');
    const submit = box.querySelector('button');
    box.querySelector('#mt-name').focus();
    form.onsubmit = async e => {
      e.preventDefault();
      err.textContent = '';
      submit.disabled = true;
      submit.textContent = '확인 중…';
      try {
        const name = box.querySelector('#mt-name').value.trim();
        const r = await rpc('student_login', { p_name: name, p_password: box.querySelector('#mt-pw').value });
        ls.setItem(TOKEN, r.token);
        ls.setItem(NAME, r.name);
        ls.removeItem(TIME);
        if (r.has_data) {
          applyServer(await rpc('data_pull', { p_token: r.token }));
        } else {
          // 처음 로그인: 이 기기에 있던 학습 기록을 내 계정으로 올립니다.
          writeJSON(SNAP, {});
          await push();
        }
        location.reload();
      } catch (ex) {
        err.textContent = MESSAGES[ex.code] || '서버에 연결하지 못했어요. 잠시 후 다시 해 보세요.';
        submit.disabled = false;
        submit.textContent = '학생 로그인';
      }
    };
  }

  let wordAudio;
  let pronunciationRequest = 0;
  let recordedVocabulary = new Map();
  let dictionary;

  function pronounce(word, status) {
    const request = ++pronunciationRequest;
    const speech = window.speechSynthesis;
    wordAudio?.pause();
    speech?.cancel();
    status.textContent = '';
    const key = word.trim().toLowerCase().replace(/’/g, "'");
    if (key === 'reduce') {
      // Dvortygirl, "En-us-reduce.ogg", CC BY-SA 3.0 (unmodified).
      // https://commons.wikimedia.org/wiki/File:En-us-reduce.ogg
      // https://creativecommons.org/licenses/by-sa/3.0/
      const recording = new Audio('https://upload.wikimedia.org/wikipedia/commons/4/4d/En-us-reduce.ogg');
      wordAudio = recording;
      const reportError = () => {
        if (request === pronunciationRequest) status.textContent = '미국 영어 녹음을 불러오지 못했어요.';
      };
      recording.addEventListener('error', reportError, {once:true});
      recording.play()?.catch(reportError);
      return;
    }
    const recordingPath = () => {
      const id = recordedVocabulary.get(key)?.[0]?.[1];
      if (Number.isSafeInteger(id) && id > 0) {
        return '/4/audio/' + Math.floor((id - 1) / 512) + '/' + id + '.mp3';
      }
    };
    let triedRecording = Boolean(recordingPath());
    const paths = [];
    if (/^[a-z]+(?:['-][a-z]+)*$/.test(key)) {
      paths.push('../media/pronunciation/us-english/words/' + key.replaceAll("'", '_') + '.mp3');
    }
    if (triedRecording) paths.unshift(recordingPath());

    function speakEnglish() {
      const english = speech?.getVoices().filter(voice => /^en(?:[-_]|$)/i.test(voice.lang)) || [];
      const voice = english.find(voice => /^en[-_]US$/i.test(voice.lang)) || english[0];
      const unavailable = () => {
        if (request === pronunciationRequest) status.textContent = '이 표현의 영어 음성을 재생할 수 없어요.';
      };
      if (!voice || !window.SpeechSynthesisUtterance) {
        unavailable();
        return;
      }
      const utterance = new SpeechSynthesisUtterance(word);
      utterance.voice = voice;
      utterance.lang = voice.lang.replace(/_/g, '-');
      utterance.rate = 0.9;
      utterance.onerror = unavailable;
      speech.speak(utterance);
    }

    function playNext() {
      if (request !== pronunciationRequest) return;
      const path = paths.shift();
      if (!path) {
        if (triedRecording) {
          speakEnglish();
          return;
        }
        triedRecording = true;
        readingDictionary().then(() => {
          const recording = recordingPath();
          if (recording) paths.push(recording);
          playNext();
        });
        return;
      }
      const audio = new Audio(path);
      wordAudio = audio;
      let failed = false;
      const tryNext = () => {
        if (failed || request !== pronunciationRequest) return;
        failed = true;
        audio.pause();
        playNext();
      };
      audio.addEventListener('error', tryNext, {once:true});
      audio.play()?.catch(tryNext);
    }

    playNext();
  }

  function readingDictionary() {
    if (!dictionary) dictionary = new Promise(resolve => {
      const script = document.createElement('script');
      script.src = '/4/data/vocabulary.js?v=1';
      script.onload = () => {
        recordedVocabulary = new Map(window.readingVocabulary || []);
        resolve(recordedVocabulary);
      };
      script.onerror = () => resolve(new Map());
      document.head.append(script);
    });
    return dictionary;
  }

  function openGrammarWord(word, local) {
    const dialog = el('dialog','mt-word-dialog');
    dialog.innerHTML = '<form method="dialog"><strong></strong><button type="button">🔊 듣기</button>'
      + '<label>뜻<input name="meaning" maxlength="300" placeholder="직접 입력할 수 있어요"></label>'
      + '<label>내 단어장<select name="book"></select></label><div role="status"></div>'
      + '<footer><button type="button">닫기</button><button type="submit">내 단어장에 저장</button></footer></form>';
    const form = dialog.querySelector('form');
    const status = form.querySelector('[role=status]');
    const meaning = form.elements.meaning;
    const select = form.elements.book;
    for (const b of readBooks()) select.add(new Option(b.name,b.name));
    if (readBooks().some(b => b.name === MAIN_BOOK)) select.value = MAIN_BOOK;
    form.querySelector('strong').textContent = word;
    meaning.value = local || '';
    let edited = false;
    meaning.oninput = () => { edited = true; };
    if (!local) readingDictionary().then(dict => {
      if (edited || !dialog.open) return;
      const key = word.toLowerCase().replace(/’/g,"'");
      const root = key.replace(/(ing|ed|es|s)$/, '');
      const keys = [key];
      if (root !== key && root.length > 1) keys.push(key.replace(/ies$/, 'y'),key.replace(/s$/, ''),root,root+'e',root.replace(/(.)\1$/, '$1'));
      const match = keys.find(k => dict.has(k));
      if (match) meaning.value = dict.get(match).map(pair => pair[0]).join(' / ').slice(0,300);
    });
    form.querySelector('button').onclick = () => pronounce(word,status);
    form.querySelector('footer button').onclick = () => dialog.close();
    form.onsubmit = e => {
      e.preventDefault();
      try {
        const added = addWord(word, meaning.value, select.value);
        dialog.close();
        note(added ? '내 단어장에 저장했어요.' : '이미 단어장에 있어요.');
      } catch (err) { status.textContent = err.message; }
    };
    dialog.onclose = () => dialog.remove();
    document.body.append(dialog);
    dialog.showModal();
  }

  function enableGrammarWords(frame) {
    if (!frame.matches('iframe') || !/\/grammar\/(middle\d+|high|beginner)\/(?:index\.html)?$/.test(new URL(frame.src,location.href).pathname)) return;
    const doc = frame.contentDocument;
    const app = doc?.getElementById('app');
    if (!app || doc.getElementById('mt-word-mode')) return;
    const local = new Map();
    const mode = doc.createElement('button');
    mode.id = 'mt-word-mode';
    mode.className = 'hb';
    mode.type = 'button';
    mode.textContent = '단어 찾기';
    mode.setAttribute('aria-pressed','false');
    const toolbar = doc.querySelector('.hin') || doc.body;
    toolbar.append(mode);
    const style = doc.createElement('style');
    style.textContent = '.hin{flex-wrap:wrap}.mt-term{cursor:pointer;text-decoration:underline dotted #9f283b55;text-underline-offset:3px}.mt-term:hover,.mt-term:focus,#mt-word-mode[aria-pressed=true]{background:#9f283b;color:white}.op .mt-term,.bl .mt-term{text-decoration:none;cursor:inherit}.mt-pick .op .mt-term,.mt-pick .bl.sh .mt-term{text-decoration:underline dotted;cursor:help}';
    doc.head.append(style);
    mode.onclick = () => {
      const on = app.classList.toggle('mt-pick');
      mode.setAttribute('aria-pressed',String(on));
      mode.textContent = on ? '문제 풀기로 돌아가기' : '단어 찾기';
    };
    readingDictionary();
    const observer = new MutationObserver(markWords);
    function markWords() {
      observer.disconnect();
      for (const card of app.querySelectorAll('.vw[data-w]')) {
        local.set(card.dataset.w.toLowerCase(),card.querySelector('.vm')?.textContent || '');
      }
      for (const block of app.querySelectorAll('.q,.box,.ans,.op,.info,.resw,.grp,.cc li,.tg label>span,.demo,.note')) {
        const walker = doc.createTreeWalker(block,NodeFilter.SHOW_TEXT);
        const nodes = [];
        while (walker.nextNode()) {
          const node = walker.currentNode;
          if (/[A-Za-z]/.test(node.data) && !node.parentElement.closest('.mt-term,.no,.n,.mk,.spk,select,input,button:not(.op):not(.bl)')) nodes.push(node);
        }
        for (const node of nodes) {
          const fragment = doc.createDocumentFragment();
          let start = 0;
          for (const match of node.data.matchAll(/[A-Za-z]+(?:['’\-][A-Za-z]+)*/g)) {
            const span = doc.createElement('span');
            span.className = 'mt-term';
            span.textContent = match[0];
            if (!node.parentElement.closest('button,.op')) {
              span.tabIndex = 0;
              span.setAttribute('role','button');
            }
            fragment.append(node.data.slice(start,match.index),span);
            start = match.index + match[0].length;
          }
          fragment.append(node.data.slice(start));
          node.replaceWith(fragment);
        }
      }
      observer.observe(app,{childList:true,subtree:true});
    }
    markWords();
    app.addEventListener('keydown', e => {
      if (e.target.matches('.mt-term[role=button]') && ['Enter',' '].includes(e.key)) {
        e.preventDefault();
        e.target.click();
      }
    });
    doc.addEventListener('click', e => {
      const card = e.target.closest('.vw[data-w]');
      const term = e.target.closest('.mt-term');
      const answer = e.target.closest('.op,.bl');
      if (answer && !app.classList.contains('mt-pick')) return;
      if (answer) {
        e.stopImmediatePropagation();
        e.preventDefault();
        if (answer.matches('.bl:not(.sh)')) return;
      }
      if (!card && !term) return;
      if (term) { e.stopImmediatePropagation(); e.preventDefault(); }
      const word = card ? card.dataset.w : term.textContent;
      openGrammarWord(word,local.get(word.toLowerCase()));
    },true);
  }

  function showUser(name) {
    const header = document.querySelector('header');
    if (!header) return;
    const bar = el('div', 'mt-user');
    const book = el('details');
    const summary = el('summary', '', '📖 내 단어장');
    const panel = el('div', 'mt-book');
    panel.innerHTML = '<form><input name="word" placeholder="영어 단어·표현" maxlength="100" required><input name="meaning" placeholder="뜻" maxlength="300"><select name="book" aria-label="단어장"></select><button>저장</button></form><div class="mt-status" role="status"></div><div class="mt-words"></div>';
    book.append(summary, panel);
    const form = panel.querySelector('form');
    const status = panel.querySelector('.mt-status');
    function render() {
      if (!book.open) return;
      const books = readBooks();
      const select = form.elements.book;
      const keep = select.value;
      select.replaceChildren(...books.map(b => new Option(b.name, b.name)));
      if (books.some(b => b.name === keep)) select.value = keep;
      const groups = books.map(b => {
        const group = el('section');
        group.append(el('h3', '', b.name + ' (' + b.words.length + ')'));
        const list = el('ul');
        b.words.forEach(([word, meaning], i) => {
          const li = el('li', '', word + (meaning ? ' · ' + meaning : '') + ' ');
          const remove = el('button', '', '삭제');
          remove.type = 'button';
          remove.setAttribute('aria-label', word + ' 삭제');
          remove.onclick = () => { removeWord(b.name, i); status.textContent = '단어를 삭제했어요.'; };
          const listen = el('button','','🔊 듣기');
          listen.type = 'button';
          listen.setAttribute('aria-label',word + ' 읽기');
          listen.onclick = () => pronounce(word,status);
          li.append(listen,' ',remove);
          list.append(li);
        });
        if (!b.words.length) list.append(el('li', '', '아직 저장한 단어가 없어요.'));
        group.append(list);
        return group;
      });
      panel.querySelector('.mt-words').replaceChildren(...groups);
    }
    book.addEventListener('toggle', () => {
      if (book.open) readingDictionary();
      status.textContent = '';
      render();
    });
    bookListeners.push(render);
    addEventListener('storage', e => { if (e.key === BOOKS) render(); });
    form.onsubmit = e => {
      e.preventDefault();
      try {
        const added = addWord(form.elements.word.value, form.elements.meaning.value, form.elements.book.value);
        status.textContent = added ? '단어를 저장했어요.' : '이미 단어장에 있어요.';
        form.elements.word.value = '';
        form.elements.meaning.value = '';
      } catch (ex) { status.textContent = ex.message; }
    };
    const out = el('button', '', '로그아웃');
    out.type = 'button';
    out.onclick = logout;
    bar.append(el('span', '', name + ' 학생'), book, out);
    header.append(bar);
  }

  let loggingOut = false;
  async function logout() {
    tick();
    try {
      await push();
      await flushTime();
    } catch (e) {
      if (!confirm('서버에 마지막 기록을 올리지 못했어요. 그래도 로그아웃할까요?\n(로그아웃하면 이 기기에서 올리지 못한 기록은 사라져요)')) return;
    }
    loggingOut = true;
    const token = ls.getItem(TOKEN);
    rpc('student_logout', { p_token: token }).catch(() => {});
    forgetSession();
    location.reload();
  }
  function forgetSession() {
    clearData();
    for (const k of [TOKEN, NAME, SNAP, TIME]) ls.removeItem(k);
  }
  function handleError(e) {
    if (e && e.code === 'bad_session') {
      // 선생님이 비밀번호를 바꾸면 다시 로그인해야 해요.
      loggingOut = true;
      forgetSession();
      alert('다시 로그인해 주세요.');
      location.reload();
    }
  }

  // ------------------------------------------------------------------ 시작
  addStyle();
  const token = ls.getItem(TOKEN);
  if (!token) {
    window.midtermAccount = null;
    window.midtermReady = new Promise(() => {}); // 로그인 전에는 학습 화면을 그리지 않아요
    if (document.body) showLogin(); else document.addEventListener('DOMContentLoaded', showLogin);
    return;
  }

  window.midtermAccount = ls.getItem(NAME) || '학생';
  const withTimeout = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('timeout')), ms))]);
  window.midtermReady = (async () => {
    try {
      // 지난번에 못 올린 기록을 먼저 올리고, 서버의 최신 기록을 받아옵니다.
      await withTimeout(push(), 8000);
      const s = await withTimeout(rpc('student_session', { p_token: token }), 8000);
      if (s && s.name) { window.midtermAccount = s.name; ls.setItem(NAME, s.name); }
      applyServer(await withTimeout(rpc('data_pull', { p_token: token }), 10000));
    } catch (e) {
      if (e && e.code === 'bad_session') { handleError(e); return new Promise(() => {}); }
      note('서버에 연결하지 못해 이 기기에 저장된 기록으로 열었어요.');
    }
  })();
  window.midtermReady.then(() => {
    showUser(window.midtermAccount);
    document.addEventListener('load', e => {
      if (e.target instanceof HTMLIFrameElement) enableGrammarWords(e.target);
    },true);
    document.querySelectorAll('iframe').forEach(enableGrammarWords);
    lastTick = Date.now();
    setInterval(tick, 5000);
    setInterval(() => flushTime().catch(handleError), 60000);
    setInterval(() => push().catch(handleError), 30000);
    addEventListener('storage', e => { if (e.key && !e.key.startsWith(AUTH)) schedulePush(); });
    const leaving = () => {
      if (loggingOut) return;
      tick();
      flushTime(true);
      push(true).catch(() => {});
    };
    addEventListener('pagehide', leaving);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') leaving();
      else { lastTick = Date.now(); mark(); }
    });
  });
})();
