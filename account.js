const accountElement = id => document.getElementById(id);

async function accountRequest(path, body, options = {}) {
  const response = await fetch('/api/' + path, body === undefined ? options : {
    ...options,
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  const data = await response.json();
  if (!response.ok) {
    if (response.status === 401 && path !== 'login') location.replace('/login.html');
    throw new Error(data.error);
  }
  return data;
}

async function logout() {
  await accountRequest('logout', {});
  location.replace('/login.html');
}

const loginForm = accountElement('login-form');
if (loginForm) {
  loginForm.addEventListener('submit', async event => {
    event.preventDefault();
    const submit = loginForm.querySelector('button');
    const status = accountElement('account-status');
    submit.disabled = true;
    status.textContent = '';
    try {
      const fields = Object.fromEntries(new FormData(loginForm));
      const { role } = await accountRequest('login', fields);
      location.replace(role === 'teacher' ? '/teacher.html' : '/grade1/');
    } catch (error) {
      status.textContent = error.message;
      submit.disabled = false;
    }
  });
}

function formatDuration(ms) {
  const seconds = Math.floor(ms / 1000);
  const hours = Math.floor(seconds / 3600);
  return [hours && hours + '시간', Math.floor(seconds % 3600 / 60) + '분', seconds % 60 + '초'].filter(Boolean).join(' ');
}

const report = accountElement('report');
if (report) {
  const date = accountElement('report-day');
  const status = accountElement('account-status');
  const clock = new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit', second: '2-digit' });
  let requestNumber = 0;
  async function showReport() {
    const request = ++requestNumber;
    try {
      const data = await accountRequest('report?' + new URLSearchParams(date.value ? { day: date.value } : {}));
      if (request !== requestNumber) return;
      date.value = data.date;
      const table = document.createDocumentFragment();
      const heading = document.createElement('thead');
      const rows = document.createElement('tbody');
      const labels = ['학생', '접속 시각', ...data.categories];
      const appendRow = (section, tag, values) => {
        const row = document.createElement('tr');
        for (const value of values) {
          const cell = document.createElement(tag);
          if (tag === 'th') cell.scope = 'col';
          cell.textContent = value;
          row.append(cell);
        }
        section.append(row);
      };
      appendRow(heading, 'th', labels);
      for (const name of data.students) {
        const times = data.logins.filter(entry => entry.name === name).map(entry => clock.format(entry.time));
        const totals = new Map(data.totals.filter(entry => entry.name === name).map(entry => [entry.category, entry.ms]));
        appendRow(rows, 'td', [name, times.join(', ') || '—', ...data.categories.map(category => formatDuration(totals.get(category) || 0))]);
      }
      table.append(heading, rows);
      report.replaceChildren(table);
      status.textContent = '';
    } catch (error) {
      if (request === requestNumber) status.textContent = error.message;
    }
  }
  date.addEventListener('change', showReport);
  accountElement('logout').onclick = () => logout().catch(error => { status.textContent = error.message; });
  showReport();
}

const mainBook = '기본 단어장';

function notifyBooksChanged() {
  if (window.parent === window) window.dispatchEvent(new Event('midterm-books-changed'));
  else window.parent.postMessage('midterm-books-changed', location.origin);
}

async function saveAccountWord(english, korean = '', name = mainBook) {
  await accountRequest('reading-books', {type:'add',name,word:[english.trim(),korean.trim()]});
  notifyBooksChanged();
}

function addStudentAccount(name) {
  const panel = document.createElement('details');
  panel.className = 'wordbook';
  panel.innerHTML = '<summary>내 단어장</summary><form><label>영어 <input name="word" class="field" required maxlength="100"></label> <label>뜻 <input name="meaning" class="field" maxlength="300"></label> <label>단어장 <select name="book"></select></label> <button>저장</button></form><div class="saved-account-words"></div>';
  const form = panel.querySelector('form');
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  const user = document.createElement('span');
  user.textContent = name + ' 학생 ';
  const signOut = document.createElement('button');
  signOut.textContent = '로그아웃';
  signOut.onclick = () => logout().catch(error => { status.textContent = error.message; });
  let refresh = 0;

  async function loadWords() {
    const request = ++refresh;
    const books = await accountRequest('reading-books');
    if (request !== refresh) return;
    const select = form.elements.book;
    const selected = select.value;
    select.replaceChildren(...books.map(book => new Option(book.name,book.name)));
    if (books.some(book => book.name === selected)) select.value = selected;
    const groups = books.map(book => {
      const group = document.createElement('section');
      const title = document.createElement('h3');
      title.textContent = book.name;
      const list = document.createElement('ul');
      for (const [word, meaning] of book.words) {
        const row = document.createElement('li');
        const remove = document.createElement('button');
        remove.type = 'button';
        remove.textContent = '삭제';
        remove.setAttribute('aria-label', word + ' 삭제');
        remove.onclick = async () => {
          try {
            await accountRequest('reading-books',{type:'remove',name:book.name,word:[word,meaning]});
            await loadWords();
            status.textContent = '단어를 삭제했습니다.';
          } catch (error) { status.textContent = error.message; }
        };
        row.append(word + (meaning ? ' · ' + meaning : '') + ' ', remove);
        list.append(row);
      }
      group.append(title,list);
      return group;
    });
    panel.querySelector('.saved-account-words').replaceChildren(...groups);
  }
  function refreshOpenBook() {
    if (panel.open) loadWords().catch(error => { status.textContent = error.message; });
  }
  panel.addEventListener('toggle', refreshOpenBook);
  window.addEventListener('midterm-books-changed', refreshOpenBook);
  window.addEventListener('message', event => {
    const frame = accountElement('content').querySelector('iframe');
    if (event.origin === location.origin && frame?.contentWindow === event.source && event.data === 'midterm-books-changed') refreshOpenBook();
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const {word,meaning,book} = Object.fromEntries(new FormData(form));
    try {
      await saveAccountWord(word,meaning,book || mainBook);
      form.elements.word.value = '';
      form.elements.meaning.value = '';
      status.textContent = '단어를 저장했습니다.';
    } catch (error) { status.textContent = error.message; }
  });
  panel.append(status);
  document.querySelector('header').append(user,signOut,panel);
  installWordCollector();
}

function installWordCollector() {
  const launcher = document.createElement('button');
  launcher.type = 'button';
  launcher.className = 'word-collector-launch';
  launcher.textContent = '단어 저장';
  const dialog = document.createElement('dialog');
  dialog.className = 'word-collector';
  dialog.innerHTML = '<form><p><label>영어 단어 또는 표현 <input name="term" maxlength="100" required></label></p><p><label>뜻 <input name="meaning" maxlength="300"></label></p><button type="submit">내 단어장에 저장</button> <button type="button">닫기</button><p role="status"></p></form>';
  const form = dialog.querySelector('form');
  const status = dialog.querySelector('[role=status]');
  let selected = '';
  document.addEventListener('selectionchange', () => {
    if (dialog.open) return;
    const selection = window.getSelection()?.toString().trim().replace(/\s+/g,' ');
    if (selection) selected = selection.length <= 100 ? selection : '';
  });
  const open = term => {
    form.reset();
    form.elements.term.value = term || selected;
    selected = '';
    status.textContent = '';
    if (!dialog.open) dialog.showModal();
  };
  launcher.onclick = () => open();
  document.addEventListener('midterm-select-word', event => { selected = event.detail; });
  window.addEventListener('message', event => {
    const frame = accountElement('content').querySelector('iframe');
    if (event.origin === location.origin && frame?.contentWindow === event.source && event.data?.type === 'midterm-word-selection' && typeof event.data.text === 'string' && event.data.text.length <= 100) selected = event.data.text;
  });
  form.querySelector('[type=button]').onclick = () => dialog.close();
  form.onsubmit = async event => {
    event.preventDefault();
    const submit = form.querySelector('[type=submit]');
    submit.disabled = true;
    try {
      await saveAccountWord(form.elements.term.value,form.elements.meaning.value);
      status.textContent = '단어장에 저장했습니다.';
    } catch (error) { status.textContent = error.message; }
    finally { submit.disabled = false; }
  };
  document.body.append(launcher,dialog);
}

function trackStudy(getCategory) {
  const tab = [...crypto.getRandomValues(new Uint32Array(4))].map(value => value.toString(16).padStart(8, '0')).join('');
  let lastCategory = null;
  let lastInput = Date.now();
  let pending = Promise.resolve();
  function send(force = false, hide = false) {
    const audio = document.querySelector('#audio');
    const active = Date.now() - lastInput < 120000 || (audio && !audio.paused && !audio.ended);
    const category = !hide && !document.hidden && document.hasFocus() && active
      ? getCategory() : null;
    if (category === lastCategory && (!force || category === null)) return;
    lastCategory = category;
    pending = pending.catch(() => {}).then(() => accountRequest('study', { category, tab }, { keepalive: true }));
    pending.catch(() => {});
  }
  const interact = () => {
    lastInput = Date.now();
    send();
  };
  for (const event of ['pointerdown', 'keydown', 'focus']) window.addEventListener(event, interact);
  document.addEventListener('play', interact, true);
  window.addEventListener('blur', () => send());
  document.addEventListener('visibilitychange', () => send());
  window.addEventListener('pagehide', () => send(false, true));
  window.addEventListener('message', event => {
    const frame = accountElement('content').querySelector('iframe');
    if (event.origin === location.origin && frame?.contentWindow === event.source && event.data === 'midterm-study-input') interact();
  });
  new MutationObserver(() => send()).observe(accountElement('content'), { childList: true });
  setInterval(() => send(true), 15000);
  send();
}
