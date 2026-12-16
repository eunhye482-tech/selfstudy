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

function addStudentAccount(name) {
  const panel = document.createElement('details');
  panel.className = 'wordbook';
  panel.innerHTML = `<summary>내 단어장</summary>
    <form><label>저장할 단어 <input name="word" class="field" required maxlength="100"></label> <button>저장</button></form>
    <ul></ul>`;
  const form = panel.querySelector('form');
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  const user = document.createElement('span');
  user.textContent = name + ' 학생 ';
  const signOut = document.createElement('button');
  signOut.textContent = '로그아웃';
  signOut.onclick = () => logout().catch(error => { status.textContent = error.message; });

  async function loadWords() {
    const words = await accountRequest('words');
    const items = words.map(word => {
      const row = document.createElement('li');
      const remove = document.createElement('button');
      remove.textContent = '삭제';
      remove.setAttribute('aria-label', word + ' 삭제');
      remove.onclick = () => changeWord({ word, remove: true });
      row.append(word + ' ', remove);
      return row;
    });
    panel.querySelector('ul').replaceChildren(...items);
  }
  async function changeWord(data) {
    try {
      await accountRequest('words', data);
      await loadWords();
      status.textContent = data.remove ? '단어를 삭제했습니다.' : '단어를 저장했습니다.';
    } catch (error) {
      status.textContent = error.message;
    }
  }
  panel.addEventListener('toggle', () => {
    if (panel.open) loadWords().catch(error => { status.textContent = error.message; });
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    await changeWord({ word: new FormData(form).get('word') });
  });
  panel.append(status);
  document.querySelector('header').append(user, signOut, panel);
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
