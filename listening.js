// account.js 로 로그인한 학생이면 기록을 저장하고, 아니면 임시 저장으로 엽니다.
const guestMode = !window.midtermAccount && !document.querySelector('meta[name="midterm-account"]')?.content;
if (guestMode) {
  window.midtermGuestStorage = new Map();
  addEventListener('pagehide', () => window.midtermGuestStorage.clear());
  addEventListener('pageshow', event => {
    if (event.persisted) location.reload();
  });
}
const currentGrade = Number(document.documentElement.dataset.grade);
const $=id=>document.getElementById(id);let menu='듣기',level='고급',exam=null,q=1,answers=Array(17).fill(0),started=0,result=null,student='';
// 모의고사 > 초급에 보이는 초급 모의고사 회차 수 (mock/elementary/1 ~ N)
const ELEM_MOCK_ROUNDS = 30;
// 모의고사 > 중급에 보이는 중급 모의고사 회차 수 (mock/intermediate/1 ~ N)
const MID_MOCK_ROUNDS = 30;
// 미니모의고사 회차 수 (mini/1 ~ N). 교사용 해설 목록은 class/index.html 에 있어요
const MINI_MOCK_ROUNDS = 26;
// 말하기 페이지를 고칠 때마다 올려야 휴대폰에 저장된 예전 화면 대신 새 화면이 열려요
const SPEAKING_VERSION = 'v2-1';
let middleGrammarGrade = null;
let mockGrade = null;
function btn(text,fn,active=false,disabled=false){let b=document.createElement('button');b.textContent=text;b.onclick=fn;b.className=active?'active':'';b.disabled=disabled;return b}
function nav(id,items,selected,fn){$(id).replaceChildren(...items.map(x=>btn(x,()=>fn(x),x===selected)))}
function title(e){let [y,m]=e.date.split('-');return `${y}년 ${+m}월 Level ${currentGrade}${e.kind ? ' ' + e.kind : ''}`}
function leave(){if(exam&&!result&&answers.some(Boolean)&&!confirm('작성 중인 답안을 버리고 이동할까요?'))return false;document.querySelector('audio')?.pause();stopPronunciation();exam=null;return true}
const subjects = {
  '문법': ['Grammar','grammar'], '독해': ['Reading','reading'], '말하기': ['Speaking','speaking'],
  '쓰기': ['Writing','writing'], '듣기': ['Listening','listening'], '모의고사': ['Mock Tests','mock'], 'Voca': ['Voca','voca'],
  '미니모의고사': ['미니모의고사','mini']
};

function subjectFrame(content, frame) {
  const subject = subjects[menu][1];
  frame.addEventListener('load', () => {
    const page = frame.contentDocument;
    if (!page) return;
    page.documentElement.dataset.studyTheme = subject;
    if (page.getElementById('selfstudy-subject-theme')) return;
    const style = page.createElement('link');
    style.id = 'selfstudy-subject-theme';
    style.rel = 'stylesheet';
    style.href = new URL('../study-theme.css?v=706a252', location.href).href;
    page.head.append(style);
  });
  content.append(frame);
}
function render() {
  document.body.dataset.subject = subjects[menu][1];
  $('menu').replaceChildren(...Object.entries(subjects).map(([item,[label,theme]]) => {
    const tab = btn(label, () => {
    if (leave()) {
      if (item !== menu) {
        if (item === '독해' || item === '문법' || item === '모의고사' || item === 'Voca') level = null;
        else if (menu === '독해' || menu === '문법' || menu === '모의고사' || menu === 'Voca' || menu === '미니모의고사') level = '고급';
        middleGrammarGrade = null;
        mockGrade = null;
      }
      menu = item;
      render();
    }
    }, menu === item);
    tab.dataset.subject = theme;
    tab.setAttribute('aria-pressed', String(menu === item));
    return tab;
  }));
  const levels = menu === 'Voca' || menu === '독해' ? ['초급', '중급', '고급']
    : menu === '모의고사' ? ['초급', '중급', '고급'] : ['초급', '중급', '고급', '성인'];
  nav('levels', menu === '미니모의고사' ? [] : levels, level, item => {
    if (leave()) {
      if (level !== item) {
        middleGrammarGrade = null;
        mockGrade = null;
      }
      level = item;
      render();
    }
  });
  $('grades').replaceChildren();
  const content = $('content');
  content.replaceChildren();
  content.style.gridColumn = menu === '독해' || menu === '말하기' ? '1 / -1' : '';
  if (menu === '독해') {
    const heading = document.createElement('h2');
    heading.textContent = subjects[menu][0];
    content.append(heading);
    if (level === '초급' || level === '중급' || level === '고급') {
      const reading = document.createElement('iframe');
      const readingPath = '../reading/' + ({'고급':'advanced','중급':'intermediate','초급':'beginner'}[level]) + '/';
      reading.src = readingPath + '?embedded=1' + (guestMode ? '&mode=guest' : '');
      reading.title = level + ' 독해';
      reading.style.cssText = 'display:block;width:100%;height:80vh;border:0;border-radius:12px';
      subjectFrame(content, reading);
    } else {
      const message = document.createElement('p');
      message.textContent = level ? '학습 자료 준비 중' : '난이도를 선택하세요.';
      content.append(message);
    }
    return;
  }
  if (menu === 'Voca') {
    // Voca: 초급·고급 > Level 1·2·3 (voca/beginner/, voca/advanced/), 중급은 Level 없이 바로 열려요 (voca/intermediate/). 모두 30개씩 세트
    const heading = document.createElement('h2');
    heading.textContent = subjects[menu][0];
    content.append(heading);
    if (level === '초급') {
      for (const grade of [1, 2, 3]) {
        $('grades').append(btn('Level ' + grade, () => {
          if (middleGrammarGrade === grade) return;
          middleGrammarGrade = grade;
          render();
        }, middleGrammarGrade === grade));
      }
      if (middleGrammarGrade === 1 || middleGrammarGrade === 2 || middleGrammarGrade === 3) {
        const voca = document.createElement('iframe');
        voca.src = '../voca/beginner/index.html?level=' + middleGrammarGrade + (guestMode ? '&mode=guest' : '');
        voca.title = '초급 Level ' + middleGrammarGrade + ' Voca';
        voca.setAttribute('allow', 'autoplay');
        voca.style.cssText = 'display:block;width:100%;height:80vh;border:0;border-radius:12px';
        content.append(voca);
        return;
      }
    }
    if (level === '고급') {
      for (const grade of [1, 2, 3]) {
        $('grades').append(btn('Level ' + grade, () => {
          if (middleGrammarGrade === grade) return;
          middleGrammarGrade = grade;
          render();
        }, middleGrammarGrade === grade));
      }
    }
    if (level === '중급' || (level === '고급' && [1, 2, 3].includes(middleGrammarGrade))) {
      const voca = document.createElement('iframe');
      voca.src = level === '고급'
        ? '../voca/advanced/index.html?level=' + middleGrammarGrade + (guestMode ? '&mode=guest' : '')
        : '../voca/intermediate/index.html' + (guestMode ? '?mode=guest' : '');
      voca.title = level === '고급' ? '고급 Level ' + middleGrammarGrade + ' Voca' : level + ' Voca';
      voca.setAttribute('allow', 'autoplay');
      voca.style.cssText = 'display:block;width:100%;height:80vh;border:0;border-radius:12px';
      content.append(voca);
      return;
    }
    const message = document.createElement('p');
    message.textContent = level === null ? '학습 단계를 선택하세요.' : 'Level을 선택하세요.';
    content.append(message);
    return;
  }
  if (menu === '문법') {
    const heading = document.createElement('h2');
    heading.textContent = subjects[menu][0];
    content.append(heading);
    if (level === '중급') {
      for (const grade of [1, 2, 3]) {
        $('grades').append(btn('Level ' + grade, () => {
          if (middleGrammarGrade === grade) return;
          middleGrammarGrade = grade;
          render();
        }, middleGrammarGrade === grade));
      }
      if (middleGrammarGrade === 1 || middleGrammarGrade === 2 || middleGrammarGrade === 3) {
        const grammar = document.createElement('iframe');
        grammar.src = '../grammar/middle' + middleGrammarGrade + '/index.html';
        grammar.title = '중급 Level ' + middleGrammarGrade + ' 문법';
        grammar.setAttribute('allow', 'autoplay');
        grammar.style.cssText = 'display:block;width:100%;height:80vh;border:0;border-radius:12px';
        subjectFrame(content, grammar);
        return;
      }
    }
    if (level === '고급') {
      const grammar = document.createElement('iframe');
      grammar.src = '../grammar/high/index.html';
      grammar.title = '고급 문법';
      grammar.setAttribute('allow', 'autoplay');
      grammar.style.cssText = 'display:block;width:100%;height:80vh;border:0;border-radius:12px';
      subjectFrame(content, grammar);
      return;
    }
    const message = document.createElement('p');
    message.textContent = level === null ? '학습 단계를 선택하세요.'
      : level === '중급' && middleGrammarGrade === null ? 'Level을 선택하세요.' : '학습 자료 준비 중';
    content.append(message);
    return;
  }
  if (menu === '모의고사') {
    const heading = document.createElement('h2');
    heading.textContent = subjects[menu][0];
    content.append(heading);
    if (level === '고급') {
      for (const grade of [1, 2, 3]) {
        $('grades').append(btn('Level ' + grade, () => {
          if (mockGrade === grade) return;
          mockGrade = grade;
          render();
        }, mockGrade === grade));
      }
    }
    if (level === '초급' || level === '중급') {
      const total = level === '초급' ? ELEM_MOCK_ROUNDS : MID_MOCK_ROUNDS;
      const folder = level === '초급' ? 'elementary' : 'intermediate';
      const rounds = Array.from({ length: total }, (_, i) => i + 1);
      if (!rounds.includes(mockGrade)) mockGrade = rounds[0];
      for (const round of rounds) {
        $('grades').append(btn(level + ' ' + round + '회', () => {
          if (mockGrade === round) return;
          mockGrade = round;
          render();
        }, mockGrade === round));
      }
      const mock = document.createElement('iframe');
      mock.src = '../mock/' + folder + '/' + mockGrade + '/index.html' + (guestMode ? '?mode=guest' : '');
      mock.title = level + ' 모의고사 ' + mockGrade + '회';
      mock.style.cssText = 'display:block;width:100%;height:80vh;border:0;border-radius:12px';
      subjectFrame(content, mock);
      return;
    }
    const message = document.createElement('p');
    message.textContent = level === null ? '학습 단계를 선택하세요.'
      : level === '고급' && mockGrade === null ? 'Level을 선택하세요.'
      : (level === '고급' ? '고급 Level ' + mockGrade + ' ' : level + ' ') + '모의고사 준비 중';
    content.append(message);
    return;
  }
  if (menu === '미니모의고사') {
    // 고2 미니 모의고사 (mini/index.html?round=). 난이도 없이 회차만 고릅니다
    const heading = document.createElement('h2');
    heading.textContent = subjects[menu][0];
    content.append(heading);
    if (!(mockGrade >= 1 && mockGrade <= MINI_MOCK_ROUNDS)) mockGrade = 1;
    for (let round = 1; round <= MINI_MOCK_ROUNDS; round++) {
      $('grades').append(btn('고2 ' + round + '회', () => {
        if (mockGrade === round) return;
        mockGrade = round;
        render();
      }, mockGrade === round));
    }
    const mini = document.createElement('iframe');
    mini.src = '../mini/index.html?round=' + mockGrade + (guestMode ? '&mode=guest' : '');
    mini.title = '고2 미니 모의고사 ' + mockGrade + '회';
    mini.style.cssText = 'display:block;width:100%;height:80vh;border:0;border-radius:12px';
    content.append(mini);
    return;
  }
  if (menu === '말하기') {
    const heading = document.createElement('h2');
    heading.textContent = subjects[menu][0];
    content.append(heading);
    if (level === '초급' || level === '중급' || level === '고급') {
      const speaking = document.createElement('iframe');
      speaking.src = '../speaking/index.html?v=' + SPEAKING_VERSION + '&embedded=1&level=' + encodeURIComponent(level);
      speaking.title = level + ' 말하기';
      speaking.allow = 'autoplay';
      speaking.style.cssText = 'display:block;width:100%;height:80vh;border:0;border-radius:12px';
      subjectFrame(content, speaking);
    } else {
      const message = document.createElement('p');
      message.textContent = level ? level + ' 말하기 준비 중' : '학습 단계를 선택하세요.';
      content.append(message);
    }
    return;
  }
  if (menu === '쓰기' && level === '중급') {
    const heading = document.createElement('h2');
    heading.textContent = subjects[menu][0];
    content.append(heading);
    for (const grade of [1, 2, 3]) {
      $('grades').append(btn('Level ' + grade, () => {
        if (middleGrammarGrade === grade) return;
        middleGrammarGrade = grade;
        render();
      }, middleGrammarGrade === grade));
    }
    if (middleGrammarGrade === 2 || middleGrammarGrade === 3) {
      const writing = document.createElement('iframe');
      writing.src = '../grammar/middle' + middleGrammarGrade + '-writing/index.html';
      writing.title = '중급 Level ' + middleGrammarGrade + ' 영작';
      writing.setAttribute('allow', 'autoplay');
      writing.style.cssText = 'display:block;width:100%;height:80vh;border:0;border-radius:12px';
      subjectFrame(content, writing);
      return;
    }
    const message = document.createElement('p');
    message.textContent = middleGrammarGrade === null ? 'Level을 선택하세요.' : '학습 자료 준비 중';
    content.append(message);
    return;
  }
  if (menu === '쓰기' && level === '고급') {
    const heading = document.createElement('h2');
    heading.textContent = subjects[menu][0];
    content.append(heading);
    const writing = document.createElement('iframe');
    writing.src = '../grammar/high-writing/index.html';
    writing.title = '고급 영작';
    writing.setAttribute('allow', 'autoplay');
    writing.style.cssText = 'display:block;width:100%;height:80vh;border:0;border-radius:12px';
    subjectFrame(content, writing);
    return;
  }
  if (menu !== '듣기' || level !== '고급') {
    content.textContent = '학습 자료 준비 중';
    return;
  }
  for (const grade of [1, 2, 3]) {
    $('grades').append(btn('Level ' + grade, () => {
      if (leave()) {
        if (grade !== currentGrade) location.href = '../grade' + grade + '/index.html';
        else render();
      }
    }, grade === currentGrade));
  }
  if (exam) {
    openExam();
    return;
  }

  const list = document.createElement('article');
  list.innerHTML = `<h2>고급 Level ${currentGrade} 영어 듣기평가</h2>
    <p class="muted">시험 연도와 월을 선택하세요. 총 ${EXAMS.length}회 · 각 17문항</p>`;
  content.append(list);
  const years = [...new Set(EXAMS.map(item => item.date.slice(0, 4)))].reverse();
  for (const year of years) {
    const heading = document.createElement('h3');
    heading.textContent = year + '년';
    const rounds = document.createElement('div');
    rounds.className = 'year';
    for (const item of EXAMS.filter(item => item.date.startsWith(year))) {
      const round = btn(+item.date.slice(5) + '월', () => {
        exam = item;
        q = 1;
        answers = Array(17).fill(0);
        result = null;
        started = Date.now();
        openExam();
      });
      const detail = document.createElement('small');
      detail.textContent = item.kind || '듣기 17문항';
      round.append(detail);
      rounds.append(round);
    }
    list.append(heading, rounds);
  }
}
function fileLinks(target,kinds){for(let [k,label,ext] of kinds){let a=document.createElement('a');a.href=`media/${k}/${exam.id}-${k}.${ext}`;a.download='';a.textContent=label;target.append(a)}}
function openExam(){stopPronunciation();let c=$('content');c.replaceChildren();let head=document.createElement('article');head.innerHTML='<div class="examhead"><div><h2>'+title(exam)+' 영어 듣기평가</h2><span class="muted">17문항 · 37점 만점</span></div><button id="back">시험 목록</button></div><label>학생 이름 <input class="field" id="student" placeholder="이름 입력" maxlength="40"></label>';c.append(head);$('student').value=student;$('student').readOnly = !!window.midtermAccount; $('student').oninput=e=>student=e.target.value;$('back').onclick=()=>{if(leave())render()};let p=document.createElement('article');p.className='player';p.innerHTML='<h3>듣기 음원</h3><audio id="audio" controls preload="metadata" playsinline></audio><div class="controls" id="audioControls"></div><div class="speed" id="speed"></div><div class="links" id="files"></div><div class="muted" id="audioError"></div>';c.append(p);let a=$('audio');a.src=`media/audio/${exam.id}-audio.mp3`;a.onerror=()=>{$('audioError').textContent='음원 파일을 찾을 수 없습니다. 원본 압축을 연결했는지 확인하세요.'};$('audioControls').append(btn('◀ 2초 뒤로',()=>seek(a,-2)),btn('재생 / 일시 정지',()=>{if(a.paused)a.play().catch(()=>{});else a.pause()}),btn('2초 앞으로 ▶',()=>seek(a,2)));let speed=$('speed');speed.append('재생 속도 ');for(let v of [.5,.75,1,1.25,1.5,1.75,2])speed.append(btn(v+'배',()=>{a.playbackRate=v;[...speed.querySelectorAll('button')].forEach(b=>b.classList.toggle('active',b.textContent===v+'배'))},v===1));fileLinks($('files'),[['audio','MP3 다운로드','mp3'],['exam','시험지 다운로드','pdf']]);let test=document.createElement('article');test.id='test';test.innerHTML='<div class="topline"><h3>실전 문제 풀이</h3><span id="count"></span></div><div class="progress"><span id="progress"></span></div><div class="qnav" id="qnav"></div><div class="question" id="question"></div><div class="qfooter"><button id="prev">이전 문제</button><button id="next">다음 문제</button></div><div style="margin-top:20px"><button class="primary" id="submit" style="width:100%">시험 제출 및 자동 채점</button></div>';c.append(test);$('prev').onclick=()=>{if(q>1){q--;showQ()}};$('next').onclick=()=>{if(q<17){q++;showQ()}};$('submit').onclick=submit;showQ()}
function showQ(){let count=answers.filter(Boolean).length;$('count').textContent=count+' / 17 완료';$('progress').style.width=count/17*100+'%';$('qnav').replaceChildren();for(let n=1;n<=17;n++){let b=btn(n+(answers[n-1]?' ✓':''),()=>{q=n;showQ()},q===n);if(answers[n-1])b.classList.add('done');$('qnav').append(b)}let box=$('question');box.replaceChildren();let h=document.createElement('h3');h.textContent=q+'번 · '+exam.points[q-1]+'점';box.append(h);let img=document.createElement('img');img.src=`questions/${exam.id}-${q}.png`;img.alt=q+'번 실제 시험 문제';box.append(img);let opts=document.createElement('div');opts.className='choices';for(let n=1;n<=5;n++)opts.append(btn('①②③④⑤'[n-1],()=>{answers[q-1]=n;showQ()},answers[q-1]===n));box.append(opts);$('prev').disabled=q===1;$('next').disabled=q===17}
function submit(){if(!student.trim()){alert('결과지에 표시할 학생 이름을 입력하세요.');$('student').focus();return}let missing=answers.filter(x=>!x).length;if(!confirm(missing?`미응답 ${missing}문항이 있습니다. 제출하시겠습니까?`:'답안을 제출하고 채점할까요?'))return;document.querySelector('audio')?.pause();result={name:student.trim(),title:title(exam),date:new Date().toLocaleString('ko-KR'),elapsed:Math.floor((Date.now()-started)/1000),rows:answers.map((v,i)=>({n:i+1,v,k:exam.key[i],p:exam.points[i],ok:v===exam.key[i]}))};result.correct=result.rows.filter(r=>r.ok).length;result.score=result.rows.reduce((s,r)=>s+(r.ok?r.p:0),0);showResult()}
function showResult(){let t=$('test');t.replaceChildren();let h=document.createElement('h2');h.textContent='채점 결과';t.append(h);let nm=document.createElement('p');nm.textContent=result.name+' · '+result.title+' · '+result.date;t.append(nm);let score=document.createElement('div');score.className='score';score.textContent=result.score+' / 37점';t.append(score);let desc=document.createElement('p');desc.textContent=`정답 ${result.correct}개 · 오답/미응답 ${17-result.correct}개 · 정답률 ${Math.round(result.correct/17*100)}% · 소요 ${Math.floor(result.elapsed/60)}분 ${result.elapsed%60}초`;t.append(desc);let table=document.createElement('div');table.innerHTML='<div class="resultrow"><b>번호</b><b>내 답</b><b>정답</b><b>결과</b></div>';for(let r of result.rows){let row=document.createElement('div');row.className='resultrow';for(let v of [r.n,r.v||'미응답',r.k,r.ok?'정답':'오답']){let s=document.createElement('span');s.textContent=v;row.append(s)}row.lastChild.className=r.ok?'good':'bad';table.append(row)}t.append(table);let b=document.createElement('div');b.className='resultbuttons';b.style.marginTop='16px';b.append(btn('결과 이미지 저장',saveResult),btn('선생님께 결과 공유',shareResult),btn('다시 시험 보기',()=>{if(confirm('새 시험을 시작할까요?')){answers=Array(17).fill(0);result=null;q=1;started=Date.now();openExam()}}));t.append(b);let note=document.createElement('p');note.className='notice';note.textContent='공유 버튼은 지원되는 기기에서 카카오톡 등 공유 앱 선택 화면을 엽니다. 지원하지 않는 경우 이미지 저장 후 선생님께 직접 전송하세요.';t.append(note);let links=document.createElement('div');links.className='links';fileLinks(links,[['answers','정답지 다운로드','pdf'],['listening','대본 다운로드','pdf']]);t.append(links);let s=document.createElement('article');s.innerHTML='<h2>대본 및 오답 학습</h2><p class="muted">빈칸을 누르면 정답 발음을 들을 수 있습니다. 영어를 입력한 뒤 정답을 확인하세요.</p><div class="controls" id="qs"></div><div id="sentences"></div>';$('content').append(s);Object.keys(exam.questions).forEach(k=>$('qs').append(btn(k==='16'?'16~17번':k+'번',()=>show(exam,k))));show(exam,Object.keys(exam.questions)[0]);t.scrollIntoView({behavior:'smooth',block:'start'})}
function resultCanvas(){let c=document.createElement('canvas');c.width=1000;c.height=1540;let x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.fillStyle='#142b48';x.fillRect(0,0,1000,180);x.fillStyle='#fff';x.font='bold 36px sans-serif';x.fillText('ENGLISH STUDY CENTER',55,65);x.font='28px sans-serif';x.fillText(result.title+' 영어 듣기평가 결과',55,125);x.fillStyle='#172b45';x.font='bold 35px sans-serif';x.fillText(result.name.slice(0,25),55,240);x.font='24px sans-serif';x.fillText(result.date,55,285);x.font='bold 66px sans-serif';x.fillText(result.score+' / 37점',55,380);x.font='26px sans-serif';x.fillText(`정답 ${result.correct}/17 · 정답률 ${Math.round(result.correct/17*100)}% · 소요 ${Math.floor(result.elapsed/60)}분 ${result.elapsed%60}초`,55,435);let cols=[100,325,550,790];x.fillStyle='#eaf1f8';x.fillRect(55,480,890,52);x.fillStyle='#172b45';x.font='bold 26px sans-serif';['번호','내 답','정답','결과'].forEach((v,i)=>x.fillText(v,cols[i],515));result.rows.forEach((r,i)=>{let y=550+i*50;if(i%2===0){x.fillStyle='#f5f7fa';x.fillRect(55,y-15,890,50)}x.font='26px sans-serif';[r.n,r.v||'미응답',r.k,r.ok?'정답':'오답'].forEach((v,j)=>{x.fillStyle=j===3?(r.ok?'#167347':'#b42318'):'#172b45';x.fillText(String(v),cols[j],y+19)})});x.fillStyle='#66798d';x.font='22px sans-serif';x.fillText('학생용 학습 결과 · 듣기 17문항',55,1480);return c}
function saveResult(){let a=document.createElement('a');a.download=`${exam.date}-듣기결과.png`;a.href=resultCanvas().toDataURL('image/png');a.click()}
async function shareResult(){const image=resultCanvas().toDataURL('image/png');const bytes=Uint8Array.from(atob(image.split(',')[1]),c=>c.charCodeAt(0));let file=new File([bytes],`${exam.date}-듣기결과.png`,{type:'image/png'});try{if(navigator.canShare?.({files:[file]})){await navigator.share({files:[file],title:'영어 듣기평가 결과'});return}}catch(e){if(e.name==='AbortError')return}saveResult();alert('결과 이미지가 저장됩니다. 카카오톡 등에서 선생님께 첨부해 보내세요.')}
const stop=new Set('about after again also always another because before being could every first found going great hello here into just know like many more most much must never only other really right said same school should some still such take than that their them then there these they thing think this those through time today very want well were what when where which while will with would your students everyone thank please'.split(' '));
function spokenWords(text) {
  return text.matchAll(/[A-Za-z]+(?:[’'-][A-Za-z]+)*/g);
}
function normalizeWord(text) {
  return text.toLowerCase().replaceAll('’', "'");
}
function wordPronunciationPath(text) {
  return 'words/' + normalizeWord(text).replaceAll("'", '_') + '.mp3';
}
function sentencePronunciationPath(examId, question, index) {
  return `sentences/${examId}/${question}-${index + 1}.mp3`;
}
function blanks(text) {
  return [...spokenWords(text)]
    .filter(([word]) => word.replace(/[’']/g, '').length >= 5 && word[0] === word[0].toLowerCase()
      && !stop.has(normalizeWord(word)))
    .sort((a, b) => b[0].length - a[0].length)
    .slice(0, text.length > 95 ? 2 : 1)
    .sort((a, b) => a.index - b.index);
}
function seek(audio, seconds){
  if (Number.isFinite(audio.duration)) audio.currentTime = Math.max(0, Math.min(audio.duration, audio.currentTime + seconds));
}
const pronunciationBase = new URL('media/pronunciation/us-english/', document.currentScript.src);
let pronunciationAudio;

function stopPronunciation() {
  const previous = pronunciationAudio;
  pronunciationAudio = null;
  previous?.pause();
}

function playPronunciation(path) {
  stopPronunciation();
  const status = $('pronunciationStatus');
  status.textContent = '';
  const audio = new Audio(new URL(path, pronunciationBase));
  pronunciationAudio = audio;
  const reportError = () => {
    if (pronunciationAudio !== audio) return;
    stopPronunciation();
    status.textContent = '발음을 재생하지 못했습니다. 다시 눌러 시도해 주세요.';
  };
  audio.addEventListener('error', reportError, { once: true });
  // Call play directly from the click or key event so mobile browsers permit playback.
  audio.play()?.catch(reportError);
}
function translate(r,el){el.hidden=!el.hidden;if(!el.hidden)el.textContent=r.ko||'직접 작성한 한국어 해석이 아직 등록되지 않았습니다.'}
function appendSpokenWords(line, text) {
  let position = 0;
  for (const word of spokenWords(text)) {
    line.append(text.slice(position, word.index));
    const control = btn(word[0], event => {
      event.stopPropagation();
      playPronunciation(wordPronunciationPath(word[0]));
    });
    control.className = 'spoken-word';
    control.setAttribute('aria-label', word[0] + ' 발음');
    line.append(control);
    position = word.index + word[0].length;
  }
  line.append(text.slice(position));
}

function appendDictationBlank(line, answer, number) {
  const group = document.createElement('span');
  group.className = 'dictation-blank';
  const input = document.createElement('input');
  input.type = 'text';
  input.lang = 'en';
  input.autocomplete = 'off';
  input.autocapitalize = 'off';
  input.spellcheck = false;
  input.className = 'blank';
  input.placeholder = '______';
  input.setAttribute('aria-label', '빈칸 ' + number);
  const feedback = document.createElement('span');
  feedback.className = 'blank-feedback';
  feedback.setAttribute('role', 'status');
  const check = event => {
    event.stopPropagation();
    const typed = input.value.trim();
    // 빈칸에 정답이 바로 채워지므로 '정답은 …' 문구는 따로 보여 주지 않음
    feedback.textContent = normalizeWord(typed) === normalizeWord(answer) ? '정답' : '';
    input.value = answer;
    playPronunciation(wordPronunciationPath(answer));
  };
  input.addEventListener('click', event => {
    event.stopPropagation();
    playPronunciation(wordPronunciationPath(answer));
  });
  input.addEventListener('keydown', event => {
    if (event.key === 'Enter') check(event);
  });
  input.addEventListener('input', () => { feedback.textContent = ''; });
  const reveal = btn('정답 확인', check);
  group.append(input, reveal, feedback);
  line.append(group);
}

function show(examData, question) {
  stopPronunciation();
  const box = $('sentences');
  box.replaceChildren();
  const activeLabel = question === '16' ? '16~17번' : question + '번';
  for (const button of $('qs').children) {
    button.classList.toggle('active', button.textContent === activeLabel);
  }
  box.append(btn('빈칸 다시 가리기', () => show(examData, question)));
  const pronunciationStatus = document.createElement('div');
  pronunciationStatus.id = 'pronunciationStatus';
  pronunciationStatus.setAttribute('role', 'status');
  box.append(pronunciationStatus);

  for (const [rowIndex, row] of examData.questions[question].entries()) {
    const sentence = document.createElement('div');
    sentence.className = 'sentence';
    sentence.tabIndex = 0;
    const line = document.createElement('div');
    line.lang = 'en';
    const korean = document.createElement('div');
    korean.className = 'ko';
    korean.hidden = true;
    const actions = document.createElement('div');
    actions.className = 'sentence-actions';
    const toggleTranslation = () => {
      translate(row, korean);
      translation.setAttribute('aria-expanded', String(!korean.hidden));
    };
    const translation = btn('한글 해석', event => {
      event.stopPropagation();
      toggleTranslation();
    });
    translation.setAttribute('aria-expanded', 'false');
    const listen = btn('문장 듣기', event => {
      event.stopPropagation();
      playPronunciation(sentencePronunciationPath(examData.id, question, rowIndex));
    });
    actions.append(listen, translation);

    if (row.speaker) line.append(row.speaker + ': ');
    let position = 0;
    blanks(row.text).forEach((match, index) => {
      appendSpokenWords(line, row.text.slice(position, match.index));
      appendDictationBlank(line, match[0], index + 1);
      position = match.index + match[0].length;
    });
    appendSpokenWords(line, row.text.slice(position));
    sentence.append(line, actions, korean);
    sentence.onclick = toggleTranslation;
    sentence.onkeydown = event => {
      if (event.target === sentence && ['Enter', ' '].includes(event.key)) {
        event.preventDefault();
        toggleTranslation();
      }
    };
    box.append(sentence);
  }
}
// 맨 위 ENGLISH STUDY CENTER 제목을 누르면 문법 메뉴로 이동
const homeTitle = document.querySelector('header h1');
if (homeTitle) {
  homeTitle.style.cursor = 'pointer';
  homeTitle.title = '문법으로 이동';
  homeTitle.onclick = () => {
    if (!leave()) return;
    menu = '문법';
    level = null;
    middleGrammarGrade = null;
    mockGrade = null;
    render();
  };
}
// 로그인한 학생은 서버의 학습 기록을 받아온 뒤에 화면을 그립니다(account.js).
async function startLearning() {
  if (window.midtermReady) await window.midtermReady;
  student = window.midtermAccount || '';
  render();
}
startLearning().catch(error => { $('content').textContent = error.message; });
