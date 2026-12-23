const byId = id => document.getElementById(id);
const guestMode = new URLSearchParams(location.search).get('mode') === 'guest';
const accountScope = document.querySelector('meta[name="midterm-account"]')?.content;
const keyPrefix = accountScope ? 'reading4:student:' + accountScope : 'reading4';
// 초급은 /4/, 중급은 /4/intermediate/ 페이지에서 같은 app.js를 써요. 단어장은 함께 쓰고 학습 기록은 따로 저장해요.
const readingLevel = window.readingLevel || 'beginner';
const levelSuffix = readingLevel === 'beginner' ? '' : ':' + readingLevel;
const dataBase = window.readingDataBase || 'data/';
const audioBase = window.readingAudioBase || 'audio/';
let temporaryStorage = new Map();
if (guestMode && window.parent !== window) {
  try {
    temporaryStorage = window.parent.midtermGuestStorage ?? temporaryStorage;
  } catch {}
}
const keys = {
  books:keyPrefix + ':books',
  progress:keyPrefix + ':progress' + levelSuffix,
  resume:keyPrefix + ':resume' + levelSuffix
};
const skillNames = ['주제 찾기','문장 의미 추론'];
const sets = new Map(readingIndex.map(set => [set.id,set]));
const passages = readingIndex.flatMap(set => set.items.map(([number]) => set.id + '/' + number));
const passageLabels = new Map(readingIndex.flatMap(set => set.items.map(([number,label]) => [set.id + '/' + number,readingLevel === 'advanced' ? label : null])));
passages.forEach((key,index) => { if (!passageLabels.get(key)) passageLabels.set(key,'지문 ' + (index + 1)); });
function buildPassageRanges() {
  if (readingLevel === 'advanced') {
    return [
      ['3~7강', ['3강','4강','5강','6강','7강']],
      ['8~12강', ['8강','9강','10강','11강','12강']],
      ['Mini Test 1·2·3', ['Mini Test 1','Mini Test 2','Mini Test 3']]
    ].map(([label,lessons]) => ({
      label,
      keys: readingIndex.filter(group => lessons.includes(group.label))
        .flatMap(group => group.items.map(([number]) => group.id + '/' + number))
    }));
  }
  const ranges = [];
  for (let first = 0; first < passages.length; first += 50) {
    const keys = passages.slice(first,first + 50);
    ranges.push({label:(first + 1) + '–' + (first + keys.length),keys});
  }
  return ranges;
}
const passageRanges = buildPassageRanges();
const passageRangeButtons = [];
const loadedSets = new Map();
window.readingSets = window.advancedReadingSets || {};
let books = read(keys.books,[{name:'기본 단어장',words:[]}]);
let progress = read(keys.progress,{});
let selectedBook = 0;
let selectedWord;
let lastWordButton;
let noticeTimer;
let loadVersion = 0;
let playbackRequest = 0;
let activeKey = '';
let activeUntil = 0;
let lastTick = performance.now();
let level = readingLevel;

function read(key,fallback) {
  try { return JSON.parse(guestMode ? temporaryStorage.get(key) : localStorage.getItem(key)) || fallback; }
  catch { return fallback; }
}

function store(key,value) {
  try {
    const saved = JSON.stringify(value);
    if (guestMode) temporaryStorage.set(key,saved);
    else localStorage.setItem(key,saved);
    return true;
  } catch {
    notify('이 브라우저에 학습 기록을 저장하지 못했어요.');
    return false;
  }
}

function notify(message) {
  byId('status').textContent = message;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => { byId('status').textContent = ''; },3500);
}

function element(tag,className,text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function replace(node,...children) {
  node.textContent = '';
  node.append(...children);
}

function options(id,values,pick) {
  const select = byId(id);
  const previous = String(pick === undefined ? select.value : pick);
  replace(select,...values.map(([name,value]) => new Option(name,value)));
  if (values.some(([,value]) => String(value) === previous)) select.value = previous;
}

function selectPassageRange(rangeIndex,pick) {
  const keysInRange = passageRanges[rangeIndex].keys;
  options('passage',keysInRange.map(key => [passageLabels.get(key),key]),pick || keysInRange[0]);
  passageRangeButtons.forEach((button,index) => {
    button.setAttribute('aria-pressed',String(index === rangeIndex));
  });
}

function mountPassageRanges() {
  const rangeNav = element('nav','passage-ranges');
  const advanced = readingLevel === 'advanced';
  rangeNav.setAttribute('aria-label',advanced ? '강 및 문항 범위' : '지문 번호 범위');
  if (advanced) rangeNav.style.gridTemplateColumns = '1fr 1fr 1.65fr';
  for (const {label} of passageRanges) {
    const rangeIndex = passageRangeButtons.length;
    const button = element('button','',label);
    if (advanced) button.style.whiteSpace = 'normal';
    button.type = 'button';
    button.setAttribute('aria-controls','passage');
    button.onclick = () => {
      if (button.getAttribute('aria-pressed') === 'true') return;
      selectPassageRange(rangeIndex);
      openPassage();
    };
    passageRangeButtons.push(button);
    rangeNav.append(button);
  }
  byId('passage').closest('.library').before(rangeNav);
  selectPassageRange(0);
}

function loadSet(id) {
  if (window.readingSets[id]) return Promise.resolve(window.readingSets[id]);
  if (!loadedSets.has(id)) {
    const pending = new Promise((resolve,reject) => {
      const script = element('script');
      script.src = dataBase + id + '.js?v=1';
      script.onload = () => {
        script.remove();
        if (window.readingSets[id]) resolve(window.readingSets[id]);
        else reject(new Error('Missing data'));
      };
      script.onerror = () => {
        script.remove();
        reject(new Error('Failed to load reading'));
      };
      document.head.append(script);
    }).catch(error => {
      loadedSets.delete(id);
      throw error;
    });
    loadedSets.set(id,pending);
  }
  return loadedSets.get(id);
}

function bookmark() {
  const mark = read(keys.resume,null);
  const button = byId('resume');
  button.hidden = !mark || !passageLabels.has(mark.group + '/' + mark.number);
}

async function openPassage(remember = true) {
  captureTime();
  activeKey = '';
  activeUntil = 0;
  closeWord();
  stopAudio();
  const version = ++loadVersion;
  const [group,selectedNumber] = byId('passage').value.split('/');
  const number = Number(selectedNumber);
  const message = byId('loading');
  byId('reading').hidden = true;
  byId('retry').hidden = true;
  message.hidden = false;
  message.textContent = '지문을 불러오는 중이에요.';
  try {
    const readings = await loadSet(group);
    if (version !== loadVersion) return;
    const passage = readings.find(item => item.number === number);
    if (!passage) throw new Error('Missing passage');
    const key = group + '/' + number;
    if (remember) {
      store(keys.resume,{group,number});
      bookmark();
    }
    renderPassage(passage,key);
    activeKey = key;
    message.hidden = true;
    byId('reading').hidden = false;
  } catch {
    if (version !== loadVersion) return;
    message.textContent = '지문을 불러오지 못했어요.';
    byId('retry').hidden = false;
  }
}

function showLevel(next) {
  captureTime();
  activeUntil = 0;
  if (['beginner','intermediate','advanced'].includes(next) && next !== readingLevel) {
    const page = '../' + next + '/' + location.search;
    if (window.parent !== window) window.parent.postMessage({type:'midterm-reading-level',level:next}, location.origin);
    location.href = page;
    return;
  }
  level = next;
  const isBeginner = next === readingLevel;
  byId('beginner').hidden = !isBeginner;
  byId('levelStatus').hidden = isBeginner;
  byId('levelStatus').textContent = '고급 자료를 준비 중이에요.';
  Array.prototype.forEach.call(byId('levels').querySelectorAll('button'),button => {
    button.setAttribute('aria-pressed',String(button.dataset.level === next));
  });
  if (!isBeginner) {
    closeWord();
    stopAudio();
  }
}

function showSection(section) {
  captureTime();
  activeUntil = 0;
  stopAudio();
  closeWord();
  for (const [panel,tab] of [['study','studyTab'],['books','bookTab'],['report','reportTab']]) {
    byId(panel).hidden = panel !== section;
    byId(tab).setAttribute('aria-pressed',String(panel === section));
  }
  if (section === 'books') renderBooks();
  if (section === 'report') renderDashboard();
  window.scrollTo(0,0);
}

const player = byId('audioPlayer');

const speech = window.speechSynthesis;
let cancelVoiceWait;
let resetPassageAudio;
speech?.getVoices();

function stopAudio() {
  playbackRequest++;
  player.onended = null;
  resetPassageAudio?.();
  player.pause();
  cancelVoiceWait?.();
  if (speech?.speaking || speech?.pending) speech.cancel();
  player.hidden = true;
}

function speakEnglish(text,rate = 0.9) {
  if (!speech || !('SpeechSynthesisUtterance' in window)) {
    notify('이 브라우저에서 영어 음성을 재생할 수 없어요.');
    return;
  }

  const request = playbackRequest;
  const selectVoice = () => {
    const english = speech.getVoices().filter(voice => /^en(?:[-_]|$)/i.test(voice.lang));
    return english.find(voice => /^en[-_]US$/i.test(voice.lang)) || english[0];
  };
  const play = voice => {
    if (request !== playbackRequest) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = voice;
    utterance.lang = voice.lang.replace(/_/g,'-');
    utterance.rate = rate;
    utterance.onerror = () => {
      if (request === playbackRequest) notify('영어 음성을 재생할 수 없어요. 기기의 영어 음성 설정을 확인해 주세요.');
    };
    speech.speak(utterance);
  };

  const voice = selectVoice();
  if (voice) {
    play(voice);
    return;
  }

  const onVoicesChanged = () => {
    const available = selectVoice();
    if (!available) return;
    cancelVoiceWait();
    play(available);
  };
  const timer = setTimeout(() => {
    cancelVoiceWait();
    notify('영어 음성이 없어요. 기기 설정에서 영어 음성을 추가해 주세요.');
  },1000);
  cancelVoiceWait = () => {
    clearTimeout(timer);
    speech.removeEventListener('voiceschanged',onVoicesChanged);
    cancelVoiceWait = undefined;
  };
  speech.addEventListener('voiceschanged',onVoicesChanged);
}

function speak(id,text = '',rate = 1) {
  stopAudio();
  if (!id && text) {
    speakEnglish(text,rate < 1 ? rate : undefined);
    return;
  }
  const request = playbackRequest;
  const offerPlayer = () => {
    if (request !== playbackRequest) return;
    player.hidden = false;
    notify('영어 음성이 시작되지 않았어요. 플레이어에서 재생을 눌러 주세요.');
  };
  player.onerror = () => {
    if (player.error) offerPlayer();
  };
  player.src = typeof id === 'string' && /^\/2\/audio\/\d+\.mp3$/.test(id)
    ? id : audioBase + Math.floor((id - 1) / 512) + '/' + id + '.mp3';
  // 전체 지문 등과 같은 재생기라서 매번 속도를 다시 정해요.
  player.defaultPlaybackRate = player.playbackRate = rate;
  const playback = player.play();
  if (playback) playback.catch(error => {
    if (error.name !== 'AbortError') offerPlayer();
  });
}

// 전체 지문 듣기: 문장 음성을 차례로 이어서 재생해요.
function passageAudioButton(sentences,spans) {
  const button = element('button','passage-audio');
  button.type = 'button';
  let playing = false;
  const show = () => { button.textContent = playing ? '■ 멈추기' : '▶ 전체 지문 듣기'; };
  const play = index => {
    const [english,,audio] = sentences[index];
    speak(audio,english);
    playing = true;
    show();
    spans[index].classList.add('playing');
    resetPassageAudio = () => {
      playing = false;
      show();
      spans[index].classList.remove('playing');
      resetPassageAudio = undefined;
    };
    player.onended = () => {
      if (index + 1 < sentences.length) play(index + 1);
      else stopAudio();
    };
  };
  button.onclick = () => {
    if (playing) stopAudio();
    else play(0);
  };
  show();
  return button;
}

const customMeaning = element('input');
customMeaning.id = 'customMeaning';
customMeaning.type = 'text';
customMeaning.maxLength = 100;
customMeaning.placeholder = '뜻 직접 입력';
customMeaning.setAttribute('aria-label','뜻 직접 입력');
customMeaning.hidden = true;
byId('selected').after(customMeaning);
customMeaning.oninput = () => { byId('save').disabled = !customMeaning.value.trim(); };

function closeWord(restoreFocus = false) {
  selectedWord = undefined;
  const selection = byId('selection');
  selection.hidden = true;
  byId('beginner').append(selection);
  if (lastWordButton) {
    lastWordButton.setAttribute('aria-expanded','false');
    if (restoreFocus) lastWordButton.focus({preventScroll:true});
    lastWordButton = undefined;
  }
}

function wordButton(word) {
  const [english,korean,audio] = word;
  const button = element('button','text-word',english);
  button.type = 'button';
  button.lang = 'en';
  button.setAttribute('aria-expanded','false');
  button.setAttribute('aria-controls','selection');
  button.onclick = () => {
    closeWord();
    selectedWord = word;
    lastWordButton = button;
    button.setAttribute('aria-expanded','true');
    byId('selected').textContent = english + ' · ' + (korean || '등록된 뜻이 없어요.');
    customMeaning.value = '';
    customMeaning.hidden = Boolean(korean);
    const save = byId('save');
    save.disabled = !korean;
    const selection = byId('selection');
    const anchor = button.closest('.reading, .chunk, .full-text');
    anchor.after(selection);
    selection.hidden = false;
    selection.scrollIntoView({block:'nearest'});
    (korean ? save : byId('close')).focus({preventScroll:true});
    speak(audio,english);
  };
  return button;
}

const sharedReadingVocabulary = new Map(window.readingVocabulary || []);
const fixedExpressions = [
  [/^(?:(?:am|is|are|was|were|be|been|being|'m|'s|'re) about to|(?:i'm|he's|she's|it's|we're|you're|they're) about to)$/,'막 ~하려고 하다'],
  [/^look(?:s|ed|ing)? forward to$/,'~을 기대하다'],
  [/^(?:take|takes|took|taken|taking) care of$/,'~을 돌보다, 처리하다'],
  [/^(?:have|has|had) to$/,'~해야 하다'],
  [/^(?:be|am|is|are|was|were|been) able to$/,'~할 수 있다'],
  [/^(?:be|am|is|are|was|were|been) going to$/,'~할 예정이다'],
  [/^used to$/,'예전에는 ~하곤 했다'],
  [/^(?:be|am|is|are|was|were|been) supposed to$/,'~하기로 되어 있다'],
  [/^(?:be|am|is|are|was|were|been) made up of$/,'~로 이루어져 있다'],
  [/^because of$/,'~ 때문에'],
  [/^in order to$/,'~하기 위해'],
  [/^as soon as$/,'~하자마자'],
  [/^as well as$/,'~뿐만 아니라'],
  [/^even though$/,'비록 ~이지만'],
  [/^such as$/,'~와 같은'],
  [/^instead of$/,'~ 대신에'],
  [/^in front of$/,'~의 앞에'],
  [/^according to$/,'~에 따르면'],
  [/^for example$/,'예를 들어'],
  [/^at least$/,'적어도'],
  [/^each other$/,'서로'],
  [/^a lot of$/,'많은'],
  [/^a number of$/,'여러, 다수의'],
  [/^no longer$/,'더 이상 ~하지 않는'],
  [/^(?:look|looks|looked|looking) after$/,'~을 돌보다'],
  [/^(?:find|finds|found|finding) out$/,'알아내다'],
  [/^(?:give|gives|gave|given|giving) up$/,'포기하다'],
];
const basicMeanings = new Map(Object.entries({
  ...{"one":"하나, 한 사람","also":"또한","some":"몇몇, 약간의","someone":"누군가","even":"심지어, ~조차","thing":"것, 물건","things":"것들, 물건들","while":"~하는 동안, 반면에","much":"많은, 훨씬","like":"좋아하다, ~처럼","two":"둘, 두 개","very":"매우","there":"거기에, ~이 있다","each":"각각의","both":"둘 다","become":"~이 되다","after":"~후에","only":"오직, ~만","easier":"더 쉬운","says":"말하다","next":"다음의, 그다음에","get":"얻다, 받다, ~하게 되다","made":"만들었다, 만들어진","over":"~위로, ~넘게, ~동안","once":"한 번, 일단 ~하면, 예전에","well":"잘","through":"~을 통과하여, ~을 통해","cannot":"~할 수 없다","away":"떨어져, 멀리","too":"너무, ~도","all":"모두, 모든","between":"~사이에","author":"글쓴이, 저자","say":"말하다","again":"다시","now":"지금","several":"몇몇의, 여러","no":"아니요, ~이 없는","go":"가다","harder":"더 어려운, 더 열심히","few":"거의 없는, 소수의","always":"항상","quite":"꽤, 상당히","come":"오다","yet":"아직, 하지만","put":"놓다, 두다","doing":"하는 중, 하는 것","back":"뒤로, 다시","never":"결코 ~하지 않다","sometimes":"때때로","just":"그냥, 딱, 방금","else":"그 밖에, 다른","comes":"오다","far":"멀리, 훨씬","most":"대부분의, 가장","still":"여전히, 그래도","neither":"둘 다 ~아니다","another":"또 다른","other":"다른","before":"~전에","last":"마지막의, 지속되다","same":"같은","any":"어떤, 아무","enough":"충분한","almost":"거의","often":"자주","less":"더 적은, 덜","more":"더 많은, 더","everyone":"모든 사람","anyone":"누구든지, 누군가","something":"무엇인가","nothing":"아무것도 없음","everything":"모든 것","anything":"무엇이든, 무엇인가","until":"~까지","during":"~동안","against":"~에 반대하여, ~에 기대어","around":"~주위에, 대략","under":"~아래에","above":"~위에","along":"~을 따라","across":"~을 가로질러, ~건너편에","later":"나중에","earlier":"앞서, 더 일찍","went":"갔다","seen":"본, 보여진","saw":"보았다","told":"말했다, 알려 주었다","said":"말했다","brought":"가져왔다","took":"가져갔다, 시간이 걸렸다","got":"얻었다, ~하게 됐다","gave":"주었다","found":"찾았다, 발견했다","felt":"느꼈다","left":"떠났다, 남겨 두었다, 왼쪽","knew":"알고 있었다","own":"자기 자신의, 소유하다","such":"그러한","many":"많은","wherever":"어디든, 어디에서든","whether":"~인지 아닌지","whom":"누구를, 누구에게","whose":"누구의, ~의","although":"비록 ~이지만","unless":"~하지 않는 한","rather":"오히려, 다소","perhaps":"아마도","probably":"아마","already":"이미","really":"정말, 실제로","together":"함께","either":"어느 쪽이든, ~도 아니다","toward":"~쪽으로","among":"~중에서","outside":"밖에, 밖","inside":"안에, 내부","beyond":"~너머, ~을 넘어서","herself":"그녀 자신","himself":"그 자신","itself":"그것 자체","themselves":"그들 자신","yourself":"너 자신","ourselves":"우리 자신","myself":"나 자신"},
  a:'하나의, 어떤',an:'하나의, 어떤',the:'그',i:'나',you:'너, 당신',he:'그',she:'그녀',it:'그것',we:'우리',they:'그들',
  me:'나를, 나에게',him:'그를, 그에게',her:'그녀를, 그녀의',them:'그들을, 그들에게',us:'우리를, 우리에게',
  my:'나의',your:'너의, 당신의',his:'그의',its:'그것의',our:'우리의',their:'그들의',
  this:'이것, 이',that:'저것, 그, ~라는',these:'이것들, 이',those:'저것들, 그',
  am:'~이다, ~에 있다',is:'~이다, ~에 있다',are:'~이다, ~에 있다',was:'~이었다, ~에 있었다',were:'~이었다, ~에 있었다',
  be:'~이다, ~에 있다',been:'~이었다, ~에 있었다',being:'~인 상태, ~하는 중',
  have:'가지다, ~했다',has:'가지다, ~했다',had:'가지고 있었다, ~했었다',do:'하다',does:'하다',did:'했다',
  can:'~할 수 있다',could:'~할 수 있었다, ~할 수도 있다',will:'~할 것이다',would:'~할 것이다, ~하곤 했다',
  should:'~하는 것이 좋다, ~해야 한다',must:'~해야 한다',may:'~할 수도 있다',might:'~할 수도 있다',
  "i'm":'나는 ~이다',"you're":'너는 ~이다',"he's":'그는 ~이다',"she's":'그녀는 ~이다',"it's":'그것은 ~이다',"we're":'우리는 ~이다',"they're":'그들은 ~이다',"can't":'~할 수 없다',"don't":'~하지 않는다',"doesn't":'~하지 않는다',"didn't":'~하지 않았다',"isn't":'~이 아니다',"aren't":'~이 아니다',"wasn't":'~이 아니었다',"weren't":'~이 아니었다',"won't":'~하지 않을 것이다',"wouldn't":'~하지 않을 것이다',"couldn't":'~할 수 없었다',"shouldn't":'~하면 안 된다',"haven't":'아직 ~하지 않았다',"hasn't":'아직 ~하지 않았다',not:'~하지 않다',and:'그리고, ~와',or:'또는',but:'하지만',if:'만약 ~라면',because:'~ 때문에',
  as:'~로서, ~할 때, ~처럼',than:'~보다',then:'그때, 그다음에',so:'그래서, 매우',though:'비록 ~이지만',
  to:'~에, ~하기 위해',of:'~의',in:'~안에, ~에서',on:'~위에, ~에',at:'~에',for:'~을 위해, ~동안',
  from:'~에서, ~부터',with:'~와 함께, ~을 써서',by:'~에 의해, ~옆에, ~까지',without:'~없이',
  about:'~에 관하여, 약',into:'~안으로',out:'밖으로',up:'위로',down:'아래로',
  what:'무엇, ~하는 것',who:'누구, ~하는 사람',which:'어느 것, ~하는 것',where:'어디, ~하는 곳',
  when:'언제, ~할 때',why:'왜, ~하는 이유',how:'어떻게, ~하는 방법'
}));

const passiveMeanings = new Map([
  ["cleaned","청소되다"],
  ["challenged","도전받다, 위협받다"],
  ["played","진행되다, 연주되다"],
  ["made","만들어지다"],
  ["used","사용되다"],
  ["needed","필요하다"],
  ["allowed","허용되다"],
  ["called","불리다"],
  ["seen","보이다"],
  ["left","남겨지다"],
  ["done","이루어지다"],
  ["kept","유지되다"],
  ["lost","사라지다, 잃게 되다"],
  ["connected","연결되다"],
  ["shared","공유되다"],
  ["linked","연결되다"],
  ["put","놓이다"],
  ["asked","요청받다, 질문받다"],
  ["described","묘사되다"],
  ["treated","대우받다, 취급되다"],
  ["accepted","받아들여지다"],
  ["checked","확인되다"],
  ["built","지어지다"],
  ["measured","측정되다"],
  ["repeated","반복되다"],
  ["tested","검사되다"],
  ["known","알려지다"],
  ["expected","예상되다"],
  ["caught","붙잡히다"],
  ["taken","옮겨지다"],
  ["told","듣게 되다, 전달받다"],
  ["judged","판단되다"],
  ["presented","제시되다"],
  ["spoken","말해지다, 사용되다"],
  ["carried","운반되다"],
  ["removed","제거되다"],
  ["set","정해지다, 놓이다"],
  ["changed","바뀌다"],
  ["shown","제시되다, 보이다"],
  ["paid","지불되다, 보수를 받다"],
  ["stored","보관되다"],
  ["affected","영향을 받다"],
  ["released","공개되다, 풀려나다"],
  ["followed","뒤에 이어지다"],
  ["chosen","선택되다"],
  ["read","읽히다"],
  ["written","쓰이다"],
  ["recognized","인정되다"],
  ["saved","저장되다, 구조되다"],
  ["based","근거를 두다"],
  ["studied","연구되다"],
  ["compared","비교되다"],
  ["noticed","눈에 띄다"],
  ["arranged","배치되다"],
  ["shaped","형성되다"],
  ["cut","잘리다"],
  ["fixed","고쳐지다"],
  ["protected","보호되다"],
  ["attached","붙다, 부착되다"],
  ["named","이름이 붙다"],
  ["remembered","기억되다"],
  ["considered","~로 여겨지다"],
  ["given","주어지다"],
  ["heard","들리다"],
  ["found","발견되다"],
  ["sold","팔리다"],
  ["taught","배우게 되다, 가르침을 받다"],
  ["brought","가져와지다"],
  ["broken","깨지다"],
  ["sent","보내지다"],
  ["filled","채워지다"],
  ["covered","덮이다"],
  ["opened","열리다"],
  ["closed","닫히다"],
  ["hidden","숨겨지다"],
  ["decided","결정되다"],
  ["included","포함되다"],
  ["designed","설계되다"],
  ["created","만들어지다"],
  ["developed","개발되다"],
  ["produced","생산되다"],
  ["printed","인쇄되다"],
  ["collected","수집되다"],
  ["explained","설명되다"],
  ["reported","보고되다"],
  ["controlled","통제되다"],
  ["selected","뽑히다"],
  ["replaced","교체되다"],
  ["moved","옮겨지다"],
  ["forced","~하도록 강요받다"],
  ["placed","놓이다"],
  ["held","열리다, 붙들리다"]
]);
const gerundMeanings = new Map([
  ["making","만드는"],
  ["being","~인"],
  ["giving","주는"],
  ["looking","보는"],
  ["using","사용하는"],
  ["having","가지는"],
  ["thinking","생각하는"],
  ["knowing","아는"],
  ["asking","묻는"],
  ["deciding","결정하는"],
  ["changing","바꾸는"],
  ["learning","배우는"],
  ["seeing","보는"],
  ["keeping","유지하는"],
  ["taking","가져가는"],
  ["showing","보여 주는"],
  ["speaking","말하는"],
  ["doing","하는"],
  ["saying","말하는"],
  ["finding","찾는"],
  ["choosing","고르는"],
  ["getting","얻는"],
  ["working","일하는"],
  ["buying","사는"],
  ["hearing","듣는"],
  ["living","사는"],
  ["trying","시도하는"],
  ["waiting","기다리는"],
  ["becoming","~이 되는"],
  ["sharing","나누는"],
  ["watching","보는"],
  ["moving","움직이는"],
  ["staying","머무는"],
  ["drawing","그리는"],
  ["treating","대하는"],
  ["listening","듣는"],
  ["helping","돕는"],
  ["studying","공부하는"],
  ["playing","노는, 연주하는"],
  ["eating","먹는"],
  ["meeting","만나는"],
  ["putting","놓는"],
  ["noticing","알아차리는"],
  ["leaving","떠나는"],
  ["feeling","느끼는"],
  ["protecting","보호하는"],
  ["spending","쓰는"],
  ["acting","행동하는"],
  ["going","가는"],
  ["coming","오는"],
  ["cleaning","청소하는"],
  ["reading","읽는"],
  ["writing","쓰는"],
  ["running","달리는"],
  ["walking","걷는"],
  ["following","따라가는"],
  ["carrying","옮기는"],
  ["building","짓는"],
  ["returning","돌아오는"],
  ["starting","시작하는"],
  ["ending","끝나는"],
  ["missing","놓치는"],
  ["remembering","기억하는"],
  ["explaining","설명하는"],
  ["believing","믿는"],
  ["accepting","받아들이는"],
  ["avoiding","피하는"],
  ["practicing","연습하는"],
  ["planning","계획하는"],
  ["improving","개선하는"],
  ["growing","자라는"],
  ["holding","잡고 있는"],
  ["joining","참여하는"],
  ["checking","확인하는"],
  ["paying","지불하는"],
  ["testing","검사하는"],
  ["repairing","수리하는"],
  ["calling","부르는"],
  ["wearing","입고 있는"],
  ["falling","떨어지는"],
  ["sleeping","자는"],
  ["sitting","앉아 있는"],
  ["standing","서 있는"],
  ["talking","이야기하는"],
  ["winning","이기는"],
  ["losing","잃는"],
  ["teaching","가르치는"],
  ["selling","파는"]
]);
const beForms = /^(?:am|is|are|was|were|be|been|being)$/;
const pastBeForms = /^(?:was|were)$/;
const gerundPrepositions = /^(?:about|after|at|before|by|for|from|in|into|of|on|through|with|without)$/;
const gerundVerbs = /^(?:enjoy(?:s|ed)?|avoid(?:s|ed)?|finish(?:es|ed)?|keep(?:s)?|kept|consider(?:s|ed)?|suggest(?:s|ed)?|practice(?:s|d)?|mind(?:s|ed)?|admit(?:s|ted)?|imagine(?:s|d)?)$/;

function grammarPhraseMeaning(key,nextWord) {
  const expression = fixedExpressions.find(([pattern]) => pattern.test(key));
  if (expression) return expression[1];
  const [first,second,...rest] = key.split(' ');
  if (!beForms.test(first)) return '';
  if (rest.length) {
    if (second === 'being') {
      const passive = grammarPhraseMeaning('being ' + rest.join(' '),nextWord);
      if (passive) return passive.split(', ').map(gloss => gloss.replace(/다$/,'는 중이다')).join(' / ');
    }
    if (second === 'used' && rest.join(' ') === 'to' && gerundMeanings.has(nextWord)) return '~하는 데 익숙하다';
    if (second === 'made' && rest.join(' ') === 'up') return '지어내다, 꾸며지다';
    if (second === 'left' && rest.join(' ') === 'out') return '빠지다, 제외되다';
    if (second === 'based' && rest.join(' ') === 'on') return '~에 근거하다';
    if (second === 'set' && rest.join(' ') === 'aside') return '따로 남겨지다';
    if (second === 'put' && rest.join(' ') === 'together') return '합쳐지다, 조립되다';
    if (second === 'put' && rest.join(' ') === 'into use') return '사용되기 시작하다';
    return '';
  }
  const passive = passiveMeanings.get(second);
  if (passive) {
    return pastBeForms.test(first)
      ? passive.replace(/되다$|지다$|받다$/g,ending => ({되다:'되었다',지다:'졌다',받다:'받았다'})[ending])
      : passive;
  }
  if (second === 'being') return '';
  const progressive = gerundMeanings.get(second);
  return progressive ? progressive.split(', ').map(gloss => gloss + ' 중이다').join(' / ') : '';
}

function gerundMeaning(word,previousWord,wordBeforePrevious) {
  const gerund = gerundMeanings.get(word);
  const prepositionalTo = previousWord === 'to' && /^(?:forward|used|object|objects|objected|accustomed)$/i.test(wordBeforePrevious || '');
  if (!gerund || !(prepositionalTo || gerundPrepositions.test(previousWord) || gerundVerbs.test(previousWord))) return '';
  return gerund.split(', ').map(gloss => gloss + ' 것').join(' / ');
}

function vocabularyKey(text) {
  return text.toLowerCase().replace(/’/g,"'").replace(/\s+/g,' ').trim();
}

function lookupWord(text,local) {
  const key = vocabularyKey(text);
  const own = local.get(key);
  if (own) return [text,own[1],own[2]];
  if (basicMeanings.has(key)) return [text,basicMeanings.get(key),null];
  const direct = sharedReadingVocabulary.get(key);
  if (direct) return [text,direct.map(([meaning]) => meaning).join(' / '),direct[0][1]];
  const baseWord = key.replace(/(?:'s|')$/,'');
  const roots = [];
  if (/ies$/.test(baseWord)) roots.push(baseWord.slice(0,-3) + 'y');
  if (/s$/.test(baseWord)) roots.push(baseWord.slice(0,-1));
  if (/es$/.test(baseWord)) roots.push(baseWord.slice(0,-2));
  if (/(?:ed|ing)$/.test(baseWord)) {
    const base = baseWord.replace(/(?:ed|ing)$/,'');
    roots.push(base,base + 'e');
    if (/(.)\1$/.test(base)) roots.push(base.slice(0,-1));
  }
  const root = [baseWord,...roots].find(candidate => candidate.length > 2 && (local.has(candidate) || sharedReadingVocabulary.has(candidate)));
  const meaning = local.get(root)?.[1] || sharedReadingVocabulary.get(root)?.map(([gloss]) => gloss).join(' / ') || '';
  return [text,meaning,null];
}

function vocabularyParts(text,local) {
  const tokens = [...text.matchAll(/[A-Za-z]+(?:['’\-][A-Za-z]+)*/g)];
  const parts = [];
  let offset = 0;
  for (let index = 0; index < tokens.length;) {
    const start = tokens[index].index;
    if (start > offset) parts.push(text.slice(offset,start));
    const previous = tokens[index - 1];
    const previousWord = previous && /^\s+$/.test(text.slice(previous.index + previous[0].length,start))
      ? vocabularyKey(previous[0]) : '';
    let count = 1;
    let entry;
    for (let size = Math.min(5,tokens.length - index); size > 1; size--) {
      const last = tokens[index + size - 1];
      const literal = text.slice(start,last.index + last[0].length);
      if (!/^[A-Za-z'’\-\s]+$/.test(literal)) continue;
      const key = vocabularyKey(literal);
      const following = tokens[index + size];
      const nextWord = following && /^\s+$/.test(text.slice(last.index + last[0].length,following.index))
        ? vocabularyKey(following[0]) : '';
      const meaning = grammarPhraseMeaning(key,nextWord);
      const words = key.split(' ');
      const nominal = size === 2 && gerundMeaning(words[1],words[0]);
      const source = !nominal && local.get(key);
      if (!meaning && !source) continue;
      entry = [literal,meaning || source[1],source?.[2] ?? null];
      count = size;
      break;
    }
    const token = tokens[index][0];
    const nominal = gerundMeaning(vocabularyKey(token),previousWord,tokens[index - 2]?.[0]);
    if (!entry) {
      entry = lookupWord(token,local);
      if (nominal) entry[1] = nominal;
    }
    parts.push(entry);
    const last = tokens[index + count - 1];
    offset = last.index + last[0].length;
    index += count;
  }
  if (offset < text.length) parts.push(text.slice(offset));
  return parts;
}

const unlinkedReadingWords = new Set(`
  a an the and or but nor so yet
  am is are was were be been being
  i me my mine you your yours he him his she her hers it its we us our ours
  they them their theirs this that these those
  at by for from in of on to with
  can could may might must shall should will would
`.trim().split(/\s+/));

function vocabularyText(node,text,local) {
  node.append(...vocabularyParts(text,local).map(part => {
    if (typeof part === 'string') return part;
    return unlinkedReadingWords.has(vocabularyKey(part[0])) ? part[0] : wordButton(part);
  }));
}

function record(key) {
  return progress[key] || {done:[],seconds:0,attempts:[],written:{}};
}

function updateRecord(key,entry) {
  progress[key] = entry;
  store(keys.progress,progress);
}

function markButton(key,index,count) {
  const button = element('button','mark');
  button.type = 'button';
  button.setAttribute('aria-label',(index + 1) + '번 문장 해석 완료 표시');
  const update = () => {
    const done = record(key).done.includes(index);
    button.textContent = done ? '✓ 해석 완료' : '해석 완료 표시';
    button.setAttribute('aria-pressed',String(done));
    byId('count').textContent = record(key).done.length + ' / ' + count + '문장 해석 완료';
  };
  button.onclick = () => {
    const entry = record(key);
    entry.done = entry.done.includes(index) ? entry.done.filter(value => value !== index) : entry.done.concat(index);
    updateRecord(key,entry);
    update();
  };
  update();
  return button;
}

function details(title,...contents) {
  const box = element('details','reading-notes');
  box.append(element('summary','',title),...contents);
  return box;
}

function chunks(sentence,vocabulary) {
  const tokens = [...sentence.matchAll(/\S+/g)];
  const words = tokens.map(token => token[0]);
  if (words.length < 5) return sentence;
  const terms = words.map(word => word.toLowerCase().replace(/^[("'“‘]+|[.,!?;:)"'”’]+$/g,''));
  const determiners = /^(?:a|an|the|this|that|these|those|my|your|his|her|its|our|their|some|any|each|every|another|both|no|such|many|much|few|several)$/;
  const pronouns = /^(?:i|you|he|she|it|we|they|someone|anyone|everyone|something|anything|nothing)$/;
  const auxiliaries = /^(?:am|is|are|was|were|be|been|being|can|could|may|might|must|shall|should|will|would|do|does|did|have|has|had)(?:n't)?$/;
  const prepositions = /^(?:about|above|across|after|against|along|among|around|as|at|before|behind|below|between|by|despite|during|for|from|in|inside|into|of|off|on|onto|out|over|past|since|through|throughout|to|toward|under|until|up|upon|with|within|without)$/;
  const linkers = /^(?:and|or|but|yet|so|than|when|whenever|where|whether|while|who|whose|which|what|why|how|if|unless|although|because|once)$/;
  const verbs = /^(?:accept|add|affect|allow|appear|ask|avoid|becom|begin|believ|belong|bring|build|call|care|chang|choos|com|compar|consider|continu|creat|decid|describ|develop|disappear|discover|do|draw|encourag|end|expect|explain|fac|feel|felt|find|follow|forg|form|get|giv|go|grow|happen|hear|help|hold|includ|increas|influenc|involv|join|keep|know|learn|leav|let|lik|liv|look|los|mak|mean|meet|mov|need|notic|offer|open|pay|play|point|prefer|preserv|prevent|provid|put|reach|read|receiv|reduc|relat|remain|remember|replac|requir|rais|respond|return|run|say|seem|see|send|serv|show|sit|sound|speak|spend|stand|start|stay|stop|studi|study|suggest|support|tak|talk|teach|tell|thank|think|told|took|treat|tri|try|turn|understand|us|valu|view|visit|wait|want|watch|went|work|writ)(?:e|es|s|ed|d|ing|t|en|n|ne)?$/;
  const fixed = /\b(?:(?:am|is|are|was|were|be|been|being) about to|(?:i'm|he's|she's|it's|we're|you're|they're) about to|look(?:s|ed|ing)? forward to|(?:take|takes|took|taken|taking) care of|a lot of|a number of|at (?:all|first|last|least|once|the same time)|as (?:a result|long as|soon as|well as)|because of|both sides|by the way|each other|even (?:if|when|though)|for (?:example|instance)|in (?:addition to|front of|order to|spite of|fact)|instead of|kind of|more than|no longer|one another|out of|rather than|such as|used to|have to|has to|had to|going to|able to|according to|due to|look(?:s|ed|ing)? (?:at|for|after|up)|take(?:s|n)? (?:care of|part in|place)|pay(?:s|ing)? attention to)\b/g;
  const joined = terms.join(' ');
  const protectedBreaks = new Set();
  const complementEnds = new Set();
  const nounModifiers = /^(?:additional|basic|better|certain|close|common|different|distant|early|economic|entire|final|first|former|fresh|full|general|good|great|high|human|important|large|last|later|likely|local|long|low|main|major|modern|natural|new|next|old|ordinary|original|other|own|particular|personal|previous|possible|present|private|public|real|recent|regular|right|same|short|similar|single|small|social|special|strong|whole|young)$/;
  const degreeWords = /^(?:almost|especially|fairly|highly|particularly|quite|rather|really|so|too|very)$/;
  const nounQuantifiers = /^(?:all|both|each|every|few|many|much|several|one|two|three|four|five)$/;
  const articles = /^(?:a|an|the)$/;
  const noNounAfter = /^(?:and|or|but|than|then|there|here|not)$/;
  const nounStarts = word => determiners.test(word) || nounQuantifiers.test(word);
  const phrasalVerbs = [
    [/^(?:point|points|pointed|pointing|stand|stands|stood|standing|leave|leaves|left|leaving|find|finds|found|finding|work|works|worked|working|figure|figures|figured|figuring)$/,'out'],
    [/^(?:take|takes|took|taken|taking|bring|brings|brought|bringing|put|puts|putting)$/,'in'],
    [/^(?:take|takes|took|taken|taking)$/,'place'],
    [/^(?:take|takes|took|taken|taking)$/,'on'],
    [/^(?:pick|picks|picked|picking|give|gives|gave|given|giving|look|looks|looked|looking|set|sets|setting)$/,'up'],
    [/^(?:depend|depends|depended|depending|rely|relies|relied|relying|focus|focuses|focused|focusing|concentrate|concentrates|concentrated|concentrating)$/,'on'],
    [/^(?:belong|belongs|belonged|belonging|refer|refers|referred|referring|respond|responds|responded|responding|listen|listens|listened|listening)$/,'to']
  ];
  let offset = 0;
  let boundaryIndex = 1;
  for (const part of vocabularyParts(sentence,vocabulary)) {
    const end = offset + (typeof part === 'string' ? part.length : part[0].length);
    while (boundaryIndex < tokens.length && tokens[boundaryIndex].index < end) {
      if (typeof part !== 'string' && tokens[boundaryIndex].index > offset) protectedBreaks.add(boundaryIndex);
      boundaryIndex++;
    }
    offset = end;
  }
  for (let index = 1; index < terms.length; index++) {
    if (!/[,.;:!?]$/.test(words[index - 1]) && gerundMeaning(terms[index],terms[index - 1],terms[index - 2])) {
      protectedBreaks.add(index);
    }
  }
  for (const match of joined.matchAll(fixed)) {
    const start = joined.slice(0,match.index).split(' ').length - 1;
    const size = match[0].split(' ').length;
    for (let index = start + 1; index < start + size; index++) protectedBreaks.add(index);
  }

  for (let index = 1; index < terms.length; index++) {
    const before = terms[index - 1];
    const after = terms[index];
    if (/[,.;:!?]["”’)]*$/.test(words[index - 1])) continue;
    const next = terms[index + 1];
    const punctuation = /^[—–-]$/.test(words[index]);
    if (punctuation) continue;
    const nounCandidate = !linkers.test(after) && !prepositions.test(after) && !auxiliaries.test(after)
      && !noNounAfter.test(after) && !pronouns.test(after);
    const startsNoun = articles.test(before) || /^(?:my|your|his|her|its|our|their|every|another|each)$/i.test(before);
    const modifierContinuing = (nounModifiers.test(before) || nounQuantifiers.test(before))
      && (nounStarts(terms[index - 2]) || nounModifiers.test(terms[index - 2]) || prepositions.test(terms[index - 2]));
    const modifierStartsNoun = nounModifiers.test(before) && (nounModifiers.test(after) || /(?:ness|tion|ment|ship|ity|ance|ence|ists|ers|ures|ions|gies)$/.test(after));
    const prepHasObject = prepositions.test(before) && (pronouns.test(after) || nounStarts(after)
      || /^(?:me|him|her|us|them|whom|what|which|whether|how|where|when|who)$/.test(after))
      && !auxiliaries.test(after);
    const clauseStarts = /^(?:that|whether|who|which)$/.test(before)
      && (pronouns.test(after) || nounStarts(after) || /^(?:there|people|someone)$/i.test(after) || auxiliaries.test(after));
    const ambiguousNoun = /^(?:change|changes|care|form|forms|meaning|meanings|meeting|meetings|point|points|record|records|role|roles|work|works)$/;
    const pronounIsSubject = /^(?:i|you|he|she|we|they|it)$/.test(before)
      && (auxiliaries.test(after) || verbs.test(after)) && index > 1
      && !prepositions.test(terms[index - 2]) && !/[,.;:!?]["”’)]*$/.test(words[index - 2]);
    if ((startsNoun && nounCandidate) || (modifierContinuing && nounCandidate
        && (!verbs.test(after) || (nounModifiers.test(before) && ambiguousNoun.test(after))))
      || (modifierStartsNoun && nounCandidate) || (degreeWords.test(before) && nounCandidate)
      || (/^(?:all|both|half)$/.test(before) && determiners.test(after))
      || pronounIsSubject || prepHasObject || clauseStarts || phrasalVerbs.some(([verb,particle]) => particle === after && verb.test(before))
      || (/^(?:often|also|usually|sometimes|never|always|still|already|just)$/.test(before)
        && (auxiliaries.test(after) || verbs.test(after)) && !nounStarts(next))) protectedBreaks.add(index);
  }
  for (let index = 1; index < terms.length; index++) {
    if (terms[index] !== 'with' || !/^(?:deal|deals|dealt|dealing)$/.test(terms[index - 1])) continue;
    if (!/\w$/.test(words[index - 1])) continue;
    protectedBreaks.add(index);
    if (/^(?:it|him|her|us|them|me|you|this|that)$/.test(terms[index + 1])) {
      protectedBreaks.add(index + 1);
      complementEnds.add(index + 2);
    }
  }

  function boundary(index) {
    if (index === words.length) return 0;
    const before = terms[index - 1];
    const after = terms[index];
    if (/[,:;]["”’)]*$/.test(words[index - 1])) return 8;
    if (protectedBreaks.has(index)) return -Infinity;
    if (complementEnds.has(index) && auxiliaries.test(after)) return 10;
    if (auxiliaries.test(before) || /^(?:not|never|very|quite|really|only|too|just|almost|especially|still|no)$/.test(before)) return -13;
    if (prepositions.test(before) || linkers.test(before)) return -13;
    if (determiners.test(before) && !(before === 'that' && (pronouns.test(after) || determiners.test(after)))) return -15;
    if (before === 'also' && verbs.test(after)) return -7;
    if (/^[—–-]$/.test(words[index]) || /^[—–-]$/.test(words[index - 1])) return -12;
    if (after === 'even' && /^(?:if|when|though)$/.test(terms[index + 1])) return 9;
    if (after === 'that' && (determiners.test(terms[index + 1]) || pronouns.test(terms[index + 1]) || /ing$/.test(terms[index + 1] || ''))) return 7;
    if (linkers.test(after)) return 7;
    if (prepositions.test(after)) {
      if (after === 'of') return -13;
      if (after === 'to' && (auxiliaries.test(before) || /^(?:want|wants|wanted|need|needs|needed|try|tries|tried|seem|seems|seemed|begin|begins|began|start|starts|started)$/.test(before))) return -9;
      return 6;
    }
    if (after === 'still' && (auxiliaries.test(terms[index + 1]) || verbs.test(terms[index + 1]))) return 5;
    if (auxiliaries.test(after)) return 5;
    if (verbs.test(after)) return 4;
    if (determiners.test(after) && /ing$/.test(before)) return -5;
    if (determiners.test(after) || pronouns.test(after)) return 2;
    if (/^[A-Z]/.test(words[index]) && /^[A-Z]/.test(words[index - 1])) return -8;
    if (/-$/.test(words[index - 1]) || /^(?:own|same|other|new|old|different|small|large|long|short|young|good|bad|first|last|next|real|main|whole)$/.test(before)) return -7;
    return -4;
  }

  const scores = Array(words.length + 1).fill(-Infinity);
  const previous = Array(words.length + 1).fill(0);
  scores[0] = 0;
  for (let end = 1; end <= words.length; end++) {
    const breakScore = boundary(end);
    for (let start = Math.max(0,end - 18); start < end; start++) {
      const length = end - start;
      if (words.slice(start,end - 1).some((word,offset) =>
        /[;:]$/.test(word) || (/,["”’)]*$/.test(word) && pronouns.test(terms[start + offset + 1])))) continue;
      const lengthScore = [0,-12,-1,2,2,0,-3,-7,-12,-18,-25,-33][length] ?? -33 - (length - 11) * 10;
      const score = scores[start] + lengthScore + breakScore - (start ? 2 : 0);
      if (score > scores[end]) {
        scores[end] = score;
        previous[end] = start;
      }
    }
  }

  const phrases = [];
  for (let end = words.length; end > 0; end = previous[end]) {
    if (!Number.isFinite(scores[end])) return sentence;
    phrases.unshift(words.slice(previous[end],end).join(' '));
  }
  return phrases.join(' / ');
}

function grammarPoint(sentence) {
  if (/^(?:if|unless)\b/i.test(sentence)) return '문장 앞의 조건절에서 어떤 조건이 충족될 때 뒤의 일이 일어나는지 확인하세요.';
  if (/^(?:when|once)\b/i.test(sentence)) return '문장 앞의 시간절을 먼저 읽고, 그때 어떤 일이 일어나는지 뒷부분에서 확인하세요.';
  if (/\b(?:although|even though)\b/i.test(sentence)) return 'although나 even though가 이끄는 양보절과 글쓴이가 전달하려는 주절을 구별해 읽으세요.';
  if (/\b(?:because)\s+\w/i.test(sentence) && !/\bbecause of\b/i.test(sentence)) return 'because 뒤가 앞에 나온 행동이나 결과의 이유를 설명하는지 확인하세요.';
  return '';
}

function renderPassage(passage,key) {
  byId('readingTitle').textContent = passageLabels.get(key);
  const vocabulary = new Map(passage.words.map(word => [vocabularyKey(word[0]),word]));
  const fullText = byId('fullText');
  fullText.replaceChildren();
  const paragraph = element('p','full-text');
  paragraph.lang = 'en';
  const spans = passage.sentences.map(([sentence],index) => {
    if (index) paragraph.append(' ');
    const span = element('span');
    vocabularyText(span,sentence,vocabulary);
    paragraph.append(span);
    return span;
  });
  if (readingLevel === 'beginner') fullText.append(passageAudioButton(passage.sentences,spans));
  fullText.append(paragraph);
  byId('passageWords')?.closest('details')?.remove();
  replace(byId('sentences'),...passage.sentences.map(([english,korean,audio,sourceGrammar],index) => {
    const card = element('article','card');
    const row = element('div','reading');
    const listen = element('button','number',String(index + 1).padStart(2,'0'));
    listen.type = 'button';
    listen.setAttribute('aria-label',(index + 1) + '번 문장 듣기');
    listen.onclick = () => speak(audio,english);
    const line = element('p','sentence');
    line.lang = 'en';
    vocabularyText(line,english,vocabulary);
    row.append(listen,line);
    card.append(row);
    const split = element('p','chunk');
    split.lang = 'en';
    vocabularyText(split,chunks(english,vocabulary),vocabulary);
    const grammar = sourceGrammar || grammarPoint(english);
    const interpretation = details('해석 보기',element('p','',korean));
    if (grammar) interpretation.append(element('p','hint',grammar));
    card.append(markButton(key,index,passage.sentences.length),details('끊어읽기 보기',split),interpretation);
    return card;
  }));
  renderQuiz(passage,key);
  renderWritten(passage,key);
  if (passage.review?.length) {
    const review = passage.review.map(([prompt,answer,note]) => details(prompt, element('p','',answer), element('p','hint',note)));
    byId('written').append(details('고급 지문 추가 복습', ...review));
  }
}

const authoredReadingQuestions = new Map([
  ['2023-2-03/20',[
    {
      choices:[
        '같은 일이라도 받아들이는 태도와 접근 방식을 바꾸면 더 수월하게 해낼 수 있다.',
        '친구와 일을 나눌 때는 각자에게 돌아가는 일의 양을 같게 하는 것이 중요하다.',
        '하기 싫은 일은 감정이 가라앉을 때까지 미뤄 두는 편이 효과적이다.',
        '작은 일도 어렵게 느껴지는 이유는 주로 필요한 기술이나 경험이 부족하기 때문이다.',
        '갈등을 줄이려면 서로의 기분을 이야기하기 전에 일의 순서를 먼저 정해야 한다.'
      ],
      explanation:'일의 양은 거의 변하지 않아도 감정을 인정하고 접근 방식을 바꾸면 일이 수월해질 수 있다는 점이 사례 전체를 관통해요.'
    },
    {
      quote:'The work has changed very little, but the way the student deals with it has changed.',
      choices:[
        '일의 양이 비슷해도 학생의 태도와 해결 방법이 달라지면 결과도 달라질 수 있다.',
        '학생이 느끼는 어려움은 교실 청소의 범위를 줄였기 때문에 사라진다.',
        '학생이 일을 대하는 방식의 변화는 청소가 끝난 뒤에야 의미가 생긴다.',
        '청소 순서를 바꾸는 것보다 감정을 숨기고 맡은 일을 해내는 것이 중요하다.',
        '같은 작업을 반복해 기술이 익숙해지면 친구와의 협력이 필요 없어질 수 있다.'
      ],
      explanation:'앞에서 학생은 감정을 인정하고 청소 순서와 협력 방식을 바꿔요. 대비되는 것은 일의 크기와 학생의 접근 방식이에요.'
    }
  ]],
  ['2023-2-03/21',[
    {
      choices:[
        '자원이 부족할 때 가장 시급한 곳부터 개선하면 실질적인 변화와 다음 단계의 근거를 마련할 수 있다.',
        '공공사업은 모든 학교에 동일한 기준을 적용할 재원이 확보된 뒤 시작해야 한다.',
        '공공사업의 성패는 첫 계획을 얼마나 충실하게 실행했는지로 판단해야 한다.',
        '마을이 깨끗한 식수를 제공하려면 수도관 교체보다 유지비 절감이 먼저다.',
        '학부모의 의견이 나뉘는 사업에서는 자금 문제보다 의견 합의가 더 중요하다.'
      ],
      explanation:'두 학교부터 고치는 사례는 한정된 자원으로 우선순위를 정하고, 초기 결과를 후속 개선에 활용하는 방법을 보여 줘요.'
    },
    {
      quote:'It can use what it learns from the first repairs to plan the next ones.',
      choices:[
        '먼저 진행한 수리의 경험과 결과를 바탕으로 이후 학교의 수리를 더 잘 계획할 수 있다.',
        '처음 두 학교의 수도관 교체가 성공하면 나머지 학교에는 추가 점검이 필요 없다.',
        '같은 방법으로 수리하려면 첫 두 학교에 쓴 예산부터 다시 확보해야 한다.',
        '먼저 수리한 학교와 나머지 학교의 배관 상태가 같다는 점을 확인해야 한다.',
        '첫 수리의 효과는 이후 학교에도 같은 일정과 비용을 적용할 수 있음을 보여 준다.'
      ],
      explanation:'첫 단계는 문제를 일부 해결하는 동시에 다음 단계에서 쓸 정보를 제공해요.'
    }
  ]],
  ['2023-2-03/22',[
    {
      choices:[
        "환경과 수요가 바뀌면 과거에 성공했던 방식을 쓰더라도 새 기술과 방법을 배워야 한다.",
        "품질이 좋은 제품을 꾸준히 만들면 고객의 요구가 바뀌어도 경쟁력을 지킬 수 있다.",
        "새 도구를 도입할 때는 기존 업무 방식 전체를 한꺼번에 바꾸는 것이 가장 효과적이다.",
        "직장에서 컴퓨터를 잘 쓰려면 먼저 여러 프로그램을 동시에 배워야 한다.",
        "고객의 새로운 요구를 파악하려면 경쟁 업체의 제품을 그대로 따라 만드는 것이 중요하다."
      ],
      explanation:"환경과 수요가 바뀌면 과거에 성공했던 방식을 쓰더라도 새 기술과 방법을 배워야 한다."
    },
    {
      quote:"Even customers who liked those bags may begin to buy elsewhere.",
      choices:[
        "기존 제품을 좋아하던 고객도 새로 생긴 필요를 충족해 주는 제품으로 옮겨 갈 수 있다.",
        "기존 고객은 성능보다 낮은 가격을 우선하기 때문에 다른 가게를 찾을 것이다.",
        "학생들이 컴퓨터를 들고 다니기 시작하면 가방을 구매하는 고객 자체가 줄어들 것이다.",
        "가방 디자인을 바꾸지 않아도 충성 고객은 많아지고 신규 고객만 다른 가게로 갈 것이다.",
        "오래된 가방은 학생들의 새 요구와 무관하게 품질이 떨어져 인기를 잃을 것이다."
      ],
      explanation:"기존 제품을 좋아하던 고객도 새로 생긴 필요를 충족해 주는 제품으로 옮겨 갈 수 있다."
    }
  ]],
  ['2023-2-03/23',[
    {
      choices:[
        "과일과 건강의 관계는 섭취량과 전체 식단을 함께 보아야 하며, 연구에서 보인 관련성을 곧바로 원인으로 해석할 수 없다.",
        "뇌 건강에는 개인의 생활 습관보다 과일 섭취량이 더 큰 영향을 준다.",
        "여러 연구에서 비슷한 결과가 나왔으므로 누구에게나 동일한 과일 섭취 기준을 적용할 수 있다.",
        "과일의 건강상 이점은 주로 뇌의 기억 기능을 강화하는 데 있다.",
        "과일의 종류가 달라도 하루에 먹는 양이 같으면 식단 전체의 효과는 비슷하다."
      ],
      explanation:"과일과 건강의 관계는 섭취량과 전체 식단을 함께 보아야 하며, 연구에서 보인 관련성을 곧바로 원인으로 해석할 수 없다."
    },
    {
      quote:"The results do not tell us what happens if one person changes what they eat.",
      choices:[
        "집단에서 관찰된 관계만으로는 개인이 식단을 바꿨을 때 어떤 변화가 일어날지 단정할 수 없다.",
        "연구 결과가 다른 연령대에 적용되지는 않지만 참가자의 식단 효과는 확실히 입증됐다.",
        "한 사람의 식단을 분석하려면 섭취량보다 뇌 구조부터 비교해야 한다.",
        "개인의 과일 섭취량을 바꾸면 연구에서 관찰된 관계와 반대 결과가 반드시 나온다.",
        "다른 생활 습관을 함께 살펴보아도 식단 변화의 효과를 연구할 수는 없다."
      ],
      explanation:"집단에서 관찰된 관계만으로는 개인이 식단을 바꿨을 때 어떤 변화가 일어날지 단정할 수 없다."
    }
  ]],
  ['2023-2-03/24',[
    {
      choices:[
        "성공 뒤에 받는 주목은 동기가 될 수 있지만, 기대에 얽매이면 실수에서 배우고 성장하기 어려워진다.",
        "경기 성적을 높이려면 팬들이 선수의 선택을 평가하도록 장려해야 한다.",
        "초보 선수는 실수를 하기 쉽기 때문에 새로운 동작의 연습을 성공 이후로 미루는 편이 좋다.",
        "유명해진 선수에게 중요한 것은 자신의 약점을 드러내지 않으면서 좋은 본보기가 되는 것이다.",
        "관중의 평가를 듣지 않고 코치의 지시만 따르는 것이 성장하는 가장 확실한 방법이다."
      ],
      explanation:"성공 뒤에 받는 주목은 동기가 될 수 있지만, 기대에 얽매이면 실수에서 배우고 성장하기 어려워진다."
    },
    {
      quote:"The same attention that comes with winning can then make it harder to improve.",
      choices:[
        "승리 뒤의 관심이 실수에 대한 부담으로 바뀌면 선수는 성장에 필요한 시도를 피하게 될 수 있다.",
        "좋은 성적을 얻은 선수는 기술이 이미 완성되어 연습을 통해 발전하기 어렵다.",
        "관중은 선수의 실수가 많아질수록 그 선수에게 관심을 더 많이 보인다.",
        "선수가 발전하기 어려운 주된 이유는 팬의 관심으로 훈련 시간이 줄기 때문이다.",
        "코치와 솔직하게 대화하면 모든 팬이 자신의 기대를 바꾸게 된다는 뜻이다."
      ],
      explanation:"승리 뒤의 관심이 실수에 대한 부담으로 바뀌면 선수는 성장에 필요한 시도를 피하게 될 수 있다."
    }
  ]],
  ['2023-2-03/29',[
    {
      choices:[
        "예측하기 어려운 징후는 주의를 끌어 행동을 준비하게 하며, 원인을 알게 되면 그 반응은 달라진다.",
        "낯선 사물을 피하는 능력은 오늘날보다 오래전 사람의 생존에만 중요했다.",
        "위험한 상황에 대비하는 가장 효과적인 방법은 경험을 떠올리기보다 즉시 행동하는 것이다.",
        "사람이 소리에 긴장하는 이유는 소리가 난 공간을 이전부터 위험하다고 여겼기 때문이다.",
        "익숙한 물건도 사람의 집중력을 높이지만 청각 자극의 영향이 더 오래간다."
      ],
      explanation:"예측하기 어려운 징후는 주의를 끌어 행동을 준비하게 하며, 원인을 알게 되면 그 반응은 달라진다."
    },
    {
      quote:"Once a person sees the book on the floor, the room feels ordinary again.",
      choices:[
        "불안을 일으킨 소리의 원인을 확인하면 경계할 필요가 줄어든다는 뜻이다.",
        "책이 바닥에 놓여 있으면 나중에 비슷한 소리가 나도 사람은 그 원인을 조사하지 않는다.",
        "예상하지 못한 소리에 긴장한 경험 때문에 그 방은 이후에도 위험한 장소로 기억된다.",
        "소리를 듣고 방을 둘러보는 행동은 위험 여부를 파악하기에 도움이 되지 않는다는 뜻이다.",
        "익숙한 물건을 보기만 하면 소리의 원인을 모르더라도 경계심은 언제나 사라진다."
      ],
      explanation:"불안을 일으킨 소리의 원인을 확인하면 경계할 필요가 줄어든다는 뜻이다."
    }
  ]],
  ['2023-2-03/30',[
    {
      choices:[
        "예측에 서로 다른 정보를 쓰는 사람과 통계 모형의 판단을 합치면 한쪽이 놓친 부분을 보완할 수 있다.",
        "정보가 꾸준히 쌓이면 판매 기록만으로 매장의 수요를 정확히 예측할 수 있다.",
        "주변 가게가 문을 닫을 때는 컴퓨터 예측 대신 관리자 의견만 따라야 한다.",
        "매장 관리자가 수요를 예측할 때는 예상 고객 수를 실제보다 높게 잡는 편이 좋다.",
        "지난 판매량과 관계없이 평균 주문량을 정해 두면 불확실성을 줄일 수 있다."
      ],
      explanation:"예측에 서로 다른 정보를 쓰는 사람과 통계 모형의 판단을 합치면 한쪽이 놓친 부분을 보완할 수 있다."
    },
    {
      quote:"Each had information the other might miss.",
      choices:[
        "통계 모형은 판매 기록을, 관리자는 인근 가게의 휴업 같은 새 사정을 반영하므로 두 판단이 서로를 보완할 수 있다.",
        "모형과 관리자가 서로 다른 판매 기록을 사용하므로 같아질 때까지 기록을 조정해야 한다.",
        "모형과 관리자의 정보는 같은 내용이라 두 예측을 합쳐도 새로운 점이 없다.",
        "관리자는 과거 판매 자료를 읽을 수 없어서 통계 모형의 주문량을 그대로 따라야 한다.",
        "관리자가 아는 지역 사정은 정량화할 수 없으므로 수요 예측에서 빼야 한다."
      ],
      explanation:"통계 모형은 판매 기록을, 관리자는 인근 가게의 휴업 같은 새 사정을 반영하므로 두 판단이 서로를 보완할 수 있다."
    }
  ]],
  ['2023-2-03/31',[
    {
      choices:[
        "아이들이 스스로 놀이를 만들고 해 보면서 협의하고 선택하며 그 결과를 배운다.",
        "놀이 규칙을 일정하게 유지하려면 어른이 먼저 정해 주는 편이 좋다.",
        "아이들이 놀이에서 독립성을 키우려면 다른 아이들과 합의하기보다 각자 선택해야 한다.",
        "친구와 함께하는 활동보다 혼자 신체적 도전을 해 보는 일이 용기를 키우는 데 더 효과적이다.",
        "아이들이 규칙을 쉽게 따르도록 하려면 모든 상황에 대한 규칙을 미리 만들어 두어야 한다."
      ],
      explanation:"아이들이 스스로 놀이를 만들고 해 보면서 협의하고 선택하며 그 결과를 배운다."
    },
    {
      quote:"Adults can talk about rules or tell children to be brave, but a game gives children a chance to practice making choices for themselves.",
      choices:[
        "놀이는 아이들이 실제 상황에서 결정을 내리고 그 결과를 경험할 기회를 준다.",
        "놀이를 하는 동안에는 어른에게 배운 선택 방법을 그대로 따라야 한다.",
        "자기 선택을 연습하려면 함께 정한 규칙이나 다른 아이의 의견은 고려하지 않아도 된다.",
        "놀이를 통해 배우는 주된 능력은 어른의 지시대로 행동하는 것이다.",
        "아이들은 자신의 결정이 어떤 결과를 가져오는지보다 게임에서 이기는 방법을 배운다."
      ],
      explanation:"놀이는 아이들이 실제 상황에서 결정을 내리고 그 결과를 경험할 기회를 준다."
    }
  ]],
  ['2023-2-03/32',[
    {
      choices:[
        "장부상 매출이 늘어도 실제 현금 유입이나 이익이 늘었는지 따로 살펴야 한다.",
        "광고 공간을 교환하면 별도 계약 없이도 현금 지출과 광고 비용을 함께 줄일 수 있다.",
        "기업의 실적을 비교할 때는 이익보다 광고 매출 규모가 더 정확한 기준이 된다.",
        "광고 교환의 가치는 거래 당사자가 정하므로 재무 실적에 일관되게 반영하기 쉽다.",
        "현금으로 거래하지 않더라도 광고를 많이 하면 기업이 납부해야 할 비용은 감소한다."
      ],
      explanation:"장부상 매출이 늘어도 실제 현금 유입이나 이익이 늘었는지 따로 살펴야 한다."
    },
    {
      quote:"If a bill comes due the next day, the company still needs real money to pay it.",
      choices:[
        "장부에 기록된 광고 매출이 실제로 지불에 쓸 수 있는 돈을 뜻하지는 않는다.",
        "광고 교환은 현금 거래보다 지불 기한을 쉽게 조정할 수 있다는 뜻이다.",
        "매출이 보고된 날과 청구서의 기한이 달라서 회계가 틀렸다는 뜻이다.",
        "기업이 광고 공간의 가격을 정확히 정하면 청구서에 필요한 현금도 확보된다는 뜻이다.",
        "청구서를 지불할 수 있는지는 장부상 이익보다 기업의 광고 규모에서 드러난다는 뜻이다."
      ],
      explanation:"장부에 기록된 광고 매출이 실제로 지불에 쓸 수 있는 돈을 뜻하지는 않는다."
    }
  ]],
  ['2023-2-03/33',[
    {
      choices:[
        "여러 사람이 공유하는 놀이 규칙이나 이야기는 서로 모르는 사람도 참여하고 관계를 맺을 수 있게 한다.",
        "놀이를 오래 즐기려면 참여하는 사람들의 수를 작게 유지해야 한다.",
        "서로 잘 아는 사람만 규칙을 쉽게 익힐 수 있어 새 참여자를 받기 어렵다.",
        "온라인 세계가 오래 지속되려면 현실의 놀이와 다른 규칙을 사용해야 한다.",
        "새로운 지역에서는 기존 집단의 규칙을 바꾸는 것이 낯선 사람을 받아들이는 가장 좋은 방법이다."
      ],
      explanation:"여러 사람이 공유하는 놀이 규칙이나 이야기는 서로 모르는 사람도 참여하고 관계를 맺을 수 있게 한다."
    },
    {
      quote:"The rules give people a way to take part before they know one another well.",
      choices:[
        "공유된 규칙이 있으면 친분이 없어도 어떻게 참여할지 알 수 있어 관계를 맺기 쉬워진다.",
        "규칙을 미리 아는 사람들끼리만 어울리므로 새로운 친분이 생기기 어렵다.",
        "낯선 사람이 참여하려면 이미 친한 사람이 만든 별도 규칙부터 배워야 한다.",
        "같은 규칙을 배우는 데 시간이 걸리기 때문에 먼저 친분을 쌓아야 참여할 수 있다.",
        "처음 만난 사람끼리 즐기는 놀이에서는 규칙보다 서로의 배경지식이 더 중요하다."
      ],
      explanation:"공유된 규칙이 있으면 친분이 없어도 어떻게 참여할지 알 수 있어 관계를 맺기 쉬워진다."
    }
  ]],
  ['2023-2-03/34',[
    {
      choices:[
        "환경이 혹독한지는 인간의 느낌이 아니라 그 환경에 사는 생물의 특성과 실제 반응으로 판단해야 한다.",
        "같은 환경에 사는 생물은 온도나 염분의 변화를 비슷하게 견딘다.",
        "생물의 생존 조건을 비교할 때는 온도보다 염분이 더 중요한 기준이다.",
        "사람이 살기 힘든 곳에서도 몸 안에 물을 저장하는 생물은 모두 적응할 수 있다.",
        "환경을 쉽게 설명하려면 과학적 측정값보다 사람이 직관적으로 느낀 정도를 중심으로 써야 한다."
      ],
      explanation:"환경이 혹독한지는 인간의 느낌이 아니라 그 환경에 사는 생물의 특성과 실제 반응으로 판단해야 한다."
    },
    {
      quote:"The words people use to describe their own feelings can hide what is normal for other living things.",
      choices:[
        "사람에게 불편한 조건이 다른 생물에게도 불리하다고 보면 그 생물에게 정상적인 환경을 놓칠 수 있다.",
        "사람이 받은 느낌을 설명할 수 없어서 환경을 연구할 때는 인간의 몸을 관찰할 필요가 없다.",
        "사람의 온도 감각이 다른 생물의 것보다 예민하므로 생물도 같은 조건을 더 약하게 느낀다.",
        "생물에 따른 차이는 염분이 매우 높은 호수에서만 문제가 된다.",
        "생물이 어떤 환경에서 살아남았다는 사실로 그 환경을 모든 생물에게 적합하다고 판단할 수 있다."
      ],
      explanation:"사람에게 불편한 조건이 다른 생물에게도 불리하다고 보면 그 생물에게 정상적인 환경을 놓칠 수 있다."
    }
  ]],
  ['2023-2-03/35',[
    {
      choices:[
        "실제 도로에서 안전하게 판단하려면 교통 규칙과 함께 다른 운전자들의 행동과 상황도 고려해야 한다.",
        "좁은 도로에서는 운전자끼리 서로 양보하기보다 차선을 엄격하게 지켜야 안전하다.",
        "운전 프로그램의 핵심은 차종별 교통 규칙을 가능한 한 많이 외우는 데 있다.",
        "인간 운전자의 판단을 모방하려면 앞차의 이동 속도를 정확히 측정하는 것으로 충분하다.",
        "장애물이 있을 때 차량이 얼마나 빠르게 지나가는지가 교통 시스템의 안전성을 결정한다."
      ],
      explanation:"실제 도로에서 안전하게 판단하려면 교통 규칙과 함께 다른 운전자들의 행동과 상황도 고려해야 한다."
    },
    {
      quote:"A program that expects everyone to act exactly as the rules predict may have trouble choosing what to do next.",
      choices:[
        "정해진 규칙대로만 움직인다고 가정하면 현장에서 나타나는 예외나 양보의 신호에 대응하기 어렵다.",
        "교통 규칙을 예측한 프로그램은 트럭의 크기만 정확히 알면 모든 예외에 대처할 수 있다.",
        "규칙에 어긋난 행동은 인간 운전자도 이해할 수 없으므로 신호가 바뀔 때까지 기다려야 한다.",
        "서로 양보하는 행동이 안전 판단을 방해하므로 모든 차가 동일한 방식으로 움직여야 한다.",
        "프로그램이 실제 행동을 관찰할수록 차선이나 통행 규칙을 넣을 필요가 줄어든다."
      ],
      explanation:"정해진 규칙대로만 움직인다고 가정하면 현장에서 나타나는 예외나 양보의 신호에 대응하기 어렵다."
    }
  ]],
  ['2023-2-03/36',[
    {
      choices:[
        "습관을 바꾸려면 의지만 다지기보다 습관이 시작되는 상황을 찾아 반복할 수 있는 대안을 마련해야 한다.",
        "숙제가 어려울수록 먼저 오래 집중하는 연습을 하고 휴식은 줄여야 한다.",
        "공부 중 휴대폰 사용을 줄이려면 매일 공부가 끝날 때 사용 횟수를 기록하는 것이 가장 중요하다.",
        "습관의 원인이 무엇인지 알아보기보다는 문제가 생길 때마다 다른 방법을 시도해야 한다.",
        "바꾸기 어려운 행동에는 처음부터 크게 노력해야 하며 작은 변화는 도움이 되지 않는다."
      ],
      explanation:"습관을 바꾸려면 의지만 다지기보다 습관이 시작되는 상황을 찾아 반복할 수 있는 대안을 마련해야 한다."
    },
    {
      quote:"Calling it a battle can make a person expect one big effort to settle the matter.",
      choices:[
        "습관 바꾸기를 싸움에 비유하면, 반복해서 조정할 일도 한 번의 큰 결심으로 끝낼 수 있다고 여기기 쉽다.",
        "습관이 생긴 뒤에는 스스로에게 엄격해져야 하므로 큰 결심을 반복하는 편이 좋다는 뜻이다.",
        "공부 습관은 외부의 방해 때문에만 생기므로 의지는 어떤 역할도 하지 않는다는 뜻이다.",
        "휴대폰을 보지 않겠다고 약속하는 일은 숙제가 쉬운 날에만 실천할 수 있다는 뜻이다.",
        "습관 바꾸기에 드는 노력은 꾸준히 확인할수록 커지므로 한 번에 시작해야 한다는 뜻이다."
      ],
      explanation:"습관 바꾸기를 싸움에 비유하면, 반복해서 조정할 일도 한 번의 큰 결심으로 끝낼 수 있다고 여기기 쉽다."
    }
  ]],
  ['2023-2-03/37',[
    {
      choices:[
        "이성은 목표를 이루는 방법을 고르는 데 쓰이고, 어떤 목표를 중요하게 여길지는 감정과 가치의 영향을 받는다.",
        "시리얼을 고를 때 성분표를 비교하면 모든 사람이 같은 결론을 내린다.",
        "사소한 선택은 감정의 영역이므로 그 선택에 논리적인 판단을 적용하기 어렵다.",
        "건강을 중요하게 여기면 맛이나 가족과의 시간은 음식 선택에서 고려할 필요가 없다.",
        "같은 정보를 읽고도 결정을 다르게 하는 사람은 성분표를 제대로 이해하지 못한 것이다."
      ],
      explanation:"이성은 목표를 이루는 방법을 고르는 데 쓰이고, 어떤 목표를 중요하게 여길지는 감정과 가치의 영향을 받는다."
    },
    {
      quote:"The facts on the boxes stay the same, but the person is weighing a different goal.",
      choices:[
        "사실이 같아도 건강이나 가족과 함께하는 시간 중 어디에 무게를 두느냐에 따라 선택이 달라진다.",
        "제품에 표시된 수치는 목표가 달라질 때 그 자체로 달라지므로 다시 측정해야 한다.",
        "어떤 목표를 가졌든 충분히 생각하면 같은 제품이 가장 좋은 선택이 된다.",
        "처음 선택을 바꾸려면 목표를 그대로 둔 채 더 많은 제품 정보를 찾기만 하면 된다.",
        "가족과 아침을 먹으려는 사람은 성분표의 정보를 전혀 활용할 수 없다."
      ],
      explanation:"사실이 같아도 건강이나 가족과 함께하는 시간 중 어디에 무게를 두느냐에 따라 선택이 달라진다."
    }
  ]],
  ['2023-2-03/38',[
    {
      choices:[
        "물고기의 짧은 전기 신호는 가까운 이웃에게 메시지를 보내면서 먼 곳의 신호와 간섭하는 일을 줄일 수 있다.",
        "전기 기관과 일반 근육은 같은 세기로 신호를 내므로 물고기는 둘을 번갈아 사용한다.",
        "물고기들이 서로 가까이 살수록 더 강하고 멀리 가는 신호를 보내는 것이 유리하다.",
        "전기 신호의 모양이 바뀌면 신호를 감지할 수 있는 거리가 반드시 늘어난다.",
        "물고기는 다른 집단의 메시지를 확인하려고 짧은 전기 신호를 사용한다."
      ],
      explanation:"물고기의 짧은 전기 신호는 가까운 이웃에게 메시지를 보내면서 먼 곳의 신호와 간섭하는 일을 줄일 수 있다."
    },
    {
      quote:"The signal reaches only about one or two meters.",
      choices:[
        "신호의 거리가 짧아 여러 무리가 가깝게 살아도 서로의 대화를 덜 방해할 수 있다.",
        "신호의 거리가 짧기에 물고기 한 마리가 여러 집단에 같은 소식을 전하기 더 쉽다.",
        "먼 물고기의 신호를 받을 수 없기 때문에 가까운 개체끼리도 메시지를 주고받기 어렵다.",
        "신호가 짧은 물고기는 다른 무리가 신호를 전부 멈출 때까지 기다려야 한다.",
        "신호가 닿는 거리가 짧다는 사실에서 전기 기관의 세포가 덜 협력한다는 결론을 얻는다."
      ],
      explanation:"신호의 거리가 짧아 여러 무리가 가깝게 살아도 서로의 대화를 덜 방해할 수 있다."
    }
  ]],
  ['2023-2-03/39',[
    {
      choices:[
        "새 질문을 발견하는 일과 기존 방법을 개선하는 일은 서로 다른 창의성이며, 논문 편수만으로 그 가치를 비교하기 어렵다.",
        "복잡한 연구 질문을 고르는 것보다 이미 있는 절차를 바꾸는 것이 언제나 더 창의적이다.",
        "성과가 빨리 나타나는 연구자가 새 연구 질문도 더 잘 찾아낸다.",
        "논문 편수가 같다면 연구 분야가 달라도 성과의 의미가 같다.",
        "같은 분야의 연구자들은 대부분 질문을 고르는 일과 방법을 만드는 일을 같은 비중으로 한다."
      ],
      explanation:"새 질문을 발견하는 일과 기존 방법을 개선하는 일은 서로 다른 창의성이며, 논문 편수만으로 그 가치를 비교하기 어렵다."
    },
    {
      quote:"Both researchers have good ideas, but their work may look different if we count how many papers they publish each year.",
      choices:[
        "오래 걸리는 질문을 고른 연구와 곧바로 활용되는 방법을 만든 연구는 논문 수가 달라도 모두 가치가 있을 수 있다.",
        "논문을 일찍 낸 연구는 새로운 질문을 던진 연구보다 연구 과정이 간단했다는 뜻이다.",
        "연구자가 비슷한 시기에 논문을 내면 두 사람의 창의적인 방식도 같다는 뜻이다.",
        "논문 편수가 적은 연구자는 방법을 개선하는 연구로 바꿔야 좋은 성과를 낸다는 뜻이다.",
        "성과를 제대로 비교하려면 논문 수 대신 각 연구에 걸린 시간만 세면 된다는 뜻이다."
      ],
      explanation:"오래 걸리는 질문을 고른 연구와 곧바로 활용되는 방법을 만든 연구는 논문 수가 달라도 모두 가치가 있을 수 있다."
    }
  ]],
  ['2023-2-03/40',[
    {
      choices:[
        "중력과 몸의 앞뒤 방향은 단서를 주지만 좌우에는 뚜렷한 자연 단서가 적어 구별이 더 어려울 수 있다.",
        "아이들이 먼저 위와 아래를 가리키는 이유는 글자를 읽는 경험이 많기 때문이다.",
        "동물에게는 앞으로 가는 것보다 왼쪽과 오른쪽을 빨리 구별하는 것이 생존에 더 중요하다.",
        "어느 방향이든 구별하는 속도는 사진에 글씨가 있는지만으로 결정된다.",
        "바깥 풍경에서 위와 아래를 구별하는 것보다 좌우를 구별하는 데 더 많은 자연 단서가 있다."
      ],
      explanation:"중력과 몸의 앞뒤 방향은 단서를 주지만 좌우에는 뚜렷한 자연 단서가 적어 구별이 더 어려울 수 있다."
    },
    {
      quote:"If you flip a photo of a forest, the trees may still look normal.",
      choices:[
        "숲의 모습만으로는 본래의 좌우를 알려 주는 단서가 적어, 좌우를 바꾼 장면도 자연스럽게 보일 수 있다.",
        "사진을 좌우로 바꾸면 사람은 사진 속 중력의 방향을 새롭게 느끼게 된다.",
        "자연 사진은 위아래를 뒤집어도 나무의 방향이 같으므로 변화가 거의 느껴지지 않는다.",
        "사진에 동물이 나타나면 어느 쪽에서 보든 원래 좌우를 확실히 알아낼 수 있다.",
        "숲의 색과 밝기는 좌우 반전 여부를 글씨보다 더 잘 알려 주는 단서다."
      ],
      explanation:"숲의 모습만으로는 본래의 좌우를 알려 주는 단서가 적어, 좌우를 바꾼 장면도 자연스럽게 보일 수 있다."
    }
  ]],
  ['2023-2-06/20',[
    {
      choices:[
        "새 기술은 편리함을 주는 동시에 예상하지 못한 비용을 만들 수 있으므로 이익과 위험을 함께 평가해야 한다.",
        "새 농기계의 가치는 물을 얼마나 절약하느냐만으로 평가할 수 있다.",
        "새 기술이 사람의 일자리를 바꾸면 기존 방식으로 돌아가는 것이 가장 안전하다.",
        "기술 도입의 성패는 새 장비로 생기는 일자리 수가 줄어드는지에 달려 있다.",
        "위험을 완전히 알 수 있을 때까지 기술을 적용하지 않는 것이 글의 주된 제안이다."
      ],
      explanation:"새 기술은 편리함을 주는 동시에 예상하지 못한 비용을 만들 수 있으므로 이익과 위험을 함께 평가해야 한다."
    },
    {
      quote:"A tool can have real benefits and still need rules for safety.",
      choices:[
        "도구가 실제로 유용하더라도 누가 어떤 피해를 입을 수 있는지 살피고 안전하게 사용하도록 관리할 필요가 있다.",
        "안전 규칙을 추가해야 하는 도구에는 실질적인 장점이 없다는 뜻이다.",
        "새 도구의 이익이 한번 확인되면 그 도구에서 생긴 다른 문제는 고려할 필요가 없다.",
        "새 도구가 해결하는 문제와 새로 만드는 문제는 같은 종류라는 뜻이다.",
        "위험이 있는 도구는 사용 후에 문제를 관찰해도 안전성을 개선할 수 없다는 뜻이다."
      ],
      explanation:"도구가 실제로 유용하더라도 누가 어떤 피해를 입을 수 있는지 살피고 안전하게 사용하도록 관리할 필요가 있다."
    }
  ]],
  ['2023-2-06/21',[
    {
      choices:[
        "지역의 재료를 살피고 조리하고 나누는 음식 문화는 음식에 지역 이름을 붙이는 것만으로 이어지지 않는다.",
        "음식의 지역성을 판단하는 가장 확실한 방법은 음식 이름에 지명이 포함됐는지 살피는 것이다.",
        "지역 음식을 보존하려면 맛과 영양이 안정적인 수입 재료를 사용하는 편이 좋다.",
        "새로운 식단 지침을 따르면 지역의 식재료와 조리 습관을 별도로 배울 필요가 없다.",
        "가정식 조리법의 가치는 오래된 조리 절차를 한 글자도 바꾸지 않고 지키는 데 있다."
      ],
      explanation:"지역의 재료를 살피고 조리하고 나누는 음식 문화는 음식에 지역 이름을 붙이는 것만으로 이어지지 않는다."
    },
    {
      quote:"One home recipe can mean more than a name on a menu.",
      choices:[
        "가정의 조리법은 어떤 재료가 지역에서 언제 나고 그것을 어떻게 먹고 나누는지 전해 주는 생활 지식이다.",
        "가정식에 지역 지명을 붙이면 사용한 재료가 실제로 어디서 났는지는 중요하지 않다.",
        "한 가지 가정식이 유명해지면 그 요리법이 식단 지침을 완전히 대체한다는 뜻이다.",
        "가정식과 식당 음식의 가치는 주로 요리 이름의 길이와 복잡성에서 갈린다는 뜻이다.",
        "멀리서 온 재료로 만든 요리는 가정에서 먹더라도 언제나 지역 음식이 될 수 없다는 뜻이다."
      ],
      explanation:"가정의 조리법은 어떤 재료가 지역에서 언제 나고 그것을 어떻게 먹고 나누는지 전해 주는 생활 지식이다."
    }
  ]],
  ['2023-2-06/22',[
    {
      choices:[
        "반복 업무를 기계가 맡더라도 사람의 감정을 알아차리고 관계에 맞게 대응하는 능력은 여전히 중요하다.",
        "고객의 불만을 줄이려면 상담원이 기록을 자동화 시스템보다 더 빨리 찾아야 한다.",
        "자동화하기 쉬운 업무에 사람의 시간을 집중하면 고객과의 관계가 더 좋아진다.",
        "고객 문의에서 감정을 살피는 일은 배송 정보가 누락된 경우에만 필요하다.",
        "감정이 복잡한 경우에도 기록이 정확하면 모든 고객에게 같은 설명을 제공해도 된다."
      ],
      explanation:"반복 업무를 기계가 맡더라도 사람의 감정을 알아차리고 관계에 맞게 대응하는 능력은 여전히 중요하다."
    },
    {
      quote:"The right answer may depend on what you need as well as on what the record says.",
      choices:[
        "같은 배송 기록을 보더라도 고객이 단순히 도착 시간을 알고 싶은지 걱정을 해결하고 싶은지에 따라 답변 방식이 달라질 수 있다.",
        "배송 기록이 있다면 고객에게 필요한 정보와 감정은 따로 알아볼 필요가 없다는 뜻이다.",
        "고객에 따라 기록의 사실 자체를 바꾸어 답하는 것이 중요하다는 뜻이다.",
        "기계가 일상적으로 처리하는 문의에는 고객이 어떤 답을 원하는지 파악할 방법이 없다는 뜻이다.",
        "고객의 감정만 알면 배송 기록을 확인하지 않고도 문제를 해결할 수 있다는 뜻이다."
      ],
      explanation:"같은 배송 기록을 보더라도 고객이 단순히 도착 시간을 알고 싶은지 걱정을 해결하고 싶은지에 따라 답변 방식이 달라질 수 있다."
    }
  ]],
  ['2023-2-06/23',[
    {
      choices:[
        "서로 다른 과목에서 공통으로 쓰는 사고방식을 드러내면 학생들이 한 과목에서 배운 내용을 다른 과목에 적용할 수 있다.",
        "학생들이 과목 사이의 차이를 이해하려면 모든 수업에서 비슷한 교재를 사용해야 한다.",
        "글쓰기와 그림 그리기를 함께 가르치려면 두 과목의 활동을 같은 순서로 진행해야 한다.",
        "여러 교과 중 한 과목을 먼저 깊이 가르치는 것이 다른 과목을 연결하는 출발점이다.",
        "수업 과제에서 세부 내용을 되도록 많이 보존하는 것이 여러 교과의 공통 목표다."
      ],
      explanation:"서로 다른 과목에서 공통으로 쓰는 사고방식을 드러내면 학생들이 한 과목에서 배운 내용을 다른 과목에 적용할 수 있다."
    },
    {
      quote:"The passage asks teachers to show students the trunk they share.",
      choices:[
        "여기서 나무의 줄기는 글을 요약하거나 그림을 단순화할 때처럼 서로 다른 과목이 공유하는 사고방식을 가리킨다.",
        "나무의 줄기는 다른 모든 교과의 바탕이 되는 하나의 필수 교과를 가리킨다.",
        "나무의 줄기는 학생들이 수업마다 따라야 할 동일한 평가 기준을 가리킨다.",
        "나무의 줄기는 여러 과목을 하나로 통합해 교과별 차이를 없애는 일을 뜻한다.",
        "나무의 줄기는 학생마다 가장 잘하거나 좋아하는 과목을 찾는 일을 뜻한다."
      ],
      explanation:"여기서 나무의 줄기는 글을 요약하거나 그림을 단순화할 때처럼 서로 다른 과목이 공유하는 사고방식을 가리킨다."
    }
  ]],
  ['2023-2-06/24',[
    {
      choices:[
        "새 표현이 생기고 익숙한 규범이 바뀌는 것은 언어가 새로운 경험과 필요에 맞춰 계속 쓰이는 과정이다.",
        "한 세대의 말이 다음 세대까지 남으려면 사전이 새 어휘를 먼저 만들어 내야 한다.",
        "옛 영어를 이해하기 어려운 주된 이유는 오늘날 화자들이 철자 규칙을 잘 모르기 때문이다.",
        "올바른 표현을 지키려면 새 경험도 이미 존재하는 단어로만 표현해야 한다.",
        "새 단어가 언어를 바꾸더라도 철자와 구두점은 시대에 따라 바뀌지 않는다."
      ],
      explanation:"새 표현이 생기고 익숙한 규범이 바뀌는 것은 언어가 새로운 경험과 필요에 맞춰 계속 쓰이는 과정이다."
    },
    {
      quote:"A form that looks wrong to one generation may become ordinary to another.",
      choices:[
        "표현이 적절한지를 판단하는 관습도 바뀌므로 지금 낯선 표현이 다음 세대에는 흔한 표현이 될 수 있다.",
        "한 세대가 틀렸다고 판단한 말은 다음 세대에서 더 널리 거부될 수 있다는 뜻이다.",
        "새 표현이 받아들여지려면 먼저 이전 세대의 모든 사람이 그 표현을 사용해야 한다.",
        "두 세대가 다른 어휘를 쓰는 경우 사전이 두 집단의 차이를 만들어 냈다는 뜻이다.",
        "세대가 달라지면 예전 글을 읽는 데 필요한 모든 규칙이 사라진다는 뜻이다."
      ],
      explanation:"표현이 적절한지를 판단하는 관습도 바뀌므로 지금 낯선 표현이 다음 세대에는 흔한 표현이 될 수 있다."
    }
  ]],
  ['2023-2-06/29',[
    {
      choices:[
        "설문은 사람이 직접 아는 정보를 얻는 데 유용하지만 기억 오류와 좋아 보이고 싶은 마음이 답에 영향을 줄 수 있다.",
        "설문을 믿으려면 참가자에게 최근의 일만 물어보고 개인 경험에 대해서는 묻지 않아야 한다.",
        "사람들이 설문에서 사실과 다른 답을 하는 이유는 대부분 기억이 정확하지 않기 때문이다.",
        "참여 기록을 확인할 수 없는 질문은 설문으로 어떤 정보도 얻을 수 없다.",
        "연구자가 참가자에게 기대하는 대답을 알려 주면 실제 행동을 더 정확하게 알 수 있다."
      ],
      explanation:"설문은 사람이 직접 아는 정보를 얻는 데 유용하지만 기억 오류와 좋아 보이고 싶은 마음이 답에 영향을 줄 수 있다."
    },
    {
      quote:"A survey reply can be useful without being a perfect record.",
      choices:[
        "설문이 유익하더라도 답이 실제 행동을 정확히 옮겼다고 가정할 수는 없어서 다른 기록이 있으면 대조할 가치가 있다.",
        "설문에서 부정확한 답이 하나라도 나오면 설문 전체는 쓸모없다는 뜻이다.",
        "설문과 기록이 다를 때는 참가자가 언제나 일부러 거짓말한 것으로 판단해야 한다.",
        "사람이 스스로 말한 내용은 기록보다 항상 정확하므로 비교할 필요가 없다는 뜻이다.",
        "참가자가 자기 경험을 알기 때문에 답이 연구자가 기대하는 방향으로 바뀌지 않는다는 뜻이다."
      ],
      explanation:"설문이 유익하더라도 답이 실제 행동을 정확히 옮겼다고 가정할 수는 없어서 다른 기록이 있으면 대조할 가치가 있다."
    }
  ]],
  ['2023-2-06/30',[
    {
      choices:[
        "같은 무역 규정도 비용을 감당하는 능력에 따라 생산자마다 다른 부담을 주므로 규정의 의도와 실제 효과를 함께 봐야 한다.",
        "식품 안전 기준을 모두 없애는 것이 작은 농장과 큰 회사가 공정하게 경쟁하는 유일한 방법이다.",
        "검사비의 액수가 같다면 규모가 다른 농장에도 규정이 같은 부담이 된다.",
        "수입 규정의 효과는 국내 농산물 가격만 보면 충분히 판단할 수 있다.",
        "부유한 나라가 농가를 지원하면 해외 농가가 자국으로 수출하기 쉬워진다."
      ],
      explanation:"같은 무역 규정도 비용을 감당하는 능력에 따라 생산자마다 다른 부담을 주므로 규정의 의도와 실제 효과를 함께 봐야 한다."
    },
    {
      quote:"The rule does not have to name the small farm for this difference to matter.",
      choices:[
        "규정의 문구가 특정 농장을 가리키지 않더라도 비용을 감당하기 어려운 작은 농장에는 사실상 더 큰 장벽이 될 수 있다.",
        "작은 농장 이름을 명시하지 않은 규정은 법적으로 어떤 소규모 생산자에게도 적용되지 않는다.",
        "큰 회사와 작은 농장이 같은 검사를 받는다면 검사 기준이 수출에 미치는 효과도 같다.",
        "규정이 작은 농장을 보호할 목적이 아니면 농장 규모를 따로 고려해선 안 된다는 뜻이다.",
        "검사비가 크다면 수출 농장에 어떤 안전 기준도 적용할 수 없다는 뜻이다."
      ],
      explanation:"규정의 문구가 특정 농장을 가리키지 않더라도 비용을 감당하기 어려운 작은 농장에는 사실상 더 큰 장벽이 될 수 있다."
    }
  ]],
  ['2023-2-06/31',[
    {
      choices:[
        "환경 규제에 대응해 생산 방식을 바꾸면 오염을 줄이면서 제품과 생산 과정도 개선할 수 있다.",
        "화훼 재배 과정에서 꽃의 품질을 유지하려면 이전과 같은 종류의 농약을 계속 사용해야 한다.",
        "온실의 오염을 줄이는 가장 효과적인 방법은 재배하는 꽃의 종류를 한 가지로 정하는 것이다.",
        "정부의 농약 기준은 재배업자의 생산 기술이 이미 개선된 뒤에 생긴다.",
        "꽃이 자라는 조건을 더 잘 통제하면 농약과 물 사용량을 함께 늘려야 한다."
      ],
      explanation:"환경 규제에 대응해 생산 방식을 바꾸면 오염을 줄이면서 제품과 생산 과정도 개선할 수 있다."
    },
    {
      quote:"Lower pollution did not have to mean a lower quality product.",
      choices:[
        "꽃 재배 사례는 환경 기준을 지키는 과정이 품질 저하로 이어질 필요가 없고 새로운 생산 방법이 두 목표를 함께 달성할 수 있음을 보여 준다.",
        "품질이 낮아지지 않은 것은 재배업자가 실제로 농약을 줄이지 않았기 때문이라는 뜻이다.",
        "오염을 줄이려면 꽃 재배에 필요한 품질 기준부터 낮추어야 한다는 뜻이다.",
        "농약 사용을 줄이면 모든 생산 시설이 비용 없이 즉시 개선된다는 뜻이다.",
        "물 순환 방식으로는 오염을 줄일 수 있지만 온실에서 자라는 꽃의 상태에는 영향을 줄 수 없다."
      ],
      explanation:"꽃 재배 사례는 환경 기준을 지키는 과정이 품질 저하로 이어질 필요가 없고 새로운 생산 방법이 두 목표를 함께 달성할 수 있음을 보여 준다."
    }
  ]],
  ['2023-2-06/32',[
    {
      choices:[
        "일의 가치를 매길 때는 걸린 시간과 함께 숙련된 해결 능력과 고객이 얻은 결과를 살펴야 한다.",
        "같은 결과라면 더 오래 걸린 작업이 더 많은 노력을 보여 주기 때문에 가격이 높아야 한다.",
        "수리 기술을 평가하는 가장 쉬운 방법은 기사에게 작업의 모든 절차를 설명하게 하는 것이다.",
        "빠르게 완료한 수리에 높은 요금을 책정할 수 있는 경우는 작업이 고객에게 처음인 때뿐이다.",
        "고객이 수리 과정에 참여하면 수리 결과의 가치와 걸린 시간이 비례하게 된다."
      ],
      explanation:"일의 가치를 매길 때는 걸린 시간과 함께 숙련된 해결 능력과 고객이 얻은 결과를 살펴야 한다."
    },
    {
      quote:"They can see how much time the worker spent even if they cannot see how much training the work took.",
      choices:[
        "고객은 소요 시간은 쉽게 볼 수 있지만 그 시간을 줄인 기술과 훈련은 보기 어려워 숙련의 가치를 과소평가할 수 있다.",
        "긴 시간이 걸린 수리공이 보이지 않는 훈련까지 더 많이 받았다고 볼 수 있다는 뜻이다.",
        "고객이 기술자의 훈련 과정에 직접 참여하면 수리 시간이 가치의 유일한 기준이 된다는 뜻이다.",
        "작업 시간을 쉽게 파악할 수 있으므로 복구된 파일의 상태까지 비교할 필요가 없다는 뜻이다.",
        "빨리 수리한 기술자는 복잡한 문제를 피했기에 고객에게 제공한 가치도 작다는 뜻이다."
      ],
      explanation:"고객은 소요 시간은 쉽게 볼 수 있지만 그 시간을 줄인 기술과 훈련은 보기 어려워 숙련의 가치를 과소평가할 수 있다."
    }
  ]],
  ['2023-2-06/33',[
    {
      choices:[
        "나이가 들어 지식이 많아져도 책의 낯선 관점을 충분히 생각해 보면 배울 기회를 놓치지 않을 수 있다.",
        "책이 사람의 생각을 오래 바꾸는 시기는 어린 시절로 제한된다.",
        "스스로 판단하려면 책을 읽을 때 기존 생각과 다른 주장은 빨리 걸러내는 것이 좋다.",
        "책에서 배운 내용을 제대로 이해하려면 글쓴이의 주장에 동의해야 한다.",
        "어린 독자는 경험이 적어서 새로운 생각을 읽어도 생활 속에 적용하기 어렵다."
      ],
      explanation:"나이가 들어 지식이 많아져도 책의 낯선 관점을 충분히 생각해 보면 배울 기회를 놓치지 않을 수 있다."
    },
    {
      quote:"It is possible to disagree with a writer after thinking seriously about what the writer says.",
      choices:[
        "새 생각을 열린 태도로 검토하는 것과 마지막에 그 생각을 받아들이는 것은 다른 일이다.",
        "글쓴이를 진지하게 생각한다는 것은 결국 그 주장에 동의한다는 뜻이다.",
        "독립적으로 생각하려면 글쓴이의 이유를 검토하기 전에 반대부터 해야 한다는 뜻이다.",
        "의견이 다른 책은 같은 주장을 반복해서 읽어도 배울 점이 없다는 뜻이다.",
        "독서에서 자신의 생각을 지키려면 낯선 의견을 들어 보는 일을 피해야 한다는 뜻이다."
      ],
      explanation:"새 생각을 열린 태도로 검토하는 것과 마지막에 그 생각을 받아들이는 것은 다른 일이다."
    }
  ]],
  ['2023-2-06/34',[
    {
      choices:[
        "많은 사람이 믿는 생각도 실제 근거와 타당성을 따로 확인해야 하며, 그 검토가 변화를 만들 수 있다.",
        "새 주장이 기존 상식과 다르면 다수의 지지를 먼저 얻을 때까지 판단을 미뤄야 한다.",
        "역사적 변화는 주로 많은 사람이 새로운 생각을 동시에 떠올렸을 때 일어났다.",
        "널리 받아들여진 생각은 사회를 안정시키므로 그 근거를 다시 확인할 필요가 적다.",
        "다른 의견을 말하는 사람이 있으면 소수 의견을 다수 의견보다 먼저 받아들여야 한다."
      ],
      explanation:"많은 사람이 믿는 생각도 실제 근거와 타당성을 따로 확인해야 하며, 그 검토가 변화를 만들 수 있다."
    },
    {
      quote:"The size of a group tells us how a lot of people agree, not why they agree.",
      choices:[
        "동의하는 사람이 많다는 사실만으로는 그 생각을 지지하는 이유가 충분한지 판단할 수 없다.",
        "다수의 의견에는 이유가 없고 소수의 의견에는 언제나 타당한 이유가 있다는 뜻이다.",
        "많은 사람의 지지를 받은 주장이 사실이라도 실제 탐구에는 사용할 수 없다는 뜻이다.",
        "찬성자 수를 모르면 어떤 생각에 근거가 있는지 전혀 확인할 수 없다는 뜻이다.",
        "다수의 의견을 확인한 다음에는 소수 의견의 이유를 조사할 필요가 없다는 뜻이다."
      ],
      explanation:"동의하는 사람이 많다는 사실만으로는 그 생각을 지지하는 이유가 충분한지 판단할 수 없다."
    }
  ]],
  ['2023-2-06/35',[
    {
      choices:[
        "런던 택시 운전의 사례는 길 이름 암기를 넘어 공간 관계를 익히는 일에 기억력이 오래 활용된다는 것을 보여 준다.",
        "런던 택시 시험은 복잡한 도시에 사는 사람 누구나 별다른 준비 없이 통과할 수 있다.",
        "런던 택시 운전사가 되는 핵심은 도로 연결보다 도로 이름을 빠르게 외우는 데 있다.",
        "택시 운전사 뇌의 차이는 도시를 배운 경험과 관계없이 출생 때부터 확정된다.",
        "운전 시험에 필요한 기억은 매번 다르므로 여러 경로를 반복해서 학습할 필요가 없다."
      ],
      explanation:"런던 택시 운전의 사례는 길 이름 암기를 넘어 공간 관계를 익히는 일에 기억력이 오래 활용된다는 것을 보여 준다."
    },
    {
      quote:"Learning a city means more than remembering a list of names.",
      choices:[
        "운전사는 길을 개별 정보로 저장하는 데 그치지 않고 서로 어떻게 이어지는지 알아야 실제 경로를 계획할 수 있다.",
        "거리 이름을 외우는 일은 도시를 배울 때 아무 도움이 되지 않는다는 뜻이다.",
        "같은 거리 이름을 많이 외우면 방향 전환이나 거리 사이의 연결은 따로 볼 필요가 없다는 뜻이다.",
        "뇌의 공간 기억 영역의 크기만 알면 택시 운전 시험 합격 여부를 정확히 판단할 수 있다.",
        "운행할 경로를 기억하는 일은 손님이 길을 물어볼 때만 필요하다는 뜻이다."
      ],
      explanation:"운전사는 길을 개별 정보로 저장하는 데 그치지 않고 서로 어떻게 이어지는지 알아야 실제 경로를 계획할 수 있다."
    }
  ]],
  ['2023-2-06/36',[
    {
      choices:[
        "수입 철강에 붙인 관세는 철강업을 보호할 수 있지만 철강을 재료로 쓰는 다른 업종에는 비용이 될 수 있다.",
        "관세 정책의 효과는 수입품 가격만 보면 알 수 있어 국내 산업의 비용을 살필 필요가 없다.",
        "철강 관세가 생기면 자동차 업체와 철강 업체는 항상 같은 정도로 이익을 얻는다.",
        "철강 가격이 오를 때 자동차 업체는 판매량과 고용을 유지하면서 가격을 꼭 낮추게 된다.",
        "철강업 보호 정책이 자동차 시장에 영향을 주면 처음 정한 정책 목표가 반드시 실패한다."
      ],
      explanation:"수입 철강에 붙인 관세는 철강업을 보호할 수 있지만 철강을 재료로 쓰는 다른 업종에는 비용이 될 수 있다."
    },
    {
      quote:"The rule may do part of what its makers wanted and still have a cost elsewhere.",
      choices:[
        "관세로 철강업의 경쟁을 돕는 목표는 일부 이루어져도 자동차 업체의 비용이나 고용에는 문제가 생길 수 있다.",
        "국내 철강업 보호가 일부 성공했다면 자동차 업종에서 비용이 늘었을 가능성은 없다.",
        "관세의 비용은 외국 철강 판매자가 전부 부담하므로 국내 생산자의 계산에는 들어가지 않는다.",
        "관세 때문에 자동차 업체의 비용이 늘면 철강업 보호도 전혀 이루어지지 않았다는 뜻이다.",
        "자동차 가격이 변화하면 그 영향을 줄이기 위해 철강 업체의 생산 비용이 반드시 떨어진다는 뜻이다."
      ],
      explanation:"관세로 철강업의 경쟁을 돕는 목표는 일부 이루어져도 자동차 업체의 비용이나 고용에는 문제가 생길 수 있다."
    }
  ]],
  ['2023-2-06/37',[
    {
      choices:[
        "지역을 보호하더라도 기후 변화로 서식 조건이 달라지면 그곳에서만 사는 종은 살아남기 어렵다.",
        "보호 구역의 면적을 크게 하면 변화한 기후 조건도 쉽게 이전 상태로 돌릴 수 있다.",
        "코스타리카에서 황금두꺼비가 사라진 주된 까닭은 보호된 숲에서 나무를 직접 베어냈기 때문이다.",
        "살던 숲이 건조해지면 같은 종이 많이 사는 다른 곳으로 이동할 수 있어 문제가 작다.",
        "구름이 더 높은 곳에 머물면 숲이 받는 수분이 늘어나 지역 종이 살기 좋아진다."
      ],
      explanation:"지역을 보호하더라도 기후 변화로 서식 조건이 달라지면 그곳에서만 사는 종은 살아남기 어렵다."
    },
    {
      quote:"A sign saying that a forest is protected cannot keep its clouds in place.",
      choices:[
        "사람의 직접적인 훼손을 막는 조치만으로는 온난화가 구름 높이와 숲의 수분에 미치는 영향을 차단할 수 없다.",
        "보호 구역의 표지판은 의미가 없으므로 사람의 벌목이나 개발을 막아도 종 보전에 도움이 되지 않는다.",
        "숲에서 구름의 높이를 조절하면 바로 황금두꺼비가 다른 지역에서도 번식할 수 있다.",
        "숲을 보호한다는 표지판을 세우면 구름이 지나는 방향이 바뀌어 숲이 건조해진다는 뜻이다.",
        "숲이 건조해져도 보호 구역 지정으로 그곳에만 사는 종의 생존이 보장된다는 뜻이다."
      ],
      explanation:"사람의 직접적인 훼손을 막는 조치만으로는 온난화가 구름 높이와 숲의 수분에 미치는 영향을 차단할 수 없다."
    }
  ]],
  ['2023-2-06/38',[
    {
      choices:[
        "두 일이 함께 나타난다는 관찰만으로 원인을 정할 수 없으며, 다른 조건을 비슷하게 유지한 실험이 원인 판단에 도움이 된다.",
        "관찰 대상을 넓히면 아침 식사와 운동이 동시에 달라도 어느 쪽이 원인인지 결정할 수 있다.",
        "실험에서 원인을 찾으려면 의미 있어 보이는 조건을 가능한 많이 한꺼번에 바꿔야 한다.",
        "실제 집단을 관찰하는 방법은 연구 가설을 세우는 데에도 쓸 수 없다.",
        "두 집단의 결과가 다르면 두 집단이 가장 자주 하는 행동이 원인이라고 볼 수 있다."
      ],
      explanation:"두 일이 함께 나타난다는 관찰만으로 원인을 정할 수 없으며, 다른 조건을 비슷하게 유지한 실험이 원인 판단에 도움이 된다."
    },
    {
      quote:"Seeing two things happen together is a start.",
      choices:[
        "두 현상이 함께 일어나는 관찰은 원인 후보를 알려 줄 뿐이며, 다른 후보와 구분하는 비교가 더 필요하다.",
        "두 현상이 함께 일어났다는 사실에서 어느 쪽이 먼저 원인이 되었는지 바로 판단할 수 있다.",
        "함께 일어나는 두 일이 있으면 둘 중 하나는 연구할 가치가 없다는 뜻이다.",
        "두 현상이 연관돼 보이면 다른 조건을 비슷하게 하는 실험은 오히려 방해된다는 뜻이다.",
        "연구자는 관찰한 관계가 실제일 때만 실험으로 확인할 수 있다는 뜻이다."
      ],
      explanation:"두 현상이 함께 일어나는 관찰은 원인 후보를 알려 줄 뿐이며, 다른 후보와 구분하는 비교가 더 필요하다."
    }
  ]],
  ['2023-2-06/39',[
    {
      choices:[
        "다양한 식물성 식품을 먹으면 한 가지 식품에 치우칠 때보다 여러 종류의 식물 성분과 영양분을 섭취할 수 있다.",
        "식물성 식품은 색이 짙을수록 모든 영양소가 더 많이 들어 있다.",
        "지중해식 식단의 주된 장점은 보라색 식품만 골라서 먹는 데 있다.",
        "식물의 색은 보기에 좋을 뿐 먹을 때 들어오는 성분의 차이와는 관계가 없다.",
        "같은 양이라면 어떤 식물성 식품을 고르든 종류가 달라져도 얻는 성분은 같다."
      ],
      explanation:"다양한 식물성 식품을 먹으면 한 가지 식품에 치우칠 때보다 여러 종류의 식물 성분과 영양분을 섭취할 수 있다."
    },
    {
      quote:"A colorful plate can be an easy way to think about that difference.",
      choices:[
        "알록달록한 접시는 색 자체를 먹으라는 뜻이 아니라 여러 식물을 골라 다양한 성분을 섭취하는 모습을 떠올리게 한다.",
        "접시가 알록달록하면 음식의 실제 영양분을 확인할 필요가 없다는 뜻이다.",
        "같은 식물을 물들여 색만 다르게 하면 다른 식물 성분을 먹은 효과를 낼 수 있다.",
        "식단을 다양하게 구성하려면 색이 없는 곡류나 견과류부터 제외해야 한다는 뜻이다.",
        "채소와 과일의 색이 다르면 영양소의 종류가 전부 겹치지 않는다는 뜻이다."
      ],
      explanation:"알록달록한 접시는 색 자체를 먹으라는 뜻이 아니라 여러 식물을 골라 다양한 성분을 섭취하는 모습을 떠올리게 한다."
    }
  ]],
  ['2023-2-06/40',[
    {
      choices:[
        "고개를 끄덕이는 동작은 동의의 표현일 뿐 아니라, 의식하지 않는 동안 대상에 대한 선호에도 영향을 줄 수 있다.",
        "고개 움직임은 자신의 선호를 표현하지만 대상에 대한 느낌을 바꿀 수는 없다.",
        "사람들은 좌우로 움직이는 그림을 볼 때 위아래로 움직이는 그림보다 언제나 더 즐거워한다.",
        "대상을 좋게 평가하려면 먼저 고개를 의식적으로 끄덕이기로 결정해야 한다.",
        "움직이는 그림을 본 실험에서 참가자의 선호를 바꾼 주된 요인은 그림의 색 차이였다."
      ],
      explanation:"고개를 끄덕이는 동작은 동의의 표현일 뿐 아니라, 의식하지 않는 동안 대상에 대한 선호에도 영향을 줄 수 있다."
    },
    {
      quote:"The passage suggests that a similar movement may still affect how an item feels, even when a person does not notice why.",
      choices:[
        "좋아한다는 신호를 보내려는 의도가 없어도 우연히 따라 한 끄덕임 같은 동작이 대상의 느낌에 작용했을 수 있다.",
        "참가자들이 끄덕일 의도가 없었다는 사실은 몸의 움직임이 선호와 무관함을 보여 준다.",
        "고개를 움직일 수 없으면 화면 속 그림의 특징을 제대로 보고 평가하지 못한다는 뜻이다.",
        "관찰하라는 지시보다 좋다고 답하라는 지시가 참가자의 선호에 더 영향을 미쳤다는 뜻이다.",
        "고개 움직임이 의식되지 않을 때는 참가자가 실험 질문에도 의식적으로 답하지 못한다는 뜻이다."
      ],
      explanation:"좋아한다는 신호를 보내려는 의도가 없어도 우연히 따라 한 끄덕임 같은 동작이 대상의 느낌에 작용했을 수 있다."
    }
  ]],
  ['2023-3-07/20',[
    {
      choices:[
        "휴대전화는 알림 소리가 없어도 주의를 끌 수 있어, 잠시 떨어져 두는 것이 마음 편히 쉬는 데 도움이 된다.",
        "혼자 있을 때 알림을 끄면 휴대전화를 멀리하는 것과 같은 효과를 얻을 수 있다.",
        "휴대전화 알림 때문에 생기는 불안은 대부분 누가 연락했는지 알 수 없어서 생긴다.",
        "휴대전화를 필요한 상황에도 쓰지 않아야 쉬는 시간의 긴장이 줄어든다.",
        "쉬는 동안 휴대전화를 덜 보는 가장 좋은 방법은 매번 받은 연락을 빠르게 처리하는 것이다."
      ],
      explanation:"휴대전화는 알림 소리가 없어도 주의를 끌 수 있어, 잠시 떨어져 두는 것이 마음 편히 쉬는 데 도움이 된다."
    },
    {
      quote:"A silent phone can still be a reminder of unfinished business.",
      choices:[
        "휴대전화의 존재만으로도 아직 확인하지 않은 일이 있다는 생각이 들어 주의가 기기로 돌아갈 수 있다.",
        "소리가 나지 않으면 사용자의 마음은 더 이상 휴대전화에 영향을 받지 않는다.",
        "휴대전화에서 끝내지 못한 일은 항상 소리 없는 알림으로 표시된다.",
        "휴대전화를 멀리 두면 연락해야 할 일이 실제로 없어지는 경우가 많다.",
        "중요한 연락이 오지 않는 시간에는 휴대전화를 눈앞에 두어도 주의가 산만해지지 않는다."
      ],
      explanation:"휴대전화의 존재만으로도 아직 확인하지 않은 일이 있다는 생각이 들어 주의가 기기로 돌아갈 수 있다."
    }
  ]],
  ['2023-3-07/23',[
    {
      choices:[
        "온라인 소통은 관계를 도울 수 있지만, 선별된 삶과 자신을 비교하다 보면 소외감이 커지고 화면에 더 의존할 수 있다.",
        "멀리 떠난 친구와 연락하려면 온라인에서는 실제 생활의 어려움을 보여 주지 않는 편이 좋다.",
        "소셜 미디어에서 다른 사람의 생활을 많이 볼수록 대면 관계에서도 자신감이 높아진다.",
        "온라인 관계가 대면 관계와 다른 이유는 소셜 미디어가 친분의 지속 기간을 줄이기 때문이다.",
        "휴대전화는 이미 친한 친구와 연락할 때는 관계를 약하게 하지만 새 친구를 사귀는 데는 도움이 된다."
      ],
      explanation:"온라인 소통은 관계를 도울 수 있지만, 선별된 삶과 자신을 비교하다 보면 소외감이 커지고 화면에 더 의존할 수 있다."
    },
    {
      quote:"The very same tool can help two friends stay close or deepen a feeling of distance.",
      choices:[
        "온라인 도구의 효과는 사용 방식에 달려 있어, 연락을 이어 주는 데 쓰일 수도 있고 비교와 회피의 악순환에 쓰일 수도 있다.",
        "온라인 도구로 연락을 자주 하면 친구 사이의 물리적인 거리가 언제나 심리적인 거리로 이어진다.",
        "온라인에서 보이는 사람들의 일상은 실제 모습과 같으므로 비교가 정확해진다는 뜻이다.",
        "화면에서 느끼는 소외감은 이용 시간을 줄이는 계기가 되어 자연스럽게 대면 활동을 늘린다.",
        "멀리 있는 친구와의 직접 통화는 소셜 미디어와 달리 관계에 영향을 주지 않는다는 뜻이다."
      ],
      explanation:"온라인 도구의 효과는 사용 방식에 달려 있어, 연락을 이어 주는 데 쓰일 수도 있고 비교와 회피의 악순환에 쓰일 수도 있다."
    }
  ]],
  ['2023-3-07/24',[
    {
      choices:[
        "멜로디의 큰 도약은 듣는 사람에게 돌아올 방향을 예상하게 하며, 작곡가는 그 기대를 이용해 놀라움과 긴장을 조절한다.",
        "멜로디에서 큰 도약이 일어나면 다음 음은 반드시 처음 음으로 돌아가야 한다.",
        "청자는 익숙한 작은 음정의 움직임보다 큰 음정의 변화를 알아차리기 어렵다.",
        "곡을 듣는 사람이 예상한 방향으로 음이 움직이면 긴장감은 모두 사라진다.",
        "작곡가는 화음의 종류를 바꾸어야만 다음 음에 대한 청자의 기대를 만들 수 있다."
      ],
      explanation:"멜로디의 큰 도약은 듣는 사람에게 돌아올 방향을 예상하게 하며, 작곡가는 그 기대를 이용해 놀라움과 긴장을 조절한다."
    },
    {
      quote:"It gives the listener part of what they expect without ending the feeling of tension.",
      choices:[
        "도약 뒤 반대 방향으로 일부 돌아오는 음은 기대를 조금 충족시키면서도 선율이 아직 끝나지 않았다는 느낌을 남긴다.",
        "큰 도약을 들은 사람은 다음 음이 더 큰 폭으로 같은 방향으로 움직이기를 기대한다.",
        "기대했던 방향의 음이 나오면 긴장이 완전히 사라져 한 구절이 반드시 끝난다.",
        "다음 음은 앞의 큰 도약과 무관하므로 처음 음을 향하는 움직임에 특별한 역할이 없다.",
        "돌아오는 음이 첫 음과 정확히 같기 때문에 처음 도약이 주었던 놀라움도 모두 없어졌다는 뜻이다."
      ],
      explanation:"도약 뒤 반대 방향으로 일부 돌아오는 음은 기대를 조금 충족시키면서도 선율이 아직 끝나지 않았다는 느낌을 남긴다."
    }
  ]],
  ['2023-3-07/29',[
    {
      choices:[
        "유인원의 높은 지능은 복잡한 사회생활만으로 설명하기 어려워, 그 능력이 처음 발달한 다른 배경도 살펴야 한다.",
        "유인원의 몸에 비해 큰 뇌는 거울 속 모습을 알아보는 훈련 때문에 발달했다.",
        "집단 속 경쟁에서 생기는 문제만 설명하면 모든 유인원의 지능 발달을 충분히 설명할 수 있다.",
        "오랑우탄은 다른 유인원보다 동료를 자주 만나기 때문에 유독 복잡한 사회 능력을 얻었다.",
        "무리생활을 하는 원숭이와 유인원은 몸 크기에 비해 비슷한 크기의 뇌를 가진다."
      ],
      explanation:"유인원의 높은 지능은 복잡한 사회생활만으로 설명하기 어려워, 그 능력이 처음 발달한 다른 배경도 살펴야 한다."
    },
    {
      quote:"Orangutans are intelligent even though they meet their neighbors relatively rarely.",
      choices:[
        "동료를 드물게 만나는 동물도 높은 지능을 보인다는 점은 사회적 접촉이 지능의 발달을 설명하는 유일한 요인이 아님을 보여 준다.",
        "오랑우탄의 지능이 높다는 사실은 오랑우탄이 실제로 다른 유인원보다 더 자주 동료를 만난다는 증거다.",
        "사회생활은 지능을 사용하는 데 어떤 도움도 주지 않았다는 결론을 얻을 수 있다.",
        "오랑우탄의 생활에서 예외가 발견되면 유인원 간 뇌 크기 비교는 의미를 잃는다는 뜻이다.",
        "오랑우탄 사례에서 유인원의 지능이 먹이 획득을 위해 생겼다는 사실이 확실히 입증된다."
      ],
      explanation:"동료를 드물게 만나는 동물도 높은 지능을 보인다는 점은 사회적 접촉이 지능의 발달을 설명하는 유일한 요인이 아님을 보여 준다."
    }
  ]],
  ['2023-3-07/30',[
    {
      choices:[
        "익힌 음식은 씹기 쉬워져 치아의 역할뿐 아니라 식사에 쓰는 시간과 그 밖의 활동 시간에도 영향을 준다.",
        "조리로 음식이 부드러워지면 단단한 재료를 부수는 치아가 더 많이 필요해진다.",
        "사람마다 음식을 씹는 시간이 다른 것은 조리보다 먹을 수 있는 식재료 수에 달려 있다.",
        "음식을 익히는 일은 식사 준비에는 영향을 주지만 음식을 씹는 데 드는 노력은 줄이지 못한다.",
        "씹는 시간이 줄면 식사에 쓰던 시간이 불가피하게 추가로 요리하는 데 전부 쓰인다."
      ],
      explanation:"익힌 음식은 씹기 쉬워져 치아의 역할뿐 아니라 식사에 쓰는 시간과 그 밖의 활동 시간에도 영향을 준다."
    },
    {
      quote:"The effect of cooking therefore reaches beyond the meal itself.",
      choices:[
        "적게 씹고도 먹을 수 있게 되면 식사에서 절약한 시간을 도구를 만들거나 거처를 손보는 데 쓸 수 있다.",
        "조리가 식사를 넘어 영향을 준다는 말은 음식을 익히면 하루에 먹어야 하는 횟수가 늘어난다는 뜻이다.",
        "조리가 치아의 역할을 바꾸더라도 식사 밖 활동의 시간은 온전히 그대로라는 뜻이다.",
        "익힌 음식을 씹어 아낀 시간은 음식을 다시 잘게 써는 데 모두 들어간다는 뜻이다.",
        "식사 시간이 줄었다는 사실은 익힌 음식이 생음식보다 영양가가 언제나 높다는 뜻이다."
      ],
      explanation:"적게 씹고도 먹을 수 있게 되면 식사에서 절약한 시간을 도구를 만들거나 거처를 손보는 데 쓸 수 있다."
    }
  ]],
  ['2023-3-07/31',[
    {
      choices:[
        "배움은 새로운 정보로 기존 이해를 고치면서, 이미 알던 내용을 다른 방식으로 활용할 수 있게 한다.",
        "어릴 때 배운 잘못된 내용을 잊어야만 같은 주제를 새롭게 이해할 수 있다.",
        "새로운 정보는 이전 경험을 대신할 뿐 그 경험이 갖는 의미를 바꾸지는 않는다.",
        "기존에 알던 내용을 계속 알아볼 수 있다면 생각은 아직 바뀌지 않은 것이다.",
        "다른 사람의 관점을 이해하려면 자신이 이전에 믿었던 내용을 그대로 계속 믿어야 한다."
      ],
      explanation:"배움은 새로운 정보로 기존 이해를 고치면서, 이미 알던 내용을 다른 방식으로 활용할 수 있게 한다."
    },
    {
      quote:"The child can still recognize pictures of Santa, explain the story, and understand why a younger child might believe it.",
      choices:[
        "산타를 실제 인물로 믿지 않게 된 뒤에도 이야기에 대한 기억을 활용해 이야기와 동생의 관점을 이해할 수 있다.",
        "산타 그림을 알아본다는 것은 아이가 여전히 이전과 똑같이 산타를 실제라고 믿는다는 뜻이다.",
        "어린 동생의 관점을 알아보려면 그 이야기를 처음부터 믿지 않았어야 한다는 뜻이다.",
        "새롭게 배운 사실은 이야기의 정확한 내용을 떠올리는 능력을 없앤다는 뜻이다.",
        "산타 이야기를 설명할 수 있다는 사실에서 새로운 사실을 이해하는 데 오래된 지식은 방해가 된다고 볼 수 있다."
      ],
      explanation:"산타를 실제 인물로 믿지 않게 된 뒤에도 이야기에 대한 기억을 활용해 이야기와 동생의 관점을 이해할 수 있다."
    }
  ]],
  ['2023-3-07/39',[
    {
      choices:[
        "널리 알려진 스포츠도 지역과 집단, 개인의 생활에 따라 의미와 중요성이 달라진다.",
        "어떤 스포츠가 전국적으로 유명하면 개인도 그 스포츠에 똑같은 흥미를 갖는다.",
        "스포츠의 문화적 의미를 비교하려면 국제 경기 규칙의 차이만 보면 된다.",
        "같은 이름의 스포츠라면 나라가 달라도 사람들이 떠올리는 경기는 항상 같다.",
        "지역마다 스포츠에 대한 관심의 차이는 있지만 뉴스에 자주 등장하는지는 그 차이와 관계가 없다."
      ],
      explanation:"널리 알려진 스포츠도 지역과 집단, 개인의 생활에 따라 의미와 중요성이 달라진다."
    },
    {
      quote:"Even a widely shared interest does not define everyone's experience in the same way.",
      choices:[
        "어떤 사회에서 축구가 널리 알려져 있더라도 모든 사람이 축구를 같은 정도로 즐기거나 일상에서 접하는 것은 아니다.",
        "많은 사람이 축구를 보고 즐긴다는 사실로 그 문화에서 축구가 중요하다고 판단할 수 없다는 뜻이다.",
        "한 개인이 럭비를 좋아하면 그 지역에 사는 사람들도 축구보다 럭비에 관심이 높다는 뜻이다.",
        "널리 알려진 스포츠라도 국경이 바뀌면 그 스포츠가 갖는 문화적 의미가 완전히 사라진다는 뜻이다.",
        "같은 스포츠를 다르게 경험하는 주된 이유는 지역에 따른 경기 규칙 차이뿐이라는 뜻이다."
      ],
      explanation:"어떤 사회에서 축구가 널리 알려져 있더라도 모든 사람이 축구를 같은 정도로 즐기거나 일상에서 접하는 것은 아니다."
    }
  ]],
  ['2023-2-09/40',[
    {
      choices:[
        "돕는 행동의 효과는 동기와 무관할 수 있지만, 어떤 동기에서 시작했는지에 따라 도움이 지속되는 기간은 달라질 수 있다.",
        "재난 보도를 듣고 괴로움을 느낀 사람만이 장기적으로 지원을 유지한다.",
        "어떤 이유로 선물을 주었는지 알면 받는 사람이 그 선물을 어떻게 사용할지도 알 수 있다.",
        "재난 직후에 한 도움은 이후에 한 도움보다 항상 효과가 작다.",
        "남에게 도움을 주는 사람은 대개 하나의 이유만 가지므로 두 동기가 겹치는 경우는 드물다."
      ],
      explanation:"돕는 행동의 효과는 동기와 무관할 수 있지만, 어떤 동기에서 시작했는지에 따라 도움이 지속되는 기간은 달라질 수 있다."
    },
    {
      quote:"After the first gift, the giver may no longer feel as upset.",
      choices:[
        "자신의 괴로움을 덜려고 돕던 사람은 마음이 진정되면, 받는 사람의 어려움이 계속되어도 도움을 멈출 수 있다.",
        "처음 도움을 주면 받는 사람의 어려움이 당일 모두 해결되어 다시 도울 이유가 없다는 뜻이다.",
        "주는 사람이 처음보다 편해진다는 사실에서 그가 받는 사람에게 아무런 도움도 주지 않았다고 볼 수 있다.",
        "마음이 편해진 기부자는 자신의 동기와 관계없이 반드시 계속 지원하게 된다는 뜻이다.",
        "한 번 도움을 주고 마음이 나아진 사람은 이후에 다른 종류의 재난도 돕지 않는다는 뜻이다."
      ],
      explanation:"자신의 괴로움을 덜려고 돕던 사람은 마음이 진정되면, 받는 사람의 어려움이 계속되어도 도움을 멈출 수 있다."
    }
  ]],
  ['2024-2-10/23',[
    {
      choices:[
        "기쁨과 고통은 순간마다 고정된 것이 아니며, 한쪽으로 크게 바뀐 뒤 몸이 균형을 되찾는 반응까지 함께 살펴야 한다.",
        "기쁨과 고통은 한 번 변하면 이전 수준으로 돌아오지 않는다.",
        "어떤 감정을 오래 느끼는지는 처음 경험의 강도만으로 판단할 수 있다.",
        "몸이 균형을 유지하는 가장 좋은 방법은 불편한 감정을 즉시 없애는 것이다.",
        "기분이 잠깐 좋아졌다면 그 뒤에 달라지는 기분은 앞선 경험과 관계가 없다."
      ],
      explanation:"기쁨과 고통은 순간마다 고정된 것이 아니며, 한쪽으로 크게 바뀐 뒤 몸이 균형을 되찾는 반응까지 함께 살펴야 한다."
    },
    {
      quote:"Think of a scale that moves when you put extra weight on one side.",
      choices:[
        "저울은 한쪽 감정이 크게 움직인 뒤 몸이 반대 방향의 반응을 일으키며 균형으로 돌아가려는 관계를 나타낸다.",
        "저울은 사람이 경험마다 느끼는 기쁨과 고통을 숫자로 정확하게 측정할 수 있음을 나타낸다.",
        "추를 올린 저울은 한 번 기운 몸의 상태가 다시는 반대 방향으로 움직이지 않음을 보여 준다.",
        "저울의 두 접시는 한 감정의 변화가 다른 감정과 전혀 관련이 없음을 비유한다.",
        "균형을 맞추려면 언제나 가장 강한 기쁨을 더 크게 만들어야 한다는 뜻이다."
      ],
      explanation:"저울은 한쪽 감정이 크게 움직인 뒤 몸이 반대 방향의 반응을 일으키며 균형으로 돌아가려는 관계를 나타낸다."
    }
  ]],
  ['2024-2-10/39',[
    {
      choices:[
        "홉스는 서로 신뢰해서가 아니라 공통의 불안과 안전에 대한 필요 때문에 사람들이 규칙을 집행할 권력에 동의한다고 보았다.",
        "정치공동체는 사람들이 먼저 서로 좋아하게 된 뒤에만 처음 만들어질 수 있다.",
        "약속을 어겨도 누구도 제재할 수 없을 때 오히려 사람들이 상대의 말을 더 믿는다.",
        "홉스는 사람들이 다른 사람을 먼저 돕고 싶은 마음으로 공통의 권력을 받아들인다고 보았다.",
        "규칙이 없는 상태에서는 각자 자신을 보호할 방법을 찾으면 공동의 두려움도 자연히 사라진다."
      ],
      explanation:"홉스는 서로 신뢰해서가 아니라 공통의 불안과 안전에 대한 필요 때문에 사람들이 규칙을 집행할 권력에 동의한다고 보았다."
    },
    {
      quote:"A shared fear can give them a reason to act together.",
      choices:[
        "상대의 행동을 두려워하는 사람들도 같은 규칙을 집행해 안전을 도울 제도가 필요하다는 데에는 의견을 모을 수 있다.",
        "사람들이 두려움을 느끼면 누구도 규칙에 동의할 수 없어 각자 행동할 수밖에 없다는 뜻이다.",
        "공동으로 느끼는 두려움이 사라진 뒤에야 사람들은 규칙을 집행할 권력에 동의한다는 뜻이다.",
        "함께 행동할 수 있다는 것은 먼저 모든 사람이 다른 사람을 좋아하고 신뢰하게 된다는 뜻이다.",
        "사람들이 같은 불안에 공감하면 각자가 규칙을 지키므로 이를 집행할 공통 권력은 필요 없다는 뜻이다."
      ],
      explanation:"상대의 행동을 두려워하는 사람들도 같은 규칙을 집행해 안전을 도울 제도가 필요하다는 데에는 의견을 모을 수 있다."
    }
  ]],
  ['2023-2-09/20',[
    {
      choices:[
        "직원 피드백은 성격을 단정하기보다 실제 행동을 설명하고 바꿀 수 있는 다음 행동을 제시해야 한다.",
        "직원이 지각한 원인을 관리자가 미리 추측하면 면담 시간을 줄일 수 있다.",
        "업무 성과를 바꾸려면 개별 행동보다 직원의 성격과 태도를 먼저 바꾸어야 한다.",
        "직원이 언제 준비해야 하는지에 대해서는 여전히 이야기할 수 있습니다.",
        "관리자는 지연이 있을 경우 근로자에게 미리 전화하도록 요청할 수 있습니다."
      ],
      explanation:"직원 피드백은 성격을 단정하기보다 실제 행동을 설명하고 바꿀 수 있는 다음 행동을 제시해야 한다."
    },
    {
      quote:"That word does not tell the person which days caused a problem or what needs to happen next.",
      choices:[
        "‘부주의하다’는 말은 사람을 평가할 뿐 언제 무엇이 문제였고 다음에 무엇을 해야 할지 알려 주지 않는다.",
        "구체적인 요일을 말하지 않은 것은 지각 원인을 자세히 조사할 필요가 없었기 때문이다.",
        "직원에게 기대하는 행동은 이미 명확하므로 관리자는 지각에 대해 평가만 하면 된다.",
        "근로자는 관리자가 듣지 못한 이유가 있을 수 있습니다.",
        "그 이유를 듣는 것은 두 사람 모두 상황을 이해하는 데 도움이 될 수 있습니다."
      ],
      explanation:"‘부주의하다’는 말은 사람을 평가할 뿐 언제 무엇이 문제였고 다음에 무엇을 해야 할지 알려 주지 않는다."
    }
  ]],
  ['2023-2-09/21',[
    {
      choices:[
        "여러 종류의 나무가 함께 사는 숲은 한 종이 크게 줄어도 일부 기능을 유지해 회복하기 쉽다.",
        "숲을 회복하려면 잘 자라는 한 종을 골라 다른 종보다 더 많이 심어야 한다.",
        "위기 뒤 회복은 병에 걸린 나무가 얼마나 빨리 살아나는지에만 달려 있다.",
        "나무는 성장에 적합한 주변 조건을 유지하는 동안 잘 자랄 수 있습니다.",
        "이 구절은 곰팡이가 이러한 조건을 안정적으로 유지함으로써 이익을 얻는다는 것을 시사합니다."
      ],
      explanation:"여러 종류의 나무가 함께 사는 숲은 한 종이 크게 줄어도 일부 기능을 유지해 회복하기 쉽다."
    },
    {
      quote:"The other trees do not have to replace all the old beeches to make a difference.",
      choices:[
        "남은 다른 나무가 그늘 같은 숲의 기능 일부를 유지하는 것만으로도 어린 너도밤나무가 다시 자라는 데 도움이 된다.",
        "다른 나무를 더 심을수록 원래 너도밤나무 숲을 복원하기 어려워진다는 뜻이다.",
        "남은 나무가 죽은 나무를 수적으로 대체할 때까지 어린 너도밤나무는 자랄 수 없다는 뜻이다.",
        "너도밤나무 사이에 퍼지는 질병은 동시에 많은 너도밤나무를 죽일 수도 있습니다.",
        "어린 너도밤나무는 자라기 시작할 때 그 그늘을 사용할 수 있습니다."
      ],
      explanation:"남은 다른 나무가 그늘 같은 숲의 기능 일부를 유지하는 것만으로도 어린 너도밤나무가 다시 자라는 데 도움이 된다."
    }
  ]],
  ['2023-2-09/22',[
    {
      choices:[
        "좋은 미래를 상상하면 마음이 편해질 수 있지만, 목표를 현실로 만들려면 실행할 다음 단계와 동기가 필요하다.",
        "좋은 결과를 자주 떠올리면 어려운 일이 생겨도 자연히 노력할 힘이 유지된다.",
        "편안한 상태를 만들려면 장래 결과보다 어려운 문제를 계속 떠올리는 것이 좋다.",
        "잠시 동안 성적을 볼 때 기대하는 즐거움을 느낄 수도 있습니다.",
        "당장의 목표가 긴장을 푸는 것이라면 좋은 미래에 대해 생각하는 것이 도움이 될 수 있습니다."
      ],
      explanation:"좋은 미래를 상상하면 마음이 편해질 수 있지만, 목표를 현실로 만들려면 실행할 다음 단계와 동기가 필요하다."
    },
    {
      quote:"Nothing about your notes or your understanding has changed yet.",
      choices:[
        "좋은 성적을 상상하면서 느낀 만족감은 실제로 공부해 이해를 늘린 것과 다르다.",
        "시험 성적과 이해도가 무관하므로 공부를 시작할 필요가 없다는 뜻이다.",
        "상상에서 느낀 기쁨이 사라지면 이해도도 이전보다 낮아진다는 뜻이다.",
        "여전히 책을 펴고 질문에 대한 작업을 시작해야 합니다.",
        "공부는 어려운 질문 후에 시작하고 계속하려면 충분한 에너지가 필요합니다."
      ],
      explanation:"좋은 성적을 상상하면서 느낀 만족감은 실제로 공부해 이해를 늘린 것과 다르다."
    }
  ]],
  ['2023-2-09/23',[
    {
      choices:[
        "준비된 음식을 활용하면 요리에 들던 시간과 부담을 덜어 가족이 일, 다른 활동, 새로운 음식에 더 많은 선택권을 갖게 된다.",
        "준비된 음식의 가치는 가족 구성원 사이의 식사 취향을 같게 만드는 데 있다.",
        "가족의 요리 부담을 나누려면 준비 식품을 줄이고 모든 조리 과정을 집에서 맡아야 한다.",
        "일과 학교로 긴 하루를 보낸 후 저녁 식사가 필요한 가족을 상상해 보십시오.",
        "특정 종류의 음식을 만들어 본 적이 없는 사람이라도 시도해 볼 수 있습니다."
      ],
      explanation:"준비된 음식을 활용하면 요리에 들던 시간과 부담을 덜어 가족이 일, 다른 활동, 새로운 음식에 더 많은 선택권을 갖게 된다."
    },
    {
      quote:"More ways to get meals can make it easier for them to take paid work or spend time on other goals.",
      choices:[
        "조리 부담이 줄면 전통적으로 식사를 맡아 온 사람도 그 시간을 유급 노동이나 자신이 원하는 일에 쓸 수 있다.",
        "준비 식품의 구입이 늘면 일을 하는 사람이 집에서 조리하는 시간도 함께 늘어난다는 뜻이다.",
        "취업이나 다른 목표를 이루려면 가족이 함께 먹는 식사를 포기해야 한다는 뜻이다.",
        "아이들의 활동과 어른들의 긴 근무일은 빠른 식사를 도움이 될 수 있습니다.",
        "또한 사람들이 만들 시간이나 기술이 충분하지 않은 음식을 시험해 보는 데 도움이 될 수도 있습니다."
      ],
      explanation:"조리 부담이 줄면 전통적으로 식사를 맡아 온 사람도 그 시간을 유급 노동이나 자신이 원하는 일에 쓸 수 있다."
    }
  ]],
  ['2023-2-09/24',[
    {
      choices:[
        "소비자는 제품 가격과 편의뿐 아니라 돈을 받는 기업의 생산·사회적 활동을 살펴 구매로 무엇을 지지할지 정할 수 있다.",
        "재활용 종이가 쓰인 포장인지 확인하면 기업의 모든 환경 정책도 알 수 있다.",
        "기업이 사회사업을 후원하더라도 구매하는 사람의 선택은 기업 활동에 영향을 줄 수 없다.",
        "재활용 종이를 사용하고 플라스틱 포장을 피할 수 있습니다.",
        "이 구절은 수익의 일부를 화장실 건설을 돕기 위해 사용하는 회사를 설명합니다."
      ],
      explanation:"소비자는 제품 가격과 편의뿐 아니라 돈을 받는 기업의 생산·사회적 활동을 살펴 구매로 무엇을 지지할지 정할 수 있다."
    },
    {
      quote:"The answer can make a regular purchase part of a choice about what to support.",
      choices:[
        "평소처럼 물건을 사는 행동도 어디에 돈을 보낼지 선택함으로써 기업의 활동을 지지하는 의사 표현이 될 수 있다.",
        "가치에 맞는 소비는 큰돈이 드는 특별한 구매에서만 가능하다는 뜻이다.",
        "구매의 의미는 상품을 누구에게서 사느냐보다 사용 후 어떻게 버리느냐만으로 정해진다는 뜻이다.",
        "선반 위에 두 개의 패키지가 비슷하게 보일 수 있습니다.",
        "제품을 어떻게 재사용하거나 폐기할지에도 동일한 질문이 적용될 수 있습니다."
      ],
      explanation:"평소처럼 물건을 사는 행동도 어디에 돈을 보낼지 선택함으로써 기업의 활동을 지지하는 의사 표현이 될 수 있다."
    }
  ]],
  ['2023-2-09/29',[
    {
      choices:[
        "식품을 버리면 생산과 운송에 이미 쓴 자원까지 낭비되므로 보관법과 표시 날짜를 보고 사용할 만큼 사는 것이 중요하다.",
        "가격이 저렴한 대용량 상품을 사는 것이 식품 낭비를 줄이는 가장 좋은 방법이다.",
        "식품 표시 날짜는 언제나 같은 뜻이므로 구입한 사람은 보관 조건을 따로 볼 필요가 없다.",
        "회사는 제품이 적절한 상태로 유지되는 기간을 추정할 수 있습니다.",
        "잘 보관되는 음식은 더 큰 팩을 더 유용하게 만들 수 있습니다."
      ],
      explanation:"식품을 버리면 생산과 운송에 이미 쓴 자원까지 낭비되므로 보관법과 표시 날짜를 보고 사용할 만큼 사는 것이 중요하다."
    },
    {
      quote:"Throwing it out can add another trip to the one that brought it there.",
      choices:[
        "식품을 버리면 매장까지 오는 데 이미 이동이 있었던 데 더해 폐기물을 처리하는 이동도 필요해질 수 있다.",
        "식품을 버리고 생기는 비용은 이동 거리보다 상품의 판매 가격만으로 판단할 수 있다는 뜻이다.",
        "먹을 수 있는 날짜가 지나면 음식은 매장으로 되돌아가는 것이 일반적이라는 뜻이다.",
        "모두 사용할 수 있다면 더 큰 팩이 비용을 절약할 수 있습니다.",
        "날짜는 상점과 고객이 식품을 판매하거나 사용할 시기를 계획하는 데 도움이 될 수 있습니다."
      ],
      explanation:"식품을 버리면 매장까지 오는 데 이미 이동이 있었던 데 더해 폐기물을 처리하는 이동도 필요해질 수 있다."
    }
  ]],
  ['2023-2-09/30',[
    {
      choices:[
        "카페인이 잠에 미치는 영향은 마신 양과 시점뿐 아니라 사람마다 다른 분해 속도에 따라 달라진다.",
        "같은 시간에 같은 양을 마시면 카페인이 몸에 남는 시간은 모든 사람에게 같다.",
        "카페인은 마신 뒤 몇 시간 안에 항상 빠져나가므로 아침에 마시면 개인차를 고려할 필요가 없다.",
        "간에 있는 효소는 신체가 카페인을 분해하는 데 도움을 줍니다.",
        "따라서 동일한 습관이 나중에 같은 사람에게 다른 영향을 미칠 수 있습니다."
      ],
      explanation:"카페인이 잠에 미치는 영향은 마신 양과 시점뿐 아니라 사람마다 다른 분해 속도에 따라 달라진다."
    },
    {
      quote:"A second drink can add to what is still in their body.",
      choices:[
        "첫 잔의 카페인이 충분히 없어지지 않았다면 두 번째 잔의 카페인이 몸에 남은 양을 더 늘릴 수 있다.",
        "두 번째 잔이 첫 잔의 카페인을 먼저 분해하므로 몸에 남아 있는 양은 늘지 않는다는 뜻이다.",
        "같은 사람이 나중에 다시 카페인을 먹으면 앞서 받은 효과를 반복해서 느낄 뿐이라는 뜻이다.",
        "잠자리에 들 시간이 되면 쉽게 잠을 잘 수 있습니다.",
        "두 사람이 같은 시간에 같은 차를 마셔도 취침 시간에 느끼는 느낌이 다를 수 있습니다."
      ],
      explanation:"첫 잔의 카페인이 충분히 없어지지 않았다면 두 번째 잔의 카페인이 몸에 남은 양을 더 늘릴 수 있다."
    }
  ]],
  ['2023-2-09/31',[
    {
      choices:[
        "남들과 반대되는 것을 고른다고 독립적인 선택이 되는 것은 아니며 자기 필요와 상품의 실제 특성을 기준으로 골라야 한다.",
        "많은 사람과 다른 물건을 고르는 것이 자신의 판단을 지키는 가장 확실한 방법이다.",
        "같은 상품의 가격 차이가 클수록 구매자는 광고에 영향을 받지 않는다.",
        "첫 번째 쌍은 거의 모든 사람이 신는 신발로 설명됩니다.",
        "편안하게 착용할 수 있는 다른 신발보다 잘 맞을 수도 있고 가격이 저렴할 수도 있습니다."
      ],
      explanation:"남들과 반대되는 것을 고른다고 독립적인 선택이 되는 것은 아니며 자기 필요와 상품의 실제 특성을 기준으로 골라야 한다."
    },
    {
      quote:"The buyer's wish to stand apart has helped make the advertisement work.",
      choices:[
        "광고가 다름을 원하는 마음까지 이용했기 때문에, 유행과 반대로 선택한 소비자도 광고의 의도대로 움직일 수 있다.",
        "광고에서 흔한 신발을 소개한 목적은 두 번째 신발을 함께 팔지 않기 위해서였다는 뜻이다.",
        "어울리지 않는 신발이라도 적은 사람이 사는 제품을 고르면 스스로 결정한 것이 된다는 뜻이다.",
        "광고에 나오는 신발 두 켤레를 상상해 보세요.",
        "그것은 다른 구매자에 대한 이유가 아니라 신발에 대한 이유입니다."
      ],
      explanation:"광고가 다름을 원하는 마음까지 이용했기 때문에, 유행과 반대로 선택한 소비자도 광고의 의도대로 움직일 수 있다."
    }
  ]],
  ['2023-2-09/32',[
    {
      choices:[
        "허구의 드라마를 따라갈 때 시청자는 현실에서 배운 인간관계와 감정 이해 능력을 활용해 등장인물의 행동을 해석한다.",
        "텔레비전 이야기가 길어지면 일상에서 배운 지식은 등장인물의 관계를 이해하는 데 도움이 되지 않는다.",
        "허구인 이야기를 이해하려면 등장인물마다 행동 규칙을 제작자가 먼저 알려 주어야 한다.",
        "한 사람은 회의에 참석하지 못하고 다른 사람은 회의가 고의로 진행되었다고 생각합니다.",
        "누군가가 메모를 남길 때, 다른 캐릭터가 그것을 어떻게 이해할지 상상할 수 있습니다."
      ],
      explanation:"허구의 드라마를 따라갈 때 시청자는 현실에서 배운 인간관계와 감정 이해 능력을 활용해 등장인물의 행동을 해석한다."
    },
    {
      quote:"A story can be made up and still ask you to use real knowledge.",
      choices:[
        "이야기가 만들어 낸 상황이어도 약속이나 감정의 의미를 파악하는 데는 시청자가 현실에서 얻은 지식이 쓰인다.",
        "허구의 이야기가 실제와 비슷해 보이기 때문에 시청자는 모든 사건이 현실에서 일어났다고 여긴다는 뜻이다.",
        "등장인물의 행동을 현실 경험과 연결하면 다음 회의 내용을 짐작하기 어려워진다는 뜻이다.",
        "긴 TV 스토리에는 다양한 등장인물과 관계가 포함될 수 있습니다.",
        "다음 에피소드에서 무슨 일이 일어날지 추측할 수도 있습니다."
      ],
      explanation:"이야기가 만들어 낸 상황이어도 약속이나 감정의 의미를 파악하는 데는 시청자가 현실에서 얻은 지식이 쓰인다."
    }
  ]],
  ['2023-2-09/33',[
    {
      choices:[
        "박쥐의 소리 탐지와 나방의 회피는 세대를 거쳐 서로 영향을 줄 수 있으며, 나방은 듣기와 소리 흡수라는 서로 다른 방법으로 대응한다.",
        "나방의 방어는 박쥐 소리를 더 잘 들을 수 있는 귀 하나에 의존한다.",
        "한 번 사냥을 피한 나방은 소리와 상관없이 다른 박쥐에게도 평생 탐지되지 않는다.",
        "밤에 날아다니며 소리를 내는 박쥐를 상상해 보세요.",
        "일부 나방은 날개에 비늘이 있거나 몸에 부드러운 덮개가 있습니다."
      ],
      explanation:"박쥐의 소리 탐지와 나방의 회피는 세대를 거쳐 서로 영향을 줄 수 있으며, 나방은 듣기와 소리 흡수라는 서로 다른 방법으로 대응한다."
    },
    {
      quote:"Hearing warns it about a bat, while its surface can change the sound that returns.",
      choices:[
        "나방의 귀는 박쥐의 접근을 알려 주고, 날개나 몸의 구조는 박쥐에게 돌아가는 소리를 약하게 해 탐지를 어렵게 할 수 있다.",
        "날개가 박쥐의 소리를 감지하고 귀가 그 소리의 반사를 줄여 같은 기능을 한다는 뜻이다.",
        "박쥐가 내는 소리가 나방에게 경고가 되고 그대로 박쥐에게도 강하게 되돌아와야 두 방어가 작동한다는 뜻이다.",
        "박쥐는 돌아오는 소리를 이용해 먹을 수 있는 것을 찾는 데 도움을 줄 수 있습니다.",
        "나방도 들을 수 없는 울음소리는 박쥐가 이를 잡을 가능성이 더 높습니다."
      ],
      explanation:"나방의 귀는 박쥐의 접근을 알려 주고, 날개나 몸의 구조는 박쥐에게 돌아가는 소리를 약하게 해 탐지를 어렵게 할 수 있다."
    }
  ]],
  ['2023-2-09/34',[
    {
      choices:[
        "주의는 목표와 상황에 따라 일부 정보만 골라 받아들이며, 그때 무엇을 찾았는지가 나중에 기억하는 내용에도 영향을 준다.",
        "기억을 잘하는 사람은 한 번 본 주변 정보 대부분을 같은 수준으로 저장한다.",
        "관심을 두고 찾는 물건보다 소리나 밝기처럼 갑작스러운 자극만 기억에 남는다.",
        "예상치 못한 소리가 당신을 돌아보게 만들 수도 있습니다.",
        "그 가게가 모퉁이 옆에 있었다는 것을 아직도 기억하실 것입니다."
      ],
      explanation:"주의는 목표와 상황에 따라 일부 정보만 골라 받아들이며, 그때 무엇을 찾았는지가 나중에 기억하는 내용에도 영향을 준다."
    },
    {
      quote:"A blue door can stand out since it fits what you are looking for.",
      choices:[
        "파란 문이 눈에 띄는 것은 다른 정보보다 강해서만이 아니라, 지금 찾고 있는 물건과 맞기 때문이다.",
        "사람은 길을 걸으며 문을 색깔별로 분류하므로 이전에 보지 못한 색은 찾지 못한다는 뜻이다.",
        "파란 문만 보인다면 주변의 모든 가게를 의식적으로 관찰한 결과라는 뜻이다.",
        "뭔가를 알아차린 뒤에도 나중에 기억나지 않을 수도 있습니다.",
        "나중에 상점 간판에 적힌 이름을 기억하려고 노력하다가 그것이 없어진 것을 발견할 수도 있습니다."
      ],
      explanation:"파란 문이 눈에 띄는 것은 다른 정보보다 강해서만이 아니라, 지금 찾고 있는 물건과 맞기 때문이다."
    }
  ]],
  ['2023-2-09/35',[
    {
      choices:[
        "로마 이후 유럽 일부에서 세금을 크게 거둘 행정 역량이 부족했던 점은 통치자가 시민을 대하는 방식과 초기 민주주의의 여지에 영향을 주었다.",
        "유럽 통치자는 세금을 걷지 않았기 때문에 초기 민주주의가 사회 전역에서 나타났다.",
        "로마가 무너진 뒤 유럽 통치자들의 조세 제도는 다른 지역보다 먼저 강해졌다.",
        "누군가는 지불해야 할 금액을 결정하기 전에 각 마을이 얼마나 생산했는지 알아야 합니다.",
        "저자는 유럽을 중국 황제 및 이슬람 칼리프와 비교합니다."
      ],
      explanation:"로마 이후 유럽 일부에서 세금을 크게 거둘 행정 역량이 부족했던 점은 통치자가 시민을 대하는 방식과 초기 민주주의의 여지에 영향을 주었다."
    },
    {
      quote:"It meant that gaining the resources they wanted was harder, and that shaped how they dealt with citizens.",
      choices:[
        "통치자가 권력을 완전히 잃은 것은 아니지만 직접 자원을 거두기 어려워 시민과 관계를 맺는 방식이 영향을 받았다는 뜻이다.",
        "행정 역량의 부족은 통치자가 시민과 어떠한 관계도 맺을 수 없게 했다는 뜻이다.",
        "시민과의 관계는 필요한 자원에 접근하는 방법과 무관했고 통치자의 권한은 실제로 무제한이었다는 뜻이다.",
        "누군가는 기록을 보관하고 지불금이 도착하는지 확인해야 합니다.",
        "일부 소규모 유럽 도시 국가는 더 큰 패턴에서 예외였습니다."
      ],
      explanation:"통치자가 권력을 완전히 잃은 것은 아니지만 직접 자원을 거두기 어려워 시민과 관계를 맺는 방식이 영향을 받았다는 뜻이다."
    }
  ]],
  ['2023-2-09/36',[
    {
      choices:[
        "광고에는 비용이 들지만 구매자가 서로 다른 상품의 정보를 미리 얻어 자신의 필요에 맞게 고를 수 있다는 가치도 있다.",
        "광고를 하는 가게의 상품이 더 비싸다면 광고에 담긴 정보는 구매자에게 쓸모없다.",
        "광고는 고객에게 가게의 차이를 알려 주기보다는 비슷한 상품을 같은 가격으로 만드는 역할을 한다.",
        "한 상점에서는 빠른 식사를 제공할 수도 있고 다른 상점에서는 고기를 먹지 않는 사람들을 위해 더 많은 선택권을 제공할 수도 있습니다.",
        "가게는 간판을 만들거나 광고를 게재하기 위해 비용을 지불해야 합니다."
      ],
      explanation:"광고에는 비용이 들지만 구매자가 서로 다른 상품의 정보를 미리 얻어 자신의 필요에 맞게 고를 수 있다는 가치도 있다."
    },
    {
      quote:"The buyer may still benefit from finding a place that meets their needs.",
      choices:[
        "광고비 일부가 상품 가격에 반영되더라도 원하는 식사를 쉽게 찾는 이익을 구매자가 얻을 수 있다.",
        "광고비는 늘 구매자가 직접 부담하므로 광고를 보고 이익을 얻는 것은 가게뿐이라는 뜻이다.",
        "광고가 도움이 되려면 구매자가 원하는 가게가 하나만 있어야 한다는 뜻이다.",
        "급하게 점심이 필요한 사람은 그 차이를 이용해 어디로 갈지 결정할 수 있습니다.",
        "다른 사람은 뭔가 다른 것을 원하기 때문에 다른 상점을 선택할 수도 있습니다."
      ],
      explanation:"광고비 일부가 상품 가격에 반영되더라도 원하는 식사를 쉽게 찾는 이익을 구매자가 얻을 수 있다."
    }
  ]],
  ['2023-2-09/37',[
    {
      choices:[
        "컴퓨터는 정해진 조건에 맞춰 다양한 설계안을 빠르게 만들고, 사람은 목적과 기준을 정하고 최종안을 선택한다.",
        "설계 프로그램은 건물의 필요 조건부터 완성안을 고르는 일까지 건축가 없이 수행한다.",
        "디지털 설계의 주된 이점은 가장 단순한 안 하나만 남겨 비교할 필요를 없애는 데 있다.",
        "이 구절은 벽에 수천 개의 패널이 포함된 콘서트 홀을 설명합니다.",
        "소리에 영향을 미치는 벽이 있는 방을 디자인해야 한다고 상상해 보십시오."
      ],
      explanation:"컴퓨터는 정해진 조건에 맞춰 다양한 설계안을 빠르게 만들고, 사람은 목적과 기준을 정하고 최종안을 선택한다."
    },
    {
      quote:"Software helped produce the options from which people chose.",
      choices:[
        "완성된 설계에 세부 요소가 많아도 모든 안을 사람이 손으로 그린 것은 아니며, 소프트웨어가 비교할 수 있는 안을 마련했다.",
        "프로그램은 건축가가 이미 선택한 설계를 화면으로 보여 주는 일만 했다는 뜻이다.",
        "설계안을 사람이 택했다는 것은 프로그램이 디자인의 선택 범위에 아무 영향도 주지 않았다는 뜻이다.",
        "일부 계획은 방을 사용할 사람들에게 다른 계획보다 더 효과적일 수 있습니다.",
        "이 구절은 수천 개의 패널이 서로 맞춰져 있는 함부르크의 한 강당을 묘사합니다."
      ],
      explanation:"완성된 설계에 세부 요소가 많아도 모든 안을 사람이 손으로 그린 것은 아니며, 소프트웨어가 비교할 수 있는 안을 마련했다."
    }
  ]],
  ['2023-2-09/38',[
    {
      choices:[
        "긴급할 때 주의가 한 문제로 좁아지면 빠르게 행동할 수 있지만, 판단에 필요한 다른 정보까지 놓칠 수 있다.",
        "뇌의 에너지 소비를 줄이려면 긴급할 때 최대한 많은 문제를 동시에 고려해야 한다.",
        "시간이 부족할수록 빠른 판단에는 필요한 정보가 모두 들어가므로 나중에 재검토할 필요가 없다.",
        "작업 중에 갑자기 큰 소리가 나는 것을 상상해 보십시오.",
        "이 구절은 뇌가 신체 연료의 상당 부분을 사용한다고 말합니다."
      ],
      explanation:"긴급할 때 주의가 한 문제로 좁아지면 빠르게 행동할 수 있지만, 판단에 필요한 다른 정보까지 놓칠 수 있다."
    },
    {
      quote:"That focus may also hide details that matter before you act.",
      choices:[
        "위급한 상황에만 몰두하면 바로 대응할 수 있어도 그 행동이 맞는지 판단할 단서를 지나칠 수 있다.",
        "주의가 좁아지면 처리해야 하는 한 가지 문제의 세부 정보도 반드시 전부 사라진다는 뜻이다.",
        "세부 정보를 놓치는 현상은 시간의 압박이 없을 때만 나타난다는 뜻이다.",
        "잠시 동안 소음 외에는 아무것도 생각하기 어려울 수 있습니다.",
        "지속적인 공급 없이는 작동하기에 충분한 연료를 저장할 수 없습니다."
      ],
      explanation:"위급한 상황에만 몰두하면 바로 대응할 수 있어도 그 행동이 맞는지 판단할 단서를 지나칠 수 있다."
    }
  ]],
  ['2023-2-09/39',[
    {
      choices:[
        "일에 관심이 있으면 성과가 좋아지기도 하고, 도구와 피드백으로 얻은 좋은 성과가 다시 일에 대한 관심과 동기를 키우기도 한다.",
        "일에 처음부터 흥미가 없는 사람은 적절한 도구를 받아도 좋은 성과를 낼 수 없다.",
        "업무 능력을 키우려면 피드백보다 일을 잘했다는 자부심이 먼저 생겨야 한다.",
        "관리자는 도구를 찾고 좋은 결과가 어떤 것인지 설명할 수 있습니다.",
        "두 사람은 동일한 결과를 얻었지만 그 의미에 대해 다르게 느낄 수 있습니다."
      ],
      explanation:"일에 관심이 있으면 성과가 좋아지기도 하고, 도구와 피드백으로 얻은 좋은 성과가 다시 일에 대한 관심과 동기를 키우기도 한다."
    },
    {
      quote:"Support and success can help each other rather than working in only one direction.",
      choices:[
        "도움을 받아 일을 잘 끝내면 성취감이 다음 일을 맡고 싶은 마음을 키워, 지원과 성과가 이어질 수 있다.",
        "성과가 한번 좋아지면 도구나 피드백은 그다음 일에서 더 이상 의미가 없다는 뜻이다.",
        "직원 지원은 이미 충분히 좋은 성과를 낸 사람의 일에만 효과가 있다는 뜻이다.",
        "유용한 피드백은 잘 된 점과 다음에 개선해야 할 점을 보여줄 수 있습니다.",
        "근로자는 직업이 자신이 중요하게 생각하는 것과 맞을 때 더 많은 관심을 가질 수도 있습니다."
      ],
      explanation:"도움을 받아 일을 잘 끝내면 성취감이 다음 일을 맡고 싶은 마음을 키워, 지원과 성과가 이어질 수 있다."
    }
  ]],
  ['2023-2-11/20',[
    {
      choices:[
        "농업은 많은 사람의 생계와 식량을 떠받치며, 앞으로도 생산을 이어 가려면 토양과 물 등 농업의 기반을 보호해야 한다.",
        "작물을 시장에 보내는 과정이 효율적이면 농업은 환경 변화에 맞춰 재배법을 조정할 필요가 없다.",
        "늘어나는 인구를 먹이기 위해서는 생산량을 늘린 뒤에만 토양과 물을 보호할 수 있다.",
        "농부들은 토양을 준비하고, 씨앗을 뿌리고, 비료를 추가하고, 해충으로부터 식물을 보호합니다.",
        "또한 다른 기업이 유용한 상품으로 가공할 수 있는 재료를 제공합니다."
      ],
      explanation:"농업은 많은 사람의 생계와 식량을 떠받치며, 앞으로도 생산을 이어 가려면 토양과 물 등 농업의 기반을 보호해야 한다."
    },
    {
      quote:"Damaged soil may produce less food, while the loss of many kinds of plants and animals can leave farms less able to cope with change.",
      choices:[
        "토양이 손상되고 생물의 종류가 줄면 생산량뿐 아니라 환경 변화에 적응하는 농장의 능력도 약해질 수 있다.",
        "토양이 손상돼도 다양한 생물이 사라지지 않으면 식량 생산에는 영향이 없다는 뜻이다.",
        "농장이 변화에 대응하려면 소득을 늘리기보다 작물의 종류를 하나로 줄여야 한다는 뜻이다.",
        "일부 농장에서는 동물을 사육하고 다른 농장에서는 작물을 생산하거나 두 가지 활동을 결합합니다.",
        "수확 후에는 식품이 상점과 가족에게 전달되어야 합니다."
      ],
      explanation:"토양이 손상되고 생물의 종류가 줄면 생산량뿐 아니라 환경 변화에 적응하는 농장의 능력도 약해질 수 있다."
    }
  ]],
  ['2023-2-11/21',[
    {
      choices:[
        "고통이나 불의를 다룬 예술을 쉽게 피하지 않고 마주할 때, 관객은 타인의 경험을 더 깊이 느끼고 이해할 수 있다.",
        "예술이 사회 문제를 이해하는 데 도움이 되려면 감정을 불편하게 하지 않으면서 사실만 보여 주어야 한다.",
        "관객이 작품의 의미를 잘 이해하려면 먼저 그 작품에 나오는 고통을 직접 겪어야 한다.",
        "파블로 피카소는 1937년 게르니카를 그렸을 때 사람들에게 스페인 내전으로 인한 고통의 이미지를 선사했습니다.",
        "동시에 그들의 희망과 걱정은 이 작품을 가족 생활의 감동적인 초상화로 만듭니다."
      ],
      explanation:"고통이나 불의를 다룬 예술을 쉽게 피하지 않고 마주할 때, 관객은 타인의 경험을 더 깊이 느끼고 이해할 수 있다."
    },
    {
      quote:"The difficulty of looking closely can be part of what makes the encounter matter.",
      choices:[
        "불편한 장면을 오래 들여다보는 어려움 자체가 타인의 고통과 불의를 자신과 관련된 문제처럼 생각하게 할 수 있다.",
        "불편함을 주는 예술은 불의의 원인이 무엇인지 사실로 입증하는 데만 가치가 있다는 뜻이다.",
        "관객이 예술에서 얻는 감정은 작품을 보는 순간에 끝나므로 배경을 더 살펴볼 필요가 없다는 뜻이다.",
        "싸움에서 멀리 떨어진 관람객이라도 그림이 보여주는 두려움과 슬픔에 여전히 반응할 수 있습니다.",
        "등장인물들은 자신이 원하는 삶을 구축하려고 노력하면서 인종차별과 차별에 맞서 싸우고 있습니다."
      ],
      explanation:"불편한 장면을 오래 들여다보는 어려움 자체가 타인의 고통과 불의를 자신과 관련된 문제처럼 생각하게 할 수 있다."
    }
  ]],
  ['2023-2-11/22',[
    {
      choices:[
        "공공 기계시계가 모두에게 같은 시각의 기준을 제공하면서 장사와 일, 공적 활동의 일정을 함께 맞추기 쉬워졌다.",
        "기계시계가 중요했던 까닭은 상점마다 각자의 시간을 더 정확히 측정하도록 했기 때문이다.",
        "공공 시계가 생기기 전에는 사람들이 해나 물시계로 시간의 흐름을 알 수 없었다.",
        "마을 시장에서는 사람들이 해가 뜰 때 장사를 시작하고 정오쯤에 멈추기도 합니다.",
        "물이나 햇빛을 사용하는 시계 등 시간을 알 수 있는 방법이 있었지만 비즈니스는 이에 의존하지 않았습니다."
      ],
      explanation:"공공 기계시계가 모두에게 같은 시각의 기준을 제공하면서 장사와 일, 공적 활동의 일정을 함께 맞추기 쉬워졌다."
    },
    {
      quote:"An invention for measuring time thus became a way to organize work, trade, and public life.",
      choices:[
        "기계시계는 시간 확인을 넘어 서로 다른 장소에 있는 사람들이 같은 때에 일을 시작하거나 만나게 해 주는 사회적 도구가 되었다.",
        "사람들이 공통 시각을 사용하기 시작하자 시장의 거래 장소도 모두 한곳에 모일 필요가 생겼다는 뜻이다.",
        "시계의 주된 영향은 개인이 해가 뜨는 방향을 쉽게 찾도록 도와준 데 있다는 뜻이다.",
        "판매자는 회의 시간을 의심하지 않고 구매자와 계획을 세울 수 있습니다.",
        "역사가 자크 르 고프(Jacques Le Goff)는 공공 시계의 등장을 서구 사회의 전환점으로 여겼습니다."
      ],
      explanation:"기계시계는 시간 확인을 넘어 서로 다른 장소에 있는 사람들이 같은 때에 일을 시작하거나 만나게 해 주는 사회적 도구가 되었다."
    }
  ]],
  ['2023-2-11/23',[
    {
      choices:[
        "새 도구의 실용성만으로는 사용이 늘지 않을 수 있으며, 주변에서 자신과 비슷한 사람들이 쓰는 모습이 수용에 영향을 준다.",
        "카트가 널리 퍼진 이유는 시간이 지나 더 많은 물건을 담도록 구조가 바뀌었기 때문이다.",
        "낯선 도구의 사용을 늘리려면 다른 사람보다 더 유별나게 사용하는 모습을 보여 주어야 한다.",
        "어떤 남자들은 하나를 밀면 약해 보일 것이라고 생각했습니다.",
        "골드만은 카트를 광고하고 장점을 설명했지만 쇼핑 습관은 거의 변하지 않았다."
      ],
      explanation:"새 도구의 실용성만으로는 사용이 늘지 않을 수 있으며, 주변에서 자신과 비슷한 사람들이 쓰는 모습이 수용에 영향을 준다."
    },
    {
      quote:"The cart had always worked, but its use had to become socially acceptable before it caught on.",
      choices:[
        "장보기 카트가 널리 쓰이게 된 데에는 기능 개선보다 다른 손님들도 자연스럽게 사용한다는 인식이 중요했다.",
        "골드먼의 광고가 카트의 장점을 충분히 알리지 못했기에 손님들이 기능을 전혀 몰랐다는 뜻이다.",
        "처음에 고령 고객이 쓴 모습만으로 모든 연령대가 카트에 대한 의심을 거두었다는 뜻이다.",
        "일부 여성들은 카트가 유모차처럼 보인다고 생각했습니다.",
        "마침내 그는 쇼핑할 때 카트를 사용할 다양한 연령대의 남성과 여성을 고용했습니다."
      ],
      explanation:"장보기 카트가 널리 쓰이게 된 데에는 기능 개선보다 다른 손님들도 자연스럽게 사용한다는 인식이 중요했다."
    }
  ]],
  ['2023-2-11/24',[
    {
      choices:[
        "돌봄 로봇은 유용할 수 있지만 이용자가 기계의 친절을 사람의 돌봄이나 우정으로 혼동하지 않도록 설계할 필요가 있다.",
        "로봇이 사람처럼 보일수록 누구나 더 편하게 돌봄을 받으므로 디자인은 최대한 사실적이어야 한다.",
        "돌봄 로봇의 일차적인 문제는 인간관계가 아니라 청소나 이동처럼 기계적으로 할 수 있는 일이 부족하다는 점이다.",
        "예를 들어, 치매가 있는 노인은 걱정되는 행동에 대해 프로그램된 반응을 알아내는 데 어려움을 겪을 수 있습니다.",
        "이러한 디자인은 어떤 경우에는 거의 사람처럼 보이는 물체에서 느끼는 이상한 느낌을 피할 수도 있습니다."
      ],
      explanation:"돌봄 로봇은 유용할 수 있지만 이용자가 기계의 친절을 사람의 돌봄이나 우정으로 혼동하지 않도록 설계할 필요가 있다."
    },
    {
      quote:"Its shape can make that distinction clear.",
      choices:[
        "로봇의 겉모습은 사용자가 응답을 하는 것이 프로그램임을 알아보고 사람의 관심과 구별하도록 도울 수 있다.",
        "사람처럼 보이지 않으면 로봇은 친절히 응답하거나 대화 상대가 될 수 없다는 뜻이다.",
        "로봇의 외형이 친근하면 이용자가 사람인지 기계인지 알 수 있어야 한다는 요구는 사라진다는 뜻이다.",
        "로봇과 함께 시간을 보내는 아이는 로봇을 친구로 여길 수도 있습니다.",
        "알렉시스 엘더(Alexis Elder)는 이러한 우정의 모습이 실제 우정과는 거리가 멀다고 주장합니다."
      ],
      explanation:"로봇의 겉모습은 사용자가 응답을 하는 것이 프로그램임을 알아보고 사람의 관심과 구별하도록 도울 수 있다."
    }
  ]],
  ['2023-2-11/29',[
    {
      choices:[
        "렉틴에 관한 서로 다른 유형의 근거는 각기 다른 질문을 제기하며, 사람에게 미치는 영향을 확정하려면 추가 검증이 필요하다.",
        "렉틴이 식물을 방어하는 방식만 알면 사람이 먹었을 때 나타나는 영향을 정확히 알 수 있다.",
        "환자 보고와 동물 연구의 결론은 대상이 달라도 직접 비교하고 동일하게 적용할 수 있다.",
        "렉틴은 많은 식물에서 발견되는 단백질입니다.",
        "제안된 경로는 장에서 시작하여 뇌의 신경 세포에 영향을 미칠 수 있는 것으로 끝납니다."
      ],
      explanation:"렉틴에 관한 서로 다른 유형의 근거는 각기 다른 질문을 제기하며, 사람에게 미치는 영향을 확정하려면 추가 검증이 필요하다."
    },
    {
      quote:"A report from a clinic and an animal study can raise questions that need further testing in people.",
      choices:[
        "진료에서 관찰한 변화와 동물 실험은 사람 대상 연구의 출발점이 될 수 있지만 그 자체로 사람에게서 같은 인과관계를 입증하지는 못한다.",
        "연구에 쓰인 동물이 사람이 아니므로 연구가 사람 대상 질문을 제시하는 데에도 쓸 수 없다는 뜻이다.",
        "진료 보고와 동물 실험이 나왔으므로 별도의 사람 대상 검증 없이 원인을 확정할 수 있다는 뜻이다.",
        "Steven Gundry는 일부 렉틴이 세포의 당에 부착되어 세포 사이를 전달하는 신호에 영향을 미칠 수 있다고 주장합니다.",
        "그는 이 아이디어를 위장 문제 및 명확하게 생각하는 데 어려움이 있는 증상과 연결합니다."
      ],
      explanation:"진료에서 관찰한 변화와 동물 실험은 사람 대상 연구의 출발점이 될 수 있지만 그 자체로 사람에게서 같은 인과관계를 입증하지는 못한다."
    }
  ]],
  ['2023-2-11/30',[
    {
      choices:[
        "기록 기술이 발달할 때마다 기록할 수 있는 능력과 기록해도 되는 범위를 구별하고 사생활과 공공 안전 사이의 기준을 다시 정해야 한다.",
        "공공장소에서 사진을 찍을 수 있는 기술이 생기면 개인의 사생활을 보호하는 규칙은 모두 사라진다.",
        "개인용 카메라와 감시 카메라에는 다른 종류의 기술이 쓰이므로 두 기술이 제기하는 문제도 전혀 관련이 없다.",
        "집 안에서 일어나는 일은 일반적으로 다르게 취급됩니다.",
        "나중에 감시 카메라는 같은 질문을 무시하기 어렵게 만들었습니다. 공공 장소에 있는 카메라는 오랫동안 녹화를 계속할 수 있기 때문입니다."
      ],
      explanation:"기록 기술이 발달할 때마다 기록할 수 있는 능력과 기록해도 되는 범위를 구별하고 사생활과 공공 안전 사이의 기준을 다시 정해야 한다."
    },
    {
      quote:"A photographer might be able to point a camera at a stranger, but that ability alone did not settle the question of permission.",
      choices:[
        "낯선 사람을 찍을 기술이 있다는 사실만으로 그 사람을 찍어도 되는 허락이나 사회적 기준이 결정되지는 않는다.",
        "기록할 권한의 기준은 오직 카메라를 다룰 수 있는 기술자의 숙련도에 달려 있다는 뜻이다.",
        "기술이 더 발달하면 사진을 찍기 전 사람의 동의를 살피는 절차도 자동으로 정해진다는 뜻이다.",
        "많은 사람들이 공개적으로 공개되는 것을 다른 사람들이 볼 수 있고 기록할 수 있다는 신호로 받아들였습니다.",
        "많은 사람들은 공유 안전을 위해 그러한 환경에서 어느 정도 개인 정보가 손실되는 것을 받아들였습니다."
      ],
      explanation:"낯선 사람을 찍을 기술이 있다는 사실만으로 그 사람을 찍어도 되는 허락이나 사회적 기준이 결정되지는 않는다."
    }
  ]],
  ['2023-2-11/31',[
    {
      choices:[
        "설명하기 어려운 일을 기적이라고 단정하면 원인을 알아보는 과정이 멈출 수 있으므로 관찰하고 질문하는 태도가 필요하다.",
        "기적처럼 보이는 일은 관찰해도 자연의 규칙으로 설명할 수 없으므로 시험하는 것은 도움이 되지 않는다.",
        "보통의 원인을 알 수 없는 일은 기다려 보아야 하지만, 새로운 관찰을 할 필요는 없다.",
        "사용법을 아는 사람이 거의 없는 도구에서도 인상적인 효과가 나타날 수 있습니다.",
        "언제 그런 일이 일어나는지 물어볼 수도 있고, 출처를 찾아볼 수도 있고, 동일한 조건에서 제작해 볼 수도 있습니다."
      ],
      explanation:"설명하기 어려운 일을 기적이라고 단정하면 원인을 알아보는 과정이 멈출 수 있으므로 관찰하고 질문하는 태도가 필요하다."
    },
    {
      quote:"A label can bring the search to an end before any of that work begins.",
      choices:[
        "‘기적’이라는 이름으로 현상을 이미 설명한 것처럼 여기면 실제 원인을 확인할 기회를 놓칠 수 있다.",
        "사건에 이름을 붙이는 일은 항상 조사할 대상을 좁혀 관찰의 정확도를 높인다는 뜻이다.",
        "기적이라는 말을 쓰지 않으면 별도의 확인 없이도 원인이 저절로 드러난다는 뜻이다.",
        "몽테뉴는 기적에 대한 이야기를 자연에 대한 무지와 연결하면서 이 점을 지적했습니다.",
        "주의 깊게 관찰하면 처음에는 숨겨져 있던 원인이 드러날 수도 있습니다."
      ],
      explanation:"‘기적’이라는 이름으로 현상을 이미 설명한 것처럼 여기면 실제 원인을 확인할 기회를 놓칠 수 있다."
    }
  ]],
  ['2023-2-11/32',[
    {
      choices:[
        "기억은 사건 후 다른 사람에게 들은 정보와 섞일 수 있으므로 익숙한 기억일수록 각 내용의 출처를 살피는 것이 중요하다.",
        "목격자가 기억을 반복할수록 다른 사람의 이야기가 끼어들 가능성은 계속 줄어든다.",
        "어떤 일을 처음 확실하게 보았다면 시간이 지나면서 새로 들어온 정보는 원래 기억과 언제나 구별된다.",
        "어떤 사람이 방에서 나가는 것을 보았지만 그 사람의 가방 색깔을 알아차리지 못했다고 가정해 보겠습니다.",
        "법적 사건의 경우 세부 정보는 소셜 미디어, 다른 증인 또는 두 번 이상의 인터뷰에서 묻는 질문을 통해 나올 수 있습니다."
      ],
      explanation:"기억은 사건 후 다른 사람에게 들은 정보와 섞일 수 있으므로 익숙한 기억일수록 각 내용의 출처를 살피는 것이 중요하다."
    },
    {
      quote:"It can feel like part of what the witness saw, even though the detail came from someone else.",
      choices:[
        "다른 사람에게 들은 세부 내용도 사건의 모습에 맞게 떠오르면 자신이 직접 본 것으로 느껴질 수 있다.",
        "실제로 보지 못한 내용은 목격자가 고의로 덧붙일 때에만 기억 일부처럼 느껴진다는 뜻이다.",
        "나중에 들은 정보를 기억하면 원래 본 내용은 전부 잊게 된다는 뜻이다.",
        "새로운 세부 사항은 증인이 현재 염두에 두고 있는 이야기에 부합한다면 더 오래 남을 가능성이 있습니다.",
        "목격자가 이야기를 할 때마다 추가된 세부 사항이 친숙하게 느껴지기 시작할 수 있습니다."
      ],
      explanation:"다른 사람에게 들은 세부 내용도 사건의 모습에 맞게 떠오르면 자신이 직접 본 것으로 느껴질 수 있다."
    }
  ]],
  ['2023-2-11/33',[
    {
      choices:[
        "상관관계는 어디를 더 살필지 정하는 단서가 되지만, 함께 나타난 결과만으로 원인을 확정할 수는 없다.",
        "차량 색이 결함을 줄일 수 있다는 설명이 하나라도 있으면 색을 바꾸어 결함을 줄일 수 있다.",
        "상관관계에 어떤 이유가 있는지 확정할 수 없으면 경매의 최초 검사 과정에서도 그 자료는 쓸 수 없다.",
        "아마도 자동차 애호가들은 오렌지색을 선택하고 차량을 더 잘 관리할 것입니다.",
        "아마도 밝은 색상은 도로에서 자동차를 더 쉽게 볼 수 있게 해주기 때문에 사고가 발생할 확률이 낮아질 것입니다."
      ],
      explanation:"상관관계는 어디를 더 살필지 정하는 단서가 되지만, 함께 나타난 결과만으로 원인을 확정할 수는 없다."
    },
    {
      quote:"It can help someone decide which cars deserve a closer look, even while the cause of the pattern remains unknown.",
      choices:[
        "주황색 차량에서 결함이 적었다는 자료를 검사 대상을 고르는 데 활용하면서도, 색과 결함의 인과관계는 별도로 확인할 수 있다.",
        "연구 결과로 원인이 무엇인지 확정했기 때문에 차량을 실제로 확인하는 과정은 생략해도 된다는 뜻이다.",
        "차량 관리에 관한 설명을 하나 골라야만 결함이 적은 색을 통계에서 발견할 수 있다는 뜻이다.",
        "중고차 딜러는 통계학자에게 경매에 나온 자동차에 문제가 있을 수 있다는 징후를 찾아보라고 요청했습니다.",
        "사실 수많은 이야기를 꺼내다 보면 처음보다 그 이유가 덜 명확해 보일 수도 있습니다."
      ],
      explanation:"주황색 차량에서 결함이 적었다는 자료를 검사 대상을 고르는 데 활용하면서도, 색과 결함의 인과관계는 별도로 확인할 수 있다."
    }
  ]],
  ['2023-2-11/34',[
    {
      choices:[
        "포식 등 외부 위험을 피해 오래 살 가능성이 큰 환경에서는 노년까지 건강을 지키는 특성이 진화에 더 유리할 수 있다.",
        "쥐와 박쥐의 수명 차이는 체구가 작은 동물이 먹이를 적게 섭취하는 것만으로 설명할 수 있다.",
        "노화를 막는 특성이 있으면 포식으로 어린 나이에 죽는 동물에서도 비슷하게 도움이 된다.",
        "많은 생쥐가 2세가 되기 전에 이러한 외부 원인으로 사망합니다.",
        "비행은 위험에서 벗어나 음식이 필요할 때 더 멀리 여행하는 데 도움이 됩니다."
      ],
      explanation:"포식 등 외부 위험을 피해 오래 살 가능성이 큰 환경에서는 노년까지 건강을 지키는 특성이 진화에 더 유리할 수 있다."
    },
    {
      quote:"A change that helps an animal stay healthy in old age is helpful only if that animal has a chance to reach old age.",
      choices:[
        "노화에 강한 특성은 실제로 그 나이까지 살아남을 수 있는 동물에게 더 큰 이점을 준다.",
        "오래 살아남는 동물은 노년의 건강과 상관없이 언제나 자손을 덜 남긴다는 뜻이다.",
        "생존 환경이 더 안전해지면 노화에 강한 특성의 가치는 오히려 사라진다는 뜻이다.",
        "포식자에게 잡힐 수도 있고, 질병으로 죽거나, 먹이가 부족할 수도 있습니다.",
        "어떤 박쥐는 수십 년 동안 살 수 있습니다."
      ],
      explanation:"노화에 강한 특성은 실제로 그 나이까지 살아남을 수 있는 동물에게 더 큰 이점을 준다."
    }
  ]],
  ['2023-2-11/35',[
    {
      choices:[
        "좋은 판단과 행동은 반복 실천으로 습관이 될 수 있으며 이를 기를 기회는 어린 시절 이후에도 이어진다.",
        "올바른 행동을 배우려면 아이가 다섯 살이 되기 전에 성격의 모든 부분을 결정해야 한다.",
        "사람마다 출발점이 다르므로 반복해서 실천해도 도덕적 습관에 차이가 생기지 않는다.",
        "독서는 또한 성격의 일부가 태어날 때부터 존재했는지 묻습니다.",
        "프로이트는 사람이 5세 이후에는 거의 변하지 않는다고 생각했습니다."
      ],
      explanation:"좋은 판단과 행동은 반복 실천으로 습관이 될 수 있으며 이를 기를 기회는 어린 시절 이후에도 이어진다."
    },
    {
      quote:"That leaves teenagers and young adults more time to build new habits than Freud's view would suggest.",
      choices:[
        "성격과 사고 발달이 다섯 살 무렵에 멈춘다고 보기 어려우므로 청소년과 성인 초기에도 새로운 습관을 만들 수 있다.",
        "프로이트가 말한 것보다 뇌 발달이 빠르기 때문에 청소년의 습관 형성 기회가 더 적다는 뜻이다.",
        "성격이 서른 살 무렵에 안정된다는 사실은 그때까지 어떤 습관도 자리 잡지 않는다는 뜻이다.",
        "성향이 일찍 시작되고 반복적인 선택이 성향을 형성하는 데 도움이 된다면 부모와 교사는 자녀가 어릴 때 시작해야 할 충분한 이유가 있습니다.",
        "두뇌와 사고 능력은 20대까지 계속해서 발달할 수 있으며, 성격 특성은 일반적으로 30대쯤에 더욱 안정됩니다."
      ],
      explanation:"성격과 사고 발달이 다섯 살 무렵에 멈춘다고 보기 어려우므로 청소년과 성인 초기에도 새로운 습관을 만들 수 있다."
    }
  ]],
  ['2023-2-11/36',[
    {
      choices:[
        "동물의 크기는 한 방향으로만 변하지 않으며, 기온 변화가 먹이 활동 같은 행동을 바꾸면 특정 지역에서는 더 작아질 수 있다.",
        "동물이 오랫동안 커지는 경향을 보였으므로 지역의 기온이 오르면 모든 동물도 더 커진다.",
        "알프스의 산양 크기가 줄어든 것은 같은 개체가 더운 날에 일시적으로 몸을 움츠리기 때문이다.",
        "특히 바다에 사는 동물들 사이에서 이런 경향이 강했습니다.",
        "이탈리아 알프스에서는 1980년대 이후 기온이 몇 도나 올랐습니다."
      ],
      explanation:"동물의 크기는 한 방향으로만 변하지 않으며, 기온 변화가 먹이 활동 같은 행동을 바꾸면 특정 지역에서는 더 작아질 수 있다."
    },
    {
      quote:"The case illustrates how a change in the surroundings can affect daily behavior and, through it, how much an animal grows.",
      choices:[
        "알프스의 기온 상승은 산양이 휴식하는 시간을 늘리고 먹이를 찾을 시간을 줄여, 여러 세대에 걸친 몸 크기 변화로 이어졌을 수 있다.",
        "환경이 다른 곳에서 동물의 크기를 이해하려면 먹이 활동이나 휴식 시간은 비교할 필요가 없다는 뜻이다.",
        "산양이 작아진 덕분에 더 이상 기온을 피할 필요가 없어 먹이를 찾는 시간이 늘었다는 뜻이다.",
        "매우 긴 기록에 따르면 동물은 시간이 지남에 따라 더 커지는 경우가 많습니다.",
        "그러나 과학자들은 몸이 점점 작아지는 동물도 많이 발견했습니다."
      ],
      explanation:"알프스의 기온 상승은 산양이 휴식하는 시간을 늘리고 먹이를 찾을 시간을 줄여, 여러 세대에 걸친 몸 크기 변화로 이어졌을 수 있다."
    }
  ]],
  ['2023-2-11/37',[
    {
      choices:[
        "정보를 넉넉히 보존한 자료는 처음에는 생각하지 못했던 질문에도 나중에 답하기 쉽게 해 준다.",
        "자료의 양이 많으면 최초에 관심을 둔 질문에만 더 정확한 답을 얻을 수 있다.",
        "나중에 질문을 바꾸려면 최초에 모은 자료를 분석하는 대신 반드시 새로 수집해야 한다.",
        "컴퓨터가 대규모 데이터 모음을 처리할 수 있기 전에는 무작위 표본을 추출하는 것이 큰 문제를 연구하는 데 유용한 방법이었습니다.",
        "일반 카메라는 일반적으로 사진을 찍기 전에 초점을 맞춥니다."
      ],
      explanation:"정보를 넉넉히 보존한 자료는 처음에는 생각하지 못했던 질문에도 나중에 답하기 쉽게 해 준다."
    },
    {
      quote:"The original file can support both choices because the photographer did not have to throw away rays from other parts of the scene.",
      choices:[
        "처음 파일에 여러 거리의 정보가 남아 있어 나중에 무엇을 중심으로 살필지 바뀌어도 새 장면처럼 다시 초점을 맞출 수 있다.",
        "빛을 더 많이 기록하면 사진에 초점을 맞출 위치를 처음에 하나로 고정하기 쉬워진다는 뜻이다.",
        "한 장면의 가까운 대상과 먼 대상에 다시 초점을 맞추려면 해상도가 낮은 새 사진을 촬영해야 한다는 뜻이다.",
        "라이트 필드 카메라는 빛의 필드를 가로질러 도착하는 광선을 기록합니다.",
        "수집 당시에는 중요하지 않은 질문이 나중에 핵심이 될 수 있습니다."
      ],
      explanation:"처음 파일에 여러 거리의 정보가 남아 있어 나중에 무엇을 중심으로 살필지 바뀌어도 새 장면처럼 다시 초점을 맞출 수 있다."
    }
  ]],
  ['2023-2-11/38',[
    {
      choices:[
        "리더십의 가치는 얼마나 눈에 띄는가보다 다른 사람들이 능력을 발휘하고 성장하도록 어떻게 돕는지에 있다.",
        "외향적 특성이 관리자에게 흔한 만큼 조용한 사람은 리더 역할을 맡지 않는 것이 좋다.",
        "성과를 내는 리더가 되려면 먼저 자신이 팀의 중심이라는 인상을 강하게 남겨야 한다.",
        "이 구절은 외향적인 사람들이 전체 인구에서보다 관리자들 사이에서 훨씬 더 흔하다고 보고합니다.",
        "이 아이디어는 서번트 리더십 뒤에 있습니다."
      ],
      explanation:"리더십의 가치는 얼마나 눈에 띄는가보다 다른 사람들이 능력을 발휘하고 성장하도록 어떻게 돕는지에 있다."
    },
    {
      quote:"Such choices require humility, because the person in charge gives attention to someone else.",
      choices:[
        "리더가 다른 사람의 아이디어를 묻고 그 공을 돌리는 것은 관심을 독차지하기보다 팀원의 성장을 돕는 행동이다.",
        "리더가 겸손하면 직원의 좋은 아이디어를 외부에 드러내지 않고 내부에 남겨 두어야 한다는 뜻이다.",
        "팀원에게 관심을 돌리는 행동은 리더가 맡은 성과에 책임을 지지 않는다는 뜻이다.",
        "Regent University의 연구에서는 리더십을 지원하는 자질로서 다른 사람들의 성장을 돕고 봉사하려는 욕구를 지적합니다.",
        "이를 따르는 관리자는 부분적으로 직원과 고객이 각자의 목표를 달성하는지 여부에 따라 성공을 판단합니다."
      ],
      explanation:"리더가 다른 사람의 아이디어를 묻고 그 공을 돌리는 것은 관심을 독차지하기보다 팀원의 성장을 돕는 행동이다."
    }
  ]],
  ['2023-2-11/39',[
    {
      choices:[
        "측정은 늘 최고 정밀도를 목표로 할 필요가 없으며, 질문에 따라서는 조금 덜 정밀해도 더 많은 대상을 조사하는 것이 낫다.",
        "표준 단위가 정해지면 측정에 들어가는 비용과 자료의 범위는 더 이상 고려할 필요가 없다.",
        "큰 집단의 경향은 가능한 한 적은 대상을 재되 각 대상을 최대한 정밀하게 재야만 확인할 수 있다.",
        "프랑스는 다양한 장소에 있는 사람들이 동일한 길이나 양을 더 쉽게 설명할 수 있도록 하는 표준 단위를 개발했습니다.",
        "기업은 또한 의사결정을 위해 수학과 통계를 사용하는 방법을 배웠습니다."
      ],
      explanation:"측정은 늘 최고 정밀도를 목표로 할 필요가 없으며, 질문에 따라서는 조금 덜 정밀해도 더 많은 대상을 조사하는 것이 낫다."
    },
    {
      quote:"When we want to see what is happening across a large group, the gain in coverage can in some cases matter more than the loss in precision.",
      choices:[
        "큰 집단의 경향을 알고 싶다면 개별 측정이 조금 덜 정확해도 관찰 범위가 넓어 더 잘 드러나는 패턴이 있을 수 있다.",
        "관찰 범위를 넓히면 개별 수치가 더 정확해지므로 두 방법의 차이는 언제나 사라진다는 뜻이다.",
        "측정 결과에 오차가 허용되면 어느 문제에도 결과를 적용할 수 있다는 뜻이다.",
        "과학자와 엔지니어들은 양자역학이 완전히 완벽한 측정이라는 오랜 희망에 한계를 두었음에도 불구하고 계속해서 더 높은 정밀도를 추구했습니다.",
        "각 측정이 매우 엄격한 표준을 충족해야 하는 경우 많은 측정을 수행하는 데 비용이 너무 많이 들 수 있습니다."
      ],
      explanation:"큰 집단의 경향을 알고 싶다면 개별 측정이 조금 덜 정확해도 관찰 범위가 넓어 더 잘 드러나는 패턴이 있을 수 있다."
    }
  ]],
  ['2023-2-11/40',[
    {
      choices:[
        "협력이나 기여는 당장 비용이 들지만 신뢰할 만하다는 평판을 만들어 이후 다른 사람의 선택과 기회에 영향을 줄 수 있다.",
        "모든 기여는 즉시 금전 보상을 돌아오게 하므로, 기여의 비용과 평판은 별개다.",
        "협력자의 평판은 다른 사람들이 그 기여를 보지 못할 때 형성되기 쉽다.",
        "Pat Barclay는 게임에 참여하는 모든 사람에게 혜택을 주는 기금에 돈을 투자할 수 있는 기회를 사람들에게 제공함으로써 이 아이디어를 연구했습니다.",
        "협조를 거부하는 사람은 비난을 받을 수도 있고 심지어 처벌을 받을 수도 있습니다."
      ],
      explanation:"협력이나 기여는 당장 비용이 들지만 신뢰할 만하다는 평판을 만들어 이후 다른 사람의 선택과 기회에 영향을 줄 수 있다."
    },
    {
      quote:"Offering help can cost a person something in the moment, but it can also show the group how that person is likely to act in the future.",
      choices:[
        "지금 집단을 위해 비용을 감수하는 행동을 보면 다른 사람들은 그가 앞으로도 협력할지 판단할 단서를 얻는다.",
        "누군가에게 비용이 든다면 그 행동은 앞으로의 신뢰 여부를 말해 주지 못한다는 뜻이다.",
        "나중에 협력할 사람을 고를 때는 그 사람이 집단에 기여한 행동보다 처음 가진 돈의 양만 봐야 한다는 뜻이다.",
        "나중에 그들은 다른 플레이어들에게 돈을 주어 관리할 수 있게 했고, 그 사람들이 그룹에 얼마나 기부했는지도 알았습니다.",
        "다른 연구에 따르면 기여자는 종종 파트너나 리더로 선택됩니다."
      ],
      explanation:"지금 집단을 위해 비용을 감수하는 행동을 보면 다른 사람들은 그가 앞으로도 협력할지 판단할 단서를 얻는다."
    }
  ]],
  ['2023-3-03/20',[
    {
      choices:[
        "토론은 익숙한 믿음의 근거를 시험해 다른 설명을 받아들이거나 증거가 더 필요할 때 판단을 유보하게 해 준다.",
        "논쟁에서는 기존의 믿음을 얼마나 일관되게 유지하는지로 주장의 타당함을 판단한다.",
        "두 사람의 근거가 비슷하다면 토론을 끝내기 위해 반드시 한쪽을 택해야 한다.",
        "준비가 부족하다는 지적도 있지만, 기록을 보면 두 팀 모두 잘 준비했다는 것을 알 수 있다.",
        "학생은 나중에 새로운 증거를 가지고 질문으로 돌아올 수 있습니다."
      ],
      explanation:"토론은 익숙한 믿음의 근거를 시험해 다른 설명을 받아들이거나 증거가 더 필요할 때 판단을 유보하게 해 준다."
    },
    {
      quote:"This makes discussion demanding, since a person must be ready to give up the comfort of being certain.",
      choices:[
        "토론에 참여하려면 이전에 확신했던 이유를 고집하지 않고 새 증거에 따라 믿음을 바꿀 수도 있어야 한다.",
        "토론 자체가 불편해서는 주장을 더 객관적으로 검토할 수 없다는 뜻이다.",
        "논쟁을 시작하기 전에는 논쟁 중에 얻을 정보까지 모두 확인할 수 있어야 한다는 뜻이다.",
        "어떤 경우에는 양쪽의 이유가 똑같이 강력한 것으로 판명됩니다.",
        "어느 쪽도 충분한 증거가 없다면 학생들은 결정하기 전에 더 많은 정보를 기다릴 수 있습니다."
      ],
      explanation:"토론에 참여하려면 이전에 확신했던 이유를 고집하지 않고 새 증거에 따라 믿음을 바꿀 수도 있어야 한다."
    }
  ]],
  ['2023-3-03/21',[
    {
      choices:[
        "협력하는 행동에 대한 평판은 집단 안에서 퍼져, 직접 도움을 받은 적이 없는 사람과의 훗날 관계에도 영향을 준다.",
        "서로에게 직접 도움을 교환할 때만 한 사람의 평판이 그 집단에서 좋아진다.",
        "도움을 잘 주지 않는 사람의 평판은 실제로 도움이 필요할 때 주변의 반응과 관계없다.",
        "수업을 놓친 급우들과 자주 메모를 공유하는 학생을 생각해 보십시오.",
        "소문이 퍼지고, 학생이 뒤처지면 다른 그룹의 급우가 도움을 줄 수도 있습니다."
      ],
      explanation:"협력하는 행동에 대한 평판은 집단 안에서 퍼져, 직접 도움을 받은 적이 없는 사람과의 훗날 관계에도 영향을 준다."
    },
    {
      quote:"The return goes through the group rather than straight back from the person who received the first favor.",
      choices:[
        "선행에 대한 보답이 처음 도움을 받았던 사람에게서만 오는 것이 아니라, 그 행동을 알게 된 다른 집단 구성원에게서 올 수도 있다.",
        "도움을 받은 친구가 다른 사람에게 자기 대신 반드시 보답해 달라고 부탁한다는 뜻이다.",
        "도움을 주고받은 사람은 이후 서로를 다시 만날 때만 협력하게 된다는 뜻이다.",
        "전혀 돕지 않는 것으로 알려진 사람에게도 동일한 프로세스가 적용될 수 있습니다.",
        "누군가가 어떤 행동에 대해 듣게 될 가능성도 오늘 무엇을 할지 선택하는 데 영향을 미칠 수 있습니다."
      ],
      explanation:"선행에 대한 보답이 처음 도움을 받았던 사람에게서만 오는 것이 아니라, 그 행동을 알게 된 다른 집단 구성원에게서 올 수도 있다."
    }
  ]],
  ['2023-3-03/22',[
    {
      choices:[
        "기분은 실제로 느끼는 것이지만 그 원인을 알아차리지 못하면 무관한 사람이나 상황을 판단하는 근거로 삼기 쉽다.",
        "실제 기분을 바탕으로 판단했다면 생긴 이유를 몰라도 상황을 정확히 판단한 것이다.",
        "같은 말을 들었을 때 사람의 기분이 달라져도 그 말에 대한 평가는 바뀌지 않는다.",
        "심리학자 제럴드 클로어(Gerald Clore)는 사람들이 판단을 내릴 때 감정을 어떻게 사용하는지 연구했습니다.",
        "날카로운 말을 하는 친구는 당신이 한 일에 대해 화가 난 것처럼 보일 수도 있습니다."
      ],
      explanation:"기분은 실제로 느끼는 것이지만 그 원인을 알아차리지 못하면 무관한 사람이나 상황을 판단하는 근거로 삼기 쉽다."
    },
    {
      quote:"A feeling is a real experience, but it can be attached to the wrong explanation.",
      choices:[
        "기분이 실제라는 사실과 그 기분을 일으킨 대상을 정확히 파악했다는 사실은 서로 다르다.",
        "기분의 원인을 잘못 짚었다면 실제로 그 감정을 느낀 것이 아니었다는 뜻이다.",
        "기분은 원인이 여러 가지일 경우에만 판정에 영향을 준다는 뜻이다.",
        "그러나 누군가가 처음으로 날씨에 대해 묻는다면 햇빛이 그 느낌의 원천 중 하나로 인식되기가 더 쉽습니다.",
        "같은 질문이라도 같은 사람에게서 다른 대답을 이끌어낼 수 있습니다."
      ],
      explanation:"기분이 실제라는 사실과 그 기분을 일으킨 대상을 정확히 파악했다는 사실은 서로 다르다."
    }
  ]],
  ['2023-3-03/23',[
    {
      choices:[
        "사고는 질문과 응답이 오가는 과정이며, 설명을 듣는 사람의 반응으로 혼자서는 놓친 부분을 찾아 이해를 개선할 수 있다.",
        "생각을 발전시키려면 자신이 완전히 이해할 때까지 다른 사람에게 설명하는 일을 미뤄야 한다.",
        "공부 내용을 글로 쓰는 일은 상대가 곁에 있어 곧바로 답을 해 줄 때만 대화와 비슷하다.",
        "제안은 이를 수락하거나 거부할 수 있는 사람에게 사례를 제시하고, 시험 답변은 다른 사람이 설정한 질문에 응답합니다.",
        "듣는 사람의 반응은 대화를 새로운 방향으로 보낼 수 있습니다."
      ],
      explanation:"사고는 질문과 응답이 오가는 과정이며, 설명을 듣는 사람의 반응으로 혼자서는 놓친 부분을 찾아 이해를 개선할 수 있다."
    },
    {
      quote:"We can therefore use other people as part of our thinking, instead of keeping the entire process in our own heads.",
      choices:[
        "다른 사람에게 설명하고 되묻는 과정은 자신의 생각을 더 정확히 점검하고 발전시키는 데 기여한다.",
        "타인에게 자기 생각의 판단 전부를 맡기는 것이 혼자 공부하는 시간보다 효과적이라는 뜻이다.",
        "생각을 공유할 때 듣는 사람의 이해는 중요하지 않고 설명을 말로 꺼내는 행위에만 가치가 있다는 뜻이다.",
        "상대방이 부재중일 때도 교류하는 것입니다.",
        "파트너에게 아이디어를 설명하는 학생은 파트너가 어디에서 길을 잃었는지 알아차려야 합니다."
      ],
      explanation:"다른 사람에게 설명하고 되묻는 과정은 자신의 생각을 더 정확히 점검하고 발전시키는 데 기여한다."
    }
  ]],
  ['2023-3-03/24',[
    {
      choices:[
        "일상적인 움직임의 에너지를 쓰려면 한 번의 에너지는 작고 흩어져 있다는 점을 고려해 반복되는 장소에서 모아야 한다.",
        "동작이 발생하는 장소보다 한 번의 동작이 빠른지만 알면 에너지를 모으기 쉽다.",
        "배터리를 따로 두지 않고 움직이는 즉시 전기를 써야만 에너지 수집이 가능하다.",
        "사람들은 계단을 오르거나 운동용 자전거의 페달을 밟을 때도 에너지를 사용합니다.",
        "배터리는 사용할 때까지 출력을 유지할 수 있습니다."
      ],
      explanation:"일상적인 움직임의 에너지를 쓰려면 한 번의 에너지는 작고 흩어져 있다는 점을 고려해 반복되는 장소에서 모아야 한다."
    },
    {
      quote:"A single step gives little, and the movements we might collect energy from are spread across many places.",
      choices:[
        "발걸음 하나로 받는 에너지는 적으므로 사람이 반복해서 움직이는 곳에서 조금씩 모으는 것이 실용적이다.",
        "발걸음 하나에 든 에너지를 모두 모을 수 있으므로 여러 번 모을 필요가 없다는 뜻이다.",
        "움직임이 여러 장소에 흩어지면 한 장소에서 반복되는 운동도 에너지 수집에 쓸 수 없다는 뜻이다.",
        "발자국의 압력에 반응하는 장치를 상상해 보십시오.",
        "휴대용 배터리는 전원을 공급하는 장비에 필요할 때까지 에너지를 유지할 수 있습니다."
      ],
      explanation:"발걸음 하나로 받는 에너지는 적으므로 사람이 반복해서 움직이는 곳에서 조금씩 모으는 것이 실용적이다."
    }
  ]],
  ['2023-3-03/29',[
    {
      choices:[
        "중세 이슬람권의 학자들은 조직적인 탐구를 발달시켰고 그 전통이 이후 과학과 이어졌으며 연구에는 지원과 교류의 장이 중요하다.",
        "근대 유럽 과학은 그 이전의 다른 지역 학문과 관계없이 한 번에 시작되었다.",
        "중세 학자들의 작업 결과가 남은 곳은 도서관이나 천문대가 아니라 보건 시설뿐이다.",
        "통치자들은 도서관, 천문대, 병원을 지원했습니다.",
        "이 구절은 후기 시점의 둔화를 설명하고 유럽의 후기 시기의 예로 갈릴레오, 케플러, 뉴턴을 지적합니다."
      ],
      explanation:"중세 이슬람권의 학자들은 조직적인 탐구를 발달시켰고 그 전통이 이후 과학과 이어졌으며 연구에는 지원과 교류의 장이 중요하다."
    },
    {
      quote:"These words make it easier to see a connection between the work of those scholars and later scientific traditions.",
      choices:[
        "오늘날에도 쓰이는 학술어는 시대와 연구 방식이 달라졌어도 앞선 이슬람권 학문이 후대에 이어진 흔적을 보여 준다.",
        "오늘날 비슷한 단어를 쓴다는 점에서 중세와 현대의 연구 방법이 전부 같았음을 알 수 있다.",
        "세 학술 단어는 중세 이슬람 세계가 유럽과 학문 지식을 교류한 적이 없음을 보여 준다.",
        "근동 및 북아프리카에서 스페인에 이르는 지역의 학교에서는 여러 세대의 학자를 양성했습니다.",
        "그들의 방법과 제도는 우리가 현대 과학으로 알고 있는 것과는 달랐습니다."
      ],
      explanation:"오늘날에도 쓰이는 학술어는 시대와 연구 방식이 달라졌어도 앞선 이슬람권 학문이 후대에 이어진 흔적을 보여 준다."
    }
  ]],
  ['2023-3-03/30',[
    {
      choices:[
        "행복에 관한 광고는 소비자의 불만을 구매로 연결할 수 있으므로, 조언을 하는 사람이 어떤 이익을 얻는지 살펴야 한다.",
        "광고의 내용은 오랜 경험에서 온 조언과 같은 목적을 갖기 때문에 근거를 따로 비교할 필요가 없다.",
        "물건을 사면 행복할 수 있는지 판단하려면 광고가 제안하는 생활 방식을 먼저 따라야 한다.",
        "이 구절은 노란색으로 보이는 치아의 예를 제공합니다.",
        "저자는 이러한 메시지를 수년간의 경험을 통해 지식을 얻은 노인들의 조언과 대조합니다."
      ],
      explanation:"행복에 관한 광고는 소비자의 불만을 구매로 연결할 수 있으므로, 조언을 하는 사람이 어떤 이익을 얻는지 살펴야 한다."
    },
    {
      quote:"If the purchase truly provided lasting happiness, the customer might have less reason to buy the next thing.",
      choices:[
        "상품이 영구적으로 만족을 준다면 다음 상품을 살 동기가 줄어들므로 반복 판매에는 불만을 다시 느끼게 하는 쪽이 유리할 수 있다.",
        "상품이 만족을 오래 지속시키면 불만이 커져 같은 상품을 계속 사게 된다는 뜻이다.",
        "판매자는 고객에게 새 해결책을 보여 주기 전에 고객 만족이 오래 가는지부터 확인한다는 뜻이다.",
        "광고는 누군가에게 더 행복한 삶을 위해서는 더 밝은 미소가 필요하다는 것을 느끼게 만들 수도 있습니다.",
        "무언가를 구입하는 것은 그것이 왜 필요하다고 생각하는지 묻는 것보다 더 간단할 수 있습니다."
      ],
      explanation:"상품이 영구적으로 만족을 준다면 다음 상품을 살 동기가 줄어들므로 반복 판매에는 불만을 다시 느끼게 하는 쪽이 유리할 수 있다."
    }
  ]],
  ['2023-3-03/31',[
    {
      choices:[
        "배움과 지혜는 모르는 점을 감추는 데서가 아니라 그것을 알아차리고 질문하여 탐구하는 데서 자란다.",
        "영리하게 보이려면 질문이 생겨도 혼자 답을 찾을 때까지 드러내지 않는 것이 가장 도움이 된다.",
        "학교에서 오랫동안 사실을 배웠다면 무엇을 모르는지도 자연히 분명해진다.",
        "학생이 똑똑해 보이는 데 가장 관심이 있다면 질문을 하는 대신 질문을 숨길 수도 있습니다.",
        "교사는 그 격차를 눈에 띄게 만들고 학습자가 이를 탐색할 수 있는 공간을 제공함으로써 도움을 줄 수 있습니다."
      ],
      explanation:"배움과 지혜는 모르는 점을 감추는 데서가 아니라 그것을 알아차리고 질문하여 탐구하는 데서 자란다."
    },
    {
      quote:"Exploration becomes possible when a hidden difficulty comes into view.",
      choices:[
        "막히던 점을 분명히 알아야 자신이 무엇을 더 질문하고 공부할지 선택할 수 있게 된다.",
        "모르는 것을 인정하면 이미 배운 지식이 사라지기 때문에 탐구를 다시 처음부터 해야 한다는 뜻이다.",
        "교사가 학생 대신 모든 의문을 해결해 줘야 어려움이 겉으로 드러난다는 뜻이다.",
        "그들은 심지어 그들이 이해하는 것의 격차를 드러낼 수 있는 주제를 피할 수도 있습니다.",
        "좋은 질문은 학생이 말하기를 두려워하는 단어로 시작될 수 있습니다."
      ],
      explanation:"막히던 점을 분명히 알아야 자신이 무엇을 더 질문하고 공부할지 선택할 수 있게 된다."
    }
  ]],
  ['2023-3-03/32',[
    {
      choices:[
        "일부 사냥 의식은 생계를 위한 사냥과 동물의 생명에 대한 존중 사이의 불편함을 인정하는 방식이었다.",
        "사냥에 관한 의식은 동물을 빠르게 잡는 방법을 전수하는 데만 목적이 있다.",
        "동물을 존중하는 사냥꾼은 고통을 피하기 위해 사냥 자체를 멈추었다.",
        "예를 들어, 그들은 동물의 조각을 동굴로 가지고 가서 다른 세계로 인도한다고 알려진 바위 표면에 놓을 수 있습니다.",
        "산족의 사냥 관습은 먹이에 대한 존중을 표현하고 동물에 대한 세심한 지식을 활용합니다."
      ],
      explanation:"일부 사냥 의식은 생계를 위한 사냥과 동물의 생명에 대한 존중 사이의 불편함을 인정하는 방식이었다."
    },
    {
      quote:"A ritual can give the hunter a means to acknowledge the difficulty and honor the creature.",
      choices:[
        "의식을 통해 사냥꾼은 생명을 빼앗는 일이 어렵다는 점을 인정하면서 먹이가 된 동물을 존중할 수 있다.",
        "의식이 끝나면 사냥으로 인한 동물의 고통이 실제로 없어졌음을 뜻한다.",
        "사냥꾼은 의식으로 인간과 동물이 근본적으로 다르므로 연민을 가질 필요가 없다고 표현했다는 뜻이다.",
        "연구원 David Lewis-Williams는 일부 사냥 전통을 인간과 그들이 사냥하는 동물 사이의 관계의 일부로 설명합니다.",
        "이 예는 동물에 대한 실질적인 지식을 사냥에 대한 종교적 관점과 연결합니다."
      ],
      explanation:"의식을 통해 사냥꾼은 생명을 빼앗는 일이 어렵다는 점을 인정하면서 먹이가 된 동물을 존중할 수 있다."
    }
  ]],
  ['2023-3-03/33',[
    {
      choices:[
        "로크의 백지 비유는 사람이 태어난 신분만으로 결정되지 않고 경험과 교육, 제도를 바꾸어 다르게 성장할 가능성을 보여 준다.",
        "사람은 태어난 가문의 성질이 그대로 이어지므로 제도를 바꾸어도 성격이나 기회는 거의 달라지지 않는다.",
        "로크의 견해는 아이의 학습 방식만 다루므로 사회 제도에 적용할 수 없다.",
        "봉건 유럽에서는 한 사람이 태어난 가족이 삶의 위치를 ​​크게 결정했습니다.",
        "미국에서 커뮤니티를 구축하려는 일부 사람들은 다른 규칙으로 새로운 시작을 원했습니다."
      ],
      explanation:"로크의 백지 비유는 사람이 태어난 신분만으로 결정되지 않고 경험과 교육, 제도를 바꾸어 다르게 성장할 가능성을 보여 준다."
    },
    {
      quote:"If the way people develop depends on what they experience, then changing institutions and education may change what people can become.",
      choices:[
        "사람을 만드는 데 환경과 경험이 중요하다면, 사회가 제공하는 교육과 기회를 바꾸어 그 사람의 가능성도 바꿀 수 있다.",
        "교육 제도가 이미 바람직하다면 개인 경험이나 가정 환경은 앞으로 어떤 기회도 달라지게 하지 못한다는 뜻이다.",
        "백지 비유가 의미하는 것은 모든 사람이 환경이 달라도 똑같이 성장한다는 점이다.",
        "그런 식으로 조직된 사회는 타고난 것으로 간주되는 차이점을 강조할 이유가 있었습니다.",
        "개인의 가족은 여행 중에 만날 기회에 영향을 미칠 수 있습니다."
      ],
      explanation:"사람을 만드는 데 환경과 경험이 중요하다면, 사회가 제공하는 교육과 기회를 바꾸어 그 사람의 가능성도 바꿀 수 있다."
    }
  ]],
  ['2023-3-03/34',[
    {
      choices:[
        "각색은 옛 작품의 핵심 갈등을 새 독자의 삶과 연결해 작품을 새로운 관점에서 읽고 원작에도 관심을 갖게 할 수 있다.",
        "각색은 새 독자에게 익숙한 내용으로 모든 갈등을 바꿀 때 가장 가치가 있다.",
        "원작에 충실하려면 독자는 익숙한 경험과 연결하기 전에 원작을 먼저 읽어야 한다.",
        "원래 설정이 십대에게 멀게 느껴지는 소설을 생각해 보십시오.",
        "새로운 독자는 나중에 이전 이야기가 어떻게 전달되었는지 알고 싶어할 수도 있습니다."
      ],
      explanation:"각색은 옛 작품의 핵심 갈등을 새 독자의 삶과 연결해 작품을 새로운 관점에서 읽고 원작에도 관심을 갖게 할 수 있다."
    },
    {
      quote:"The connection gives the new version a purpose beyond repeating the plot.",
      choices:[
        "각색의 가치는 사건 순서를 그대로 다시 말하는 데 그치지 않고, 새로운 독자가 옛 이야기와 자기 경험을 연결하도록 하는 데 있다.",
        "원작을 찾아보지 않는 독자가 있다면 각색의 줄거리도 전달되지 않았다는 뜻이다.",
        "각색이 새 역할을 가지려면 원작과 공유하는 갈등이나 선택이 없어야 한다는 뜻이다.",
        "어떤 사람들은 새 버전이 원본에서 가치를 빼앗을 수 있다고 생각합니다.",
        "어린 독자는 이야기를 자신의 삶의 문제와 연결할 수 있고 그 출처에 대해 호기심을 가질 수 있습니다."
      ],
      explanation:"각색의 가치는 사건 순서를 그대로 다시 말하는 데 그치지 않고, 새로운 독자가 옛 이야기와 자기 경험을 연결하도록 하는 데 있다."
    }
  ]],
  ['2023-3-03/35',[
    {
      choices:[
        "확신이 없을 때 우리는 관련 있다고 여기는 사람들의 행동을 판단 기준으로 삼으며, 집단의 메시지도 그 관련성에 따라 영향이 달라진다.",
        "낯선 곳에서는 자신과 관련이 없는 사람들의 행동을 가장 믿을 만한 기준으로 삼는다.",
        "집단의 이익을 내세운 광고는 어떤 사회에서든 개인의 이익을 강조한 광고보다 설득력이 높다.",
        "새로운 클럽에 도착한 학생은 다른 학생들이 어디에 앉는지, 언제 연설을 시작하는지 확인하기 위해 기다릴 수 있습니다.",
        "이 글은 한국과 미국의 광고를 비교한 연구를 인용합니다."
      ],
      explanation:"확신이 없을 때 우리는 관련 있다고 여기는 사람들의 행동을 판단 기준으로 삼으며, 집단의 메시지도 그 관련성에 따라 영향이 달라진다."
    },
    {
      quote:"The reaction of strangers may tell them less than the reaction of people they regard as relevant.",
      choices:[
        "어느 집단의 행동이 자기 선택에 단서가 되는지는 그 사람들을 자신과 비슷하거나 중요하다고 보느냐에 달려 있다.",
        "행동을 판단할 때 가까운 친구에게서 얻는 정보는 낯선 사람의 행동을 더 많이 보면 언제든 대체할 수 있다는 뜻이다.",
        "관련 집단을 중요하게 여기는 대신 자기 가치나 취향을 모두 버리게 된다는 뜻이다.",
        "해당 연구에서는 한국 환경에서 그룹 혜택을 강조하는 광고가 더 설득력이 있었습니다.",
        "친숙한 동료는 낯선 장소에서 유용한 정보 소스가 될 수 있습니다."
      ],
      explanation:"어느 집단의 행동이 자기 선택에 단서가 되는지는 그 사람들을 자신과 비슷하거나 중요하다고 보느냐에 달려 있다."
    }
  ]],
  ['2023-3-03/36',[
    {
      choices:[
        "모두가 행복을 추구한다고 말해도 뜻하는 바는 다를 수 있어, 아리스토텔레스는 실제 인간의 삶을 살펴 좋은 삶의 내용을 구체화했다.",
        "아리스토텔레스는 사람들이 행복이라는 단어에 동의하면 추구하는 삶도 같다고 보았다.",
        "행복의 뜻을 정하려면 실제 인간이 사회 속에서 어떻게 사는지보다 그리스어 어원만 살피면 된다.",
        "그의 대답은 흔히 행복으로 번역되는 그리스어인 eudaimonia입니다.",
        "독서에서는 이러한 접근 방식을 자연주의적이라고 부릅니다."
      ],
      explanation:"모두가 행복을 추구한다고 말해도 뜻하는 바는 다를 수 있어, 아리스토텔레스는 실제 인간의 삶을 살펴 좋은 삶의 내용을 구체화했다."
    },
    {
      quote:"A shared goal still needs a clear account of what it involves.",
      choices:[
        "행복이라는 같은 단어를 목표로 삼아도 무엇이 좋은 삶인지 이해하려면 그 목표에 어떤 삶이 포함되는지 구체적으로 따져야 한다.",
        "공동의 목표를 명확히 한다는 것은 모든 사람이 행복을 가장 먼저 쾌락으로 이해한다는 뜻이다.",
        "좋은 삶의 의미를 구체화하면 사회 속에서 개인의 행동을 관찰할 필요가 없다는 뜻이다.",
        "어떤 사람은 즐거움을 먼저 생각할 수도 있고, 어떤 사람은 죽음 이후의 구원을 생각할 수도 있습니다.",
        "그 대답은 이 세상의 인간 생활에 대해 무엇을 배울 수 있는지에 달려 있습니다."
      ],
      explanation:"행복이라는 같은 단어를 목표로 삼아도 무엇이 좋은 삶인지 이해하려면 그 목표에 어떤 삶이 포함되는지 구체적으로 따져야 한다."
    }
  ]],
  ['2023-3-03/37',[
    {
      choices:[
        "감정은 위험을 알아차리게 하지만, 위험을 판단할 때는 결과의 심각성뿐 아니라 일어날 확률도 함께 따져야 한다.",
        "사람들은 나쁜 일이 일어날 확률을 알려 주면 항상 그 차이에 비례해서 대비 비용을 정한다.",
        "감정이 위험을 과장할 수 있으므로 얼마나 큰 피해인지와 관계없이 확률만 보아야 한다.",
        "한 연구에서 사람들은 감전의 가능성에 직면했고 이를 피하기 위해 얼마를 지불할 것인지 질문을 받았습니다.",
        "이 연구는 때때로 감정과 가능성이 얼마나 멀리 떨어져 있는지 보여줍니다."
      ],
      explanation:"감정은 위험을 알아차리게 하지만, 위험을 판단할 때는 결과의 심각성뿐 아니라 일어날 확률도 함께 따져야 한다."
    },
    {
      quote:"The thought of the painful event seemed to matter more than the great difference in how likely it was.",
      choices:[
        "전기 충격의 고통이 두려워 확률 차이에 충분히 반응하지 못했으므로, 결과의 느낌이 발생 가능성에 대한 판단을 압도할 수 있다.",
        "두 경우에 비슷한 금액을 낸 것은 사람들이 두 충격이 서로 다르게 아프다는 것을 알아챘기 때문이라는 뜻이다.",
        "충격 가능성이 작은 경우에는 전혀 두려움을 느끼지 않아 대비 비용도 거의 쓰지 않았다는 뜻이다.",
        "예를 들어, 두려움은 주의를 기울여야 할 비용에 대해 우리에게 경고할 수 있습니다.",
        "한 가지 가능성은 매우 적었지만 다른 한 가지는 거의 확실했습니다."
      ],
      explanation:"전기 충격의 고통이 두려워 확률 차이에 충분히 반응하지 못했으므로, 결과의 느낌이 발생 가능성에 대한 판단을 압도할 수 있다."
    }
  ]],
  ['2023-3-03/38',[
    {
      choices:[
        "말의 의미는 집단의 오랜 사용 방식에 영향을 받지만, 화자는 그것을 새로운 상황에서 활용해 다른 느낌이나 뜻을 전달할 수 있다.",
        "한 표현이 오랫동안 쓰인 곳이 있다면 다른 곳에서 사용해도 그 의미는 전혀 바뀌지 않는다.",
        "새로운 상황에서 쓴 말을 바르게 이해하려면 사람들이 먼저 이전의 쓰임을 모두 잊어야 한다.",
        "사람들은 현재 대화가 시작되기 전에 매우 다양한 환경에서 다양한 목적으로 이 단어를 사용해 왔습니다.",
        "이 구절은 일반적인 말하기 방식이 그룹, 기관 및 공유 활동의 역사를 통해 성장한다고 주장합니다."
      ],
      explanation:"말의 의미는 집단의 오랜 사용 방식에 영향을 받지만, 화자는 그것을 새로운 상황에서 활용해 다른 느낌이나 뜻을 전달할 수 있다."
    },
    {
      quote:"The speaker depends on listeners recognizing something of its usual role, yet the new setting may change what they take it to mean.",
      choices:[
        "법정에서 쓰던 말투를 친구 사이의 놀이에서 쓰면 원래 말투를 알아듣기에 오히려 장난스럽게 해석할 수 있다.",
        "같은 문구가 장난처럼 들리는 것은 듣는 이가 원래의 말투를 알아보지 못하기 때문이라는 뜻이다.",
        "말하는 사람은 집단에서 통용되던 표현을 사용하면 자신과 그 표현의 관계를 드러낼 수 없다는 뜻이다.",
        "이러한 초기 사용은 청취자가 듣기를 기대하는 내용을 형성할 수 있습니다.",
        "단어의 형태는 종종 사람들이 이미 알고 있는 환경을 상기시켜 줍니다."
      ],
      explanation:"법정에서 쓰던 말투를 친구 사이의 놀이에서 쓰면 원래 말투를 알아듣기에 오히려 장난스럽게 해석할 수 있다."
    }
  ]],
  ['2023-3-03/39',[
    {
      choices:[
        "자료의 패턴과 원인 설명을 구별하고, 가정과 불확실성을 보이는 도구로 복잡하고 자료가 드문 문제를 판단할 수 있다.",
        "과거 자료로 특정 패턴을 찾으면 여러 요소가 얽힌 사건에서도 원인이 저절로 결정된다.",
        "원인이 아직 확실하지 않은 패턴은 드문 위험을 판단할 때 어떤 정보도 제공할 수 없다.",
        "의사는 환자에게 치료가 신체 내부에서 어떻게 작용하는지 알려줄 수 있습니다.",
        "이는 익숙하지 않은 생태학적 재해와 같이 과거 사례가 거의 없는 위험을 사람들이 평가하는 데 도움이 될 수 있습니다."
      ],
      explanation:"자료의 패턴과 원인 설명을 구별하고, 가정과 불확실성을 보이는 도구로 복잡하고 자료가 드문 문제를 판단할 수 있다."
    },
    {
      quote:"That pattern can be helpful, but it does not by itself say what caused the improvement.",
      choices:[
        "치료받은 환자가 나아진 경우가 많다는 결과는 단서지만, 다른 원인을 판단하기 전에는 치료가 개선을 일으켰다고 확정할 수 없다.",
        "기계가 찾은 패턴은 의사가 알고 있는 치료 작용을 판단에 쓸 필요가 없다는 뜻이다.",
        "치료 결과가 더 좋은 경우가 많다면 불확실한 연결을 따로 표시하는 일이 불필요하다는 뜻이다.",
        "또한 문제가 서로에게 영향을 미치는 많은 사건과 관련되어 있을 때 사람들은 실수를 하기 쉽습니다.",
        "네트워크는 사건들 사이에 제안된 연관성을 표시하고 우리가 사건에 대해 얼마나 불확실한지 설명할 수 있습니다."
      ],
      explanation:"치료받은 환자가 나아진 경우가 많다는 결과는 단서지만, 다른 원인을 판단하기 전에는 치료가 개선을 일으켰다고 확정할 수 없다."
    }
  ]],
  ['2023-3-03/40',[
    {
      choices:[
        "도시에서는 서로 모르는 사람들이 가까이 살며 행동의 영향을 주고받으므로, 비공식적인 관습 대신 함께 적용되는 공식 규칙이 중요해진다.",
        "도시로 사람이 몰리면 이웃의 영향을 덜 받으므로 건물과 소음에 관한 규칙이 불필요해진다.",
        "도시 규칙은 주민이 서로 잘 알고 이미 같은 관습을 공유할 때에만 효과가 있다.",
        "많은 주민들이 낯선 사람들이고, 고객, 점원, 수행원으로서만 만나는 사람들을 알 수도 있습니다.",
        "한 건물의 화재는 다른 많은 사람들을 위협할 수 있으며, 시끄러운 소음이나 더러운 공기는 주변 거리에 있는 낯선 사람들에게 영향을 미칠 수 있습니다."
      ],
      explanation:"도시에서는 서로 모르는 사람들이 가까이 살며 행동의 영향을 주고받으므로, 비공식적인 관습 대신 함께 적용되는 공식 규칙이 중요해진다."
    },
    {
      quote:"Rules provide a shared standard for people who may never meet.",
      choices:[
        "낯선 주민끼리도 화재나 소음 같은 문제를 일으키는 행동을 같은 기준으로 관리하며 생활을 조정할 수 있다.",
        "주민이 규칙을 공통으로 적용받는다는 것은 서로의 사생활과 선택까지 모두 알아야 한다는 뜻이다.",
        "규칙이 있으면 한 사람이 자기 집에서 한 결정이 주변의 낯선 사람에게 영향을 줄 수 없다는 뜻이다.",
        "일부 주민들은 친숙한 이웃이 공유된 관습을 시행할 수 있는 능력이 떨어지기 때문에 더 많은 자유를 누리고 있습니다.",
        "건물이 어디로 가는지, 어떻게 안전하게 유지되는지, 사업장에서 발생할 수 있는 소음의 정도를 규제할 수 있습니다."
      ],
      explanation:"낯선 주민끼리도 화재나 소음 같은 문제를 일으키는 행동을 같은 기준으로 관리하며 생활을 조정할 수 있다."
    }
  ]],
  ['2023-3-04/20',[
    {
      choices:[
        "큰 문제를 해결할 때 수치로 규모를 파악하고, 인간의 일상을 관찰해 수치가 보여 주지 못한 원인과 해결책을 살펴야 한다.",
        "설비 정보만 정확하면 사람들이 왜 공간을 사용하는지 관찰할 필요가 없다.",
        "인류학의 목적은 사람들이 하는 행동을 측정 가능한 숫자로 바꾸는 데 있다.",
        "아마도 제어 장치에 접근하기 어렵거나 작업자가 공간을 공유하는 다른 방법을 찾았을 수도 있습니다.",
        "관찰자는 사람들이 장소를 어떻게 사용하는지 관찰하고, 이에 대해 질문하고, 그룹 간 계정을 비교할 수 있습니다."
      ],
      explanation:"큰 문제를 해결할 때 수치로 규모를 파악하고, 인간의 일상을 관찰해 수치가 보여 주지 못한 원인과 해결책을 살펴야 한다."
    },
    {
      quote:"Those details can explain patterns that a large set of numbers only points out.",
      choices:[
        "수치에서 방이 잘 쓰이지 않는다고 알 수는 있지만, 사람들이 방을 피하는 까닭을 이해하려면 일상을 직접 살펴야 한다.",
        "일상을 관찰하면 이미 눈에 띈 수치의 경향을 더 이상 검토할 필요가 없다는 뜻이다.",
        "설비가 많을수록 사람들이 공간을 이용하는 이유는 숫자만으로 쉽게 설명된다는 뜻이다.",
        "이와 동일한 접근 방식은 사람들이 자동차에서 필요한 것이 무엇인지, 자동차에 의존하는 이유를 묻는 데 도움이 될 수 있습니다.",
        "과학은 문제의 규모를 파악하는 데 도움이 됩니다."
      ],
      explanation:"수치에서 방이 잘 쓰이지 않는다고 알 수는 있지만, 사람들이 방을 피하는 까닭을 이해하려면 일상을 직접 살펴야 한다."
    }
  ]],
  ['2023-3-04/21',[
    {
      choices:[
        "고정관념과 다른 사람을 만나도 관찰자가 느낀 불편함을 상대의 탓으로 해석하면 자신의 편견을 고치기 어렵다.",
        "고정관념에 어긋나는 상대를 만나면 당황할 수 있지만 편견은 즉시 사라진다.",
        "연구에서는 상대의 실제 성격을 평가하면 참여자의 신체 반응을 모두 설명할 수 있었다.",
        "Wendy Mendes는 대학생들이 라틴계 배우들을 만나도록 하여 이러한 반응을 연구했습니다.",
        "연구자들은 만남 과정에서 참가자들의 신체 변화를 측정했습니다."
      ],
      explanation:"고정관념과 다른 사람을 만나도 관찰자가 느낀 불편함을 상대의 탓으로 해석하면 자신의 편견을 고치기 어렵다."
    },
    {
      quote:"The person who breaks the rule may be judged negatively even though the difficulty comes from the observer's expectation.",
      choices:[
        "상대의 문제 때문이 아니라 관찰자의 기대가 어긋나 불편해졌는데도 관찰자는 상대를 부정적으로 평가할 수 있다.",
        "고정관념에 맞지 않은 사람은 자신이 세운 규칙을 지키지 않은 것으로 평가된다는 뜻이다.",
        "관찰자는 상대의 행동을 접하기 전에 자신의 편견을 정확히 인식했다는 뜻이다.",
        "혈관이 좁아지고 심장 활동이 변화한다는 것은 사람들이 위협에 직면했을 때 나타나는 것과 같은 반응을 암시합니다.",
        "놀라움은 관찰자가 조사할 필요가 거의 없었던 믿음을 드러낼 수 있습니다."
      ],
      explanation:"상대의 문제 때문이 아니라 관찰자의 기대가 어긋나 불편해졌는데도 관찰자는 상대를 부정적으로 평가할 수 있다."
    }
  ]],
  ['2023-3-04/22',[
    {
      choices:[
        "비율을 사람이 상상하기 쉬운 실제 인원수로 풀어 말하면 숫자의 크기를 바꾸지 않고도 더 쉽게 이해하게 할 수 있다.",
        "청중이 숫자를 이해하기 쉽게 하려면 매우 작은 비율을 다른 값으로 바꾸어 더 크게 보여 줘야 한다.",
        "복잡한 숫자를 쉽게 전달하려면 구체적인 인원수보다 백분율로만 표시해야 한다.",
        "어떤 사람은 수업 시간에 백분율을 계산하는 방법을 알면서도 연설 중에 그것이 무엇을 의미하는지 상상하는 데 여전히 어려움을 겪을 수 있습니다.",
        "이는 원래 수치가 1보다 작을 때 특히 유용합니다."
      ],
      explanation:"비율을 사람이 상상하기 쉬운 실제 인원수로 풀어 말하면 숫자의 크기를 바꾸지 않고도 더 쉽게 이해하게 할 수 있다."
    },
    {
      quote:"The point is to keep the value of the number while changing the way it is presented.",
      choices:[
        "0.2%를 500명 중 1명이라고 하면 둘 다 같은 비율이지만, 청중은 사람을 떠올려 뜻을 쉽게 파악할 수 있다.",
        "비율을 바꾸지 않는다는 것은 숫자가 나온 문장의 형식도 그대로 두는 것을 뜻한다.",
        "인원수로 바꾸면 비율이 더 작아지기 때문에 청중이 뜻을 기억하기 쉽다는 말이다.",
        "두 형식 모두 동일한 공유를 설명합니다.",
        "또한 숫자가 무엇을 의미하는지 기억하기가 더 쉽습니다."
      ],
      explanation:"0.2%를 500명 중 1명이라고 하면 둘 다 같은 비율이지만, 청중은 사람을 떠올려 뜻을 쉽게 파악할 수 있다."
    }
  ]],
  ['2023-3-04/23',[
    {
      choices:[
        "기후 변화처럼 멀게 느껴지는 문제도 익숙한 장소나 자신의 삶에 미칠 영향을 그려 보면 행동할 이유가 분명해질 수 있다.",
        "기후 변화에 대한 행동은 모든 사람이 동일한 전국 평균 수치를 접할 때 가장 강해진다.",
        "대규모 문제에 대한 개인의 걱정은 자신과 가까운 곳을 생각해도 정책 지지와 관련이 없다.",
        "점점 커지는 산불 위험에 직면한 가족은 집을 떠나는 것을 고려해야 할 수도 있습니다.",
        "이 아이디어는 원격으로 보이는 다른 문제에도 적용될 수 있습니다."
      ],
      explanation:"기후 변화처럼 멀게 느껴지는 문제도 익숙한 장소나 자신의 삶에 미칠 영향을 그려 보면 행동할 이유가 분명해질 수 있다."
    },
    {
      quote:"Seeing how a large issue could alter a life helps turn a vague fear into a reason to act.",
      choices:[
        "막연한 미래 위험을 자신이 아는 해변이나 동네의 변화로 상상하면 그 문제에 대응하려는 동기가 생길 수 있다.",
        "익숙한 장소에서 피해가 아직 발생하지 않았다면 미래를 상상하는 일에는 아무 효과가 없다는 뜻이다.",
        "스스로 느끼는 두려움이 커지면 문제를 해결하는 정책의 필요성을 직접 확인할 수 없다는 뜻이다.",
        "예를 들어, 기후 변화를 전 세계적인 기온 상승으로만 설명하면 멀게 느껴질 수 있습니다.",
        "익숙한 장소는 사람들에게 앞으로 다가올 변화를 그려볼 수 있는 유용한 방법을 제공할 수 있습니다."
      ],
      explanation:"막연한 미래 위험을 자신이 아는 해변이나 동네의 변화로 상상하면 그 문제에 대응하려는 동기가 생길 수 있다."
    }
  ]],
  ['2023-3-04/24',[
    {
      choices:[
        "관측 결과가 과학 법칙과 어긋나 보이면 실제 사건뿐 아니라 그 사건의 신호가 관찰자에게 전달되는 과정도 점검해야 한다.",
        "목성의 위성이 일찍 보이는 때에는 위성의 공전 속도 자체가 반드시 빨랐다.",
        "지구와 목성 사이의 거리가 바뀌어도 빛이 관찰자에게 오는 시간은 그대로이므로 운동 법칙만 검토하면 된다.",
        "행성들이 서로 더 가까워지면 달이 일찍 보이는 것처럼 보였습니다.",
        "두 경우 모두 관찰자는 과거 위치를 보고 있습니다."
      ],
      explanation:"관측 결과가 과학 법칙과 어긋나 보이면 실제 사건뿐 아니라 그 사건의 신호가 관찰자에게 전달되는 과정도 점검해야 한다."
    },
    {
      quote:"The case shows why checking a scientific law may also require checking how the information reached the observer.",
      choices:[
        "목성의 위성 운동이 달라진 것처럼 보인 현상은 위성이 아니라 빛이 지구까지 오는 데 걸린 시간이 달라졌기 때문일 수 있다.",
        "빛의 도달 시간이 다르다는 사실만으로 위성들의 운동 법칙이 존재하지 않는다고 결론 내릴 수 있다는 뜻이다.",
        "관측할 때마다 오류를 없애려면 지구에서 과거의 위치를 볼 수 없도록 해야 한다는 뜻이다.",
        "타이밍을 설명하는 다른 방법이 있습니다.",
        "경로가 짧을수록 지연 시간이 줄어듭니다."
      ],
      explanation:"목성의 위성 운동이 달라진 것처럼 보인 현상은 위성이 아니라 빛이 지구까지 오는 데 걸린 시간이 달라졌기 때문일 수 있다."
    }
  ]],
  ['2023-3-04/29',[
    {
      choices:[
        "음악 연습에 도움이 되는 피드백은 막연한 평가보다 다음에 바꿀 행동을 알려 주며, 적절한 피드백은 학습자의 수준에 따라 다르다.",
        "초보자의 연주는 가능한 한 많은 비판으로 평가해야 무엇부터 고칠지 판단할 수 있다.",
        "경험이 많은 연주자도 선생님이 없으면 목표와 현재 연주를 비교할 수 없다.",
        "고급 연주자는 교사 없이도 그러한 비교를 하는 방법을 배울 수 있습니다.",
        "칭찬은 개별 수업에서 어린 학습자와 학생들에게 도움이 될 수 있습니다."
      ],
      explanation:"음악 연습에 도움이 되는 피드백은 막연한 평가보다 다음에 바꿀 행동을 알려 주며, 적절한 피드백은 학습자의 수준에 따라 다르다."
    },
    {
      quote:"For instance, saying that the last few notes are rushed tells the student more than saying that the performance was poor.",
      choices:[
        "마지막 음이 빨랐다고 구체적으로 알려 주면 학생이 어느 부분의 박자를 다시 연습할지 알 수 있다.",
        "연습할 때는 정확한 개선점을 알려 주는 것보다 발표가 좋았는지 나빴는지 평가하는 일이 먼저라는 뜻이다.",
        "음이 빨라졌다는 지적은 연주 전체의 수준이 낮다는 평가만 전달할 뿐이라는 뜻이다.",
        "젊은 음악가는 한 곡을 여러 번 연주하고도 여전히 변경해야 할 부분을 놓칠 수 있습니다.",
        "더 발전된 학생들은 종종 더 많은 비판을 통해 발전할 수 있습니다."
      ],
      explanation:"마지막 음이 빨랐다고 구체적으로 알려 주면 학생이 어느 부분의 박자를 다시 연습할지 알 수 있다."
    }
  ]],
  ['2023-3-04/30',[
    {
      choices:[
        "호르몬은 맞는 수용체가 있는 세포에만 작용하며, 되먹임으로 분비량이 지나치게 늘지 않도록 조절된다.",
        "혈액에 섞인 호르몬은 지나가는 세포마다 같은 신호를 일으킨다.",
        "호르몬이 표적 세포에 한 번 도달하면 몸은 그 뒤 분비 속도를 바꿀 수 없다.",
        "호르몬이 충분히 순환되거나 그 효과가 필요한 수준에 도달하면 피드백을 통해 시스템에 추가 방출을 늦추도록 지시할 수 있습니다.",
        "혈액은 근원지에서 표적까지의 경로를 제공합니다."
      ],
      explanation:"호르몬은 맞는 수용체가 있는 세포에만 작용하며, 되먹임으로 분비량이 지나치게 늘지 않도록 조절된다."
    },
    {
      quote:"The shapes of the hormone and the receptor fit together much as a key fits a lock.",
      choices:[
        "자물쇠와 열쇠 비유는 호르몬이 혈액으로 여러 조직을 지나도 특정 수용체와 결합할 수 있는 세포만 반응함을 보여 준다.",
        "수용체는 아무 호르몬이나 받아들인 뒤 세포 안에서 필요한 신호를 골라낸다는 뜻이다.",
        "열쇠가 맞는다는 말은 호르몬이 이동할 경로를 알고 특정 세포에 곧바로 도착한다는 뜻이다.",
        "분비선은 이를 혈액으로 방출하여 매우 다양한 조직을 통과하게 합니다.",
        "이렇게 하면 원래 신호가 제한 없이 커지는 것을 방지할 수 있습니다."
      ],
      explanation:"자물쇠와 열쇠 비유는 호르몬이 혈액으로 여러 조직을 지나도 특정 수용체와 결합할 수 있는 세포만 반응함을 보여 준다."
    }
  ]],
  ['2023-3-04/31',[
    {
      choices:[
        "말하거나 움직이는 속도와 표현 방식이 비슷하면 처음 만난 사람끼리도 대화를 편하게 느낄 수 있다.",
        "첫 만남에서 느끼는 친근함은 함께 보낸 시간이 길어진 뒤에만 나타난다.",
        "대화 속도가 다른 사람끼리는 리듬이 달라도 멈춤을 항상 같은 방식으로 해석한다.",
        "어떤 사람들은 빠르게 말하고, 빠르게 움직이며, 많은 몸짓으로 자신의 감정을 표현합니다.",
        "한 사람에게는 정상적으로 느껴지는 일시정지가 다른 사람에게는 너무 길어 보일 수 있습니다."
      ],
      explanation:"말하거나 움직이는 속도와 표현 방식이 비슷하면 처음 만난 사람끼리도 대화를 편하게 느낄 수 있다."
    },
    {
      quote:"A shared style can give people an early sense that they get along, even before they learn much about each other.",
      choices:[
        "상대의 말과 반응을 자연스럽게 예상할 수 있으면 서로의 배경을 잘 모르더라도 잘 맞는다는 인상이 생길 수 있다.",
        "표현 방식이 같으면 시간과 경험에 관계없이 모든 면에서 서로 잘 맞는다는 뜻이다.",
        "첫인상은 상대의 말과 몸짓이 아니라 그 사람에 대해 미리 알고 있던 사실만으로 정해진다는 뜻이다.",
        "다른 사람들은 더 느린 속도로 말하고 자신의 감정을 덜 공개적으로 표현합니다.",
        "요점은 초기 매력뿐만 아니라 나중에 발전할 수 있는 조화에 관한 것입니다."
      ],
      explanation:"상대의 말과 반응을 자연스럽게 예상할 수 있으면 서로의 배경을 잘 모르더라도 잘 맞는다는 인상이 생길 수 있다."
    }
  ]],
  ['2023-3-04/32',[
    {
      choices:[
        "바우어새의 장식은 짝을 끌어들이지만 장식의 성공이 실험에서 측정한 사고력의 척도라고 보기는 어렵다.",
        "장식을 잘 만드는 수컷이 짝을 얻는 까닭은 문제 해결 능력만으로 안정적으로 설명된다.",
        "암컷은 장식의 겉모양에 전혀 반응하지 않고 재료를 구하는 수컷의 과정에만 관심을 갖는다.",
        "막대기, 꽃, 열매 및 기타 밝은 물체를 사용한 다음 구조물 근처에서 움직임이나 소리를 수행할 수 있습니다.",
        "새들은 주변에서 찾은 재료로 전시물을 만듭니다."
      ],
      explanation:"바우어새의 장식은 짝을 끌어들이지만 장식의 성공이 실험에서 측정한 사고력의 척도라고 보기는 어렵다."
    },
    {
      quote:"The result gives a reason to question whether the display is a straightforward measure of the abilities tested.",
      choices:[
        "사고력 검사 점수가 높은 새가 짝을 더 잘 얻지 않았으므로, 장식이 그 검사에서 잰 능력을 곧바로 보여 준다고 할 수 없다.",
        "검사와 짝짓기 성공 사이의 관계가 없으므로 암컷이 장식에 반응하지 않는다는 뜻이다.",
        "한 연구에서 관계가 나타나지 않았다는 사실로 모든 종류의 사고력과 장식은 무관하다고 단정할 수 있다.",
        "여성은 배열 자체의 모습에 매력을 느낄 수도 있습니다.",
        "2013년의 한 연구에서는 사고 능력 테스트에서 새의 성과와 짝을 유인하는 성공을 비교했습니다."
      ],
      explanation:"사고력 검사 점수가 높은 새가 짝을 더 잘 얻지 않았으므로, 장식이 그 검사에서 잰 능력을 곧바로 보여 준다고 할 수 없다."
    }
  ]],
  ['2023-3-04/33',[
    {
      choices:[
        "소비자는 상품과 함께 검색·질문·구매에서 겪는 경험을 평가하며, 편리하고 만족스러운 과정은 재구매를 도울 수 있다.",
        "구매 과정이 불편해도 상품을 좋아하면 고객은 언제나 같은 매장을 다시 찾는다.",
        "온라인에서 상품을 판매할 때 선택을 돕는 유일한 방법은 상품을 빨리 검색하게 하는 것이다.",
        "실제 매장에서는 좋은 진열과 개인 서비스를 통해 도움을 줄 수 있습니다.",
        "호스트는 제품 작동 방식을 보여주고 시청자는 질문과 의견을 보냅니다."
      ],
      explanation:"소비자는 상품과 함께 검색·질문·구매에서 겪는 경험을 평가하며, 편리하고 만족스러운 과정은 재구매를 도울 수 있다."
    },
    {
      quote:"A customer can like a product and still avoid the store that sells it.",
      choices:[
        "상품을 좋게 평가해도 그것을 찾거나 사는 과정이 불편하면 같은 매장에서 다시 사고 싶지 않을 수 있다.",
        "고객이 매장을 피한다는 사실은 그 매장의 상품에 문제가 생겼음을 반드시 뜻한다.",
        "상품을 좋아해도 매장을 피하는 사람은 다른 매장이나 온라인에서도 그 상품을 구하지 않는다는 뜻이다.",
        "실시간 스트리밍은 다양한 종류의 접촉을 추가합니다.",
        "쇼핑객은 다른 사이트를 방문할 때까지 기다리지 않고 동일한 플랫폼을 통해 답변을 듣고 구매할 수 있습니다."
      ],
      explanation:"상품을 좋게 평가해도 그것을 찾거나 사는 과정이 불편하면 같은 매장에서 다시 사고 싶지 않을 수 있다."
    }
  ]],
  ['2023-3-04/34',[
    {
      choices:[
        "헤겔과 아리스토텔레스는 개인과 보편의 관계를 다루지만, 헤겔은 공통된 이성을, 아리스토텔레스는 개별 존재를 더 근본에 둔다.",
        "두 철학자는 모두 개별 사람이 근본이고 공통으로 쓰는 이성은 그 사람들로부터 파생된다고 보았다.",
        "헤겔이 보편을 더 근본에 두었다는 것은 사람들의 행동과 의견이 실제로 모두 같다는 뜻이다.",
        "이 구절은 그의 관점을 아리스토텔레스의 실체 설명과 비교합니다.",
        "아리스토텔레스에게는 특정 인물과 같은 특정 사물이 일차적입니다."
      ],
      explanation:"헤겔과 아리스토텔레스는 개인과 보편의 관계를 다루지만, 헤겔은 공통된 이성을, 아리스토텔레스는 개별 존재를 더 근본에 둔다."
    },
    {
      quote:"People on that road do not each have their own form of reason, even if their actions and opinions differ.",
      choices:[
        "도로 비유는 사람들이 다른 의견을 내더라도 그들이 사용하는 이성은 사람마다 별개의 것이 아니라 공유하는 것이라는 뜻이다.",
        "같은 도로 위에서 걷는 사람들은 모두 한 가지 결론에 도달해야 이성을 썼다는 뜻이다.",
        "각자의 의견이 다르면 그들 사이에 공유되는 합리적 사고 방식도 없다는 뜻이다.",
        "일반적인 종류나 범주는 개인에 대해 언급되기 때문에 부차적인 것입니다.",
        "이러한 구별은 개별 행동에 대한 헤겔의 관심이 아리스토텔레스의 설명에서와 같은 입장을 개별성에 부여하지 않는 이유를 설명하는 데 도움이 될 수 있습니다."
      ],
      explanation:"도로 비유는 사람들이 다른 의견을 내더라도 그들이 사용하는 이성은 사람마다 별개의 것이 아니라 공유하는 것이라는 뜻이다."
    }
  ]],
  ['2023-3-04/35',[
    {
      choices:[
        "말과 이미지는 현실을 그대로 전달하는 듯해도, 함께 놓인 기호와 사용 맥락에 따라 뜻이 달라질 수 있다.",
        "사진은 언어보다 직접적인 매체이므로 글의 설명과 관계없이 뜻이 고정된다.",
        "말의 뜻이 바뀌는 까닭은 시대의 변화이며, 같은 시대에 놓인 문장 맥락은 영향을 주지 않는다.",
        "단어는 사람들이 개념에 붙이는 표시입니다.",
        "비슷한 문제가 사진과 영화에서도 나타납니다."
      ],
      explanation:"말과 이미지는 현실을 그대로 전달하는 듯해도, 함께 놓인 기호와 사용 맥락에 따라 뜻이 달라질 수 있다."
    },
    {
      quote:"The same picture can carry a different message when placed beside a different caption.",
      choices:[
        "같은 사진이라도 어떤 설명을 곁들이느냐에 따라 보는 사람이 주목하는 부분과 해석이 바뀔 수 있다.",
        "사진 옆의 글이 달라지면 원본 사진의 물리적인 구성이 바뀐다는 뜻이다.",
        "그림이 여러 뜻으로 읽힌다면 보는 사람은 앞서 본 다른 그림을 떠올리지 못한다는 뜻이다.",
        "의미가 어떻게 바뀌는지 면밀히 살펴보면 단 한 가지 요점만 제시하는 것처럼 보였던 텍스트의 긴장감을 드러낼 수 있습니다.",
        "미디어에서 사람들은 종종 그러한 여러 층위를 통해 세상을 봅니다."
      ],
      explanation:"같은 사진이라도 어떤 설명을 곁들이느냐에 따라 보는 사람이 주목하는 부분과 해석이 바뀔 수 있다."
    }
  ]],
  ['2023-3-04/36',[
    {
      choices:[
        "초기 지구가 물질을 모으고 뜨거워지면서 물질이 움직일 수 있게 되었고, 밀도에 따라 분리되며 층 구조가 만들어졌다.",
        "지구는 차가운 상태에서 가벼운 물질이 먼저 중심에 쌓여 현재와 같은 층 구조를 이루었다.",
        "지구의 층은 밀도가 아니라 물질의 표면에 붙어 있던 수분의 양만으로 나뉘었다.",
        "그 몸이 성장함에 따라 당기는 힘도 증가했고 더 큰 물체를 끌어당겼습니다.",
        "특정 화합물이 분해되면서 물과 가스가 방출되었습니다."
      ],
      explanation:"초기 지구가 물질을 모으고 뜨거워지면서 물질이 움직일 수 있게 되었고, 밀도에 따라 분리되며 층 구조가 만들어졌다."
    },
    {
      quote:"The materials could then separate according to density.",
      choices:[
        "열과 압력 때문에 물질이 이동할 수 있게 되자 무거운 것은 안으로, 가벼운 것은 바깥으로 갈라질 수 있었다.",
        "밀도가 비슷한 물질은 온도와 이동 가능성에 관계없이 반드시 서로 다른 층으로 갈라졌다는 뜻이다.",
        "물과 기체가 방출될 때 모든 금속은 지구의 바깥쪽에 머물렀다는 뜻이다.",
        "출발 물질은 외부가 차갑고 건조했습니다.",
        "젊은 지구의 물질은 차가워진 동안에는 자유롭게 움직일 수 없었습니다."
      ],
      explanation:"열과 압력 때문에 물질이 이동할 수 있게 되자 무거운 것은 안으로, 가벼운 것은 바깥으로 갈라질 수 있었다."
    }
  ]],
  ['2023-3-04/37',[
    {
      choices:[
        "지도와 이야기, 영상은 한 관점을 정상처럼 보이게 해 사람과 장소를 이해하는 방식을 좌우하고 다른 형태의 권력을 뒷받침한다.",
        "제국의 영향력은 군대와 무역에서만 나오며 사람과 장소를 어떻게 그리는지는 그 영향력과 별개다.",
        "현대 영상은 땅을 직접 지배하지 않으므로 사람들이 세계를 보는 관점을 바꿀 수 없다.",
        "제국은 자신의 세력을 확장하기 위해 군대와 무역 회사를 이용할 수 있습니다.",
        "그런 다음 통로는 토지를 직접 점유하는 데 영향력이 덜 의존할 수 있는 현대 환경의 영화 및 위성 이미지로 전환됩니다."
      ],
      explanation:"지도와 이야기, 영상은 한 관점을 정상처럼 보이게 해 사람과 장소를 이해하는 방식을 좌우하고 다른 형태의 권력을 뒷받침한다."
    },
    {
      quote:"When people repeatedly see the world from one point of view, that view can come to appear normal.",
      choices:[
        "같은 시각이 반복 노출되면 특정 관점임을 알아차리기 어려워지고, 다른 관점이 들릴 자리가 줄어들 수 있다.",
        "같은 지도를 반복해서 보면 다른 관점도 자연스럽게 함께 접하게 된다는 뜻이다.",
        "모든 사람이 한 관점을 공유하면 그 관점이 실제 세계의 전체를 설명한다는 뜻이다.",
        "지도는 멀리 떨어진 장소를 이름을 지정하고, 측정하고, 관리할 수 있는 영역으로 표시할 수 있습니다.",
        "저자는 영문학, 지도 제작 등 유럽 제국의 사례를 제시합니다."
      ],
      explanation:"같은 시각이 반복 노출되면 특정 관점임을 알아차리기 어려워지고, 다른 관점이 들릴 자리가 줄어들 수 있다."
    }
  ]],
  ['2023-3-04/38',[
    {
      choices:[
        "서로 다른 생물을 하나의 ‘동물’ 범주로 부르는 방식은 차이를 지우고 인간 중심의 경계를 자연스러워 보이게 할 수 있다.",
        "다른 생물을 ‘동물’이라고 묶는 것은 인간과 그 생물 사이의 관계에 아무 영향도 주지 않는다.",
        "데리다가 새 말을 제안한 까닭은 인간 외부의 생물에 모든 경우 적용되는 정확한 경계를 만들기 위해서다.",
        "그는 일반적인 라벨이 함께 묶는 많은 동물에 관심을 끌기 위해 animot라는 단어를 제안합니다.",
        "프랑스어에서는 새로운 단어의 일부가 명명 행위를 가리킵니다."
      ],
      explanation:"서로 다른 생물을 하나의 ‘동물’ 범주로 부르는 방식은 차이를 지우고 인간 중심의 경계를 자연스러워 보이게 할 수 있다."
    },
    {
      quote:"One label can hide differences that matter to the beings it names.",
      choices:[
        "물고기·까마귀·유인원을 같은 이름으로만 보면 각 생물의 서로 다른 삶과 인간이 맺는 관계가 잘 드러나지 않는다.",
        "생물들을 같은 범주로 부르면 그들의 차이를 더 구체적으로 알 수 있어 관찰할 필요가 없다는 뜻이다.",
        "한 이름이 다르다는 사실만 알면 인간이 다른 생물을 대하는 방식은 자동으로 바뀐다는 뜻이다.",
        "자크 데리다(Jacques Derrida)는 우리가 그리는 경계는 이보다 더 복잡하다고 주장합니다.",
        "인간을 중심으로 대하는 것은 사람들이 자신의 이익을 위해 다른 생물을 이용하는 것에 대해 생각하는 방식에 영향을 미칠 수 있습니다."
      ],
      explanation:"물고기·까마귀·유인원을 같은 이름으로만 보면 각 생물의 서로 다른 삶과 인간이 맺는 관계가 잘 드러나지 않는다."
    }
  ]],
  ['2023-3-04/39',[
    {
      choices:[
        "정밀 관찰은 천체를 예측하는 데 도움이 되지만, 어떤 증거를 믿는지는 시대의 지식관에 따라 달라져 왔다.",
        "바빌로니아의 관측 기록이 남은 뒤로 관찰의 중요성은 모든 시대에 한 방향으로 계속 커졌다.",
        "중세 학자들이 추론을 택한 까닭은 바빌로니아 사람들이 천체를 관찰한 경험이 없었기 때문이다.",
        "바빌로니아 천문학자들은 하늘의 움직임을 주의 깊게 기록했습니다.",
        "기록은 또한 나중에 무슨 일이 일어날지 예측하는 데 도움이 되었습니다."
      ],
      explanation:"정밀 관찰은 천체를 예측하는 데 도움이 되지만, 어떤 증거를 믿는지는 시대의 지식관에 따라 달라져 왔다."
    },
    {
      quote:"A useful method can lose status when ideas about knowledge change.",
      choices:[
        "한때 유용했던 관찰법도 추상적 추론을 더 중시하는 사회에서는 지식을 얻는 데 덜 중요한 방법으로 여겨질 수 있다.",
        "관찰을 어떤 시대에 덜 믿었다는 것은 관찰로 미래 움직임을 예측하는 능력이 실제로 사라졌다는 뜻이다.",
        "측정이 정확할수록 시대의 지식관과 무관하게 모두가 그 방법을 믿었다는 뜻이다.",
        "그들은 변화하는 물질 세계에 대한 그리스 사상을 활용하고 보다 안정적인 특성이나 원인을 찾았습니다.",
        "훨씬 후에 과학 혁명이 진행되는 동안 하늘을 관찰하는 것은 사람들의 믿음을 바꾸는 데 다시 중요해졌습니다."
      ],
      explanation:"한때 유용했던 관찰법도 추상적 추론을 더 중시하는 사회에서는 지식을 얻는 데 덜 중요한 방법으로 여겨질 수 있다."
    }
  ]],
  ['2023-3-04/40',[
    {
      choices:[
        "학습한 특징을 더 강하게 보여 주는 새 자극이 실제로 보상받던 자극보다 선호될 수 있다.",
        "쥐는 한 번 보상받았던 도형을 형태가 조금만 달라져도 선택할 수 없었다.",
        "더 긴 직사각형에 대한 선호는 실험 전에 그 모양에 더 많은 먹이를 주어 훈련한 결과였다.",
        "실험에서 쥐는 모양이 음식과 연결되어 있기 때문에 처음으로 사각형을 선택하는 방법을 배웠습니다.",
        "그런 다음 연구자들은 한쪽이 더 긴 직사각형을 제안하고 이를 선택하면 더 큰 보상을 제공했습니다."
      ],
      explanation:"학습한 특징을 더 강하게 보여 주는 새 자극이 실제로 보상받던 자극보다 선호될 수 있다."
    },
    {
      quote:"The new shape had never been linked with a larger reward, yet the rats chose it.",
      choices:[
        "쥐가 처음 보는 더 긴 직사각형을 고른 것은, 익숙한 모양을 외우기보다 ‘정사각형과 다른 정도’를 단서로 배웠을 수 있음을 보여 준다.",
        "쥐는 두 도형을 구분할 수 없었으므로 큰 보상을 받을 쪽을 우연히 골랐다는 뜻이다.",
        "새 도형을 고른 경우에는 경험에서 배운 특징이 선택에 영향을 미칠 가능성이 없다는 뜻이다.",
        "쥐들은 그 직사각형을 선택하는 법을 배웠습니다.",
        "이 구절에서는 이러한 종류의 변화를 정점 이동(Peak Shift)이라고 부릅니다."
      ],
      explanation:"쥐가 처음 보는 더 긴 직사각형을 고른 것은, 익숙한 모양을 외우기보다 ‘정사각형과 다른 정도’를 단서로 배웠을 수 있음을 보여 준다."
    }
  ]]
]);

const inferencePatterns = [
  {
    pattern:/\b(?:even if|even when|although|even though|despite)\b/i,
    choices:[
      '앞에 나온 조건이나 어려움이 있어도, 함께 언급한 결과가 가능하다는 점을 보여 준다.',
      '앞에 나온 조건이 해결되어야만, 함께 언급한 결과가 가능하다는 점을 보여 준다.',
      '함께 언급한 결과가 앞에 나온 조건을 생기게 했다는 인과관계를 보여 준다.',
      '앞에 나온 조건에서만 그 결과가 나타나며, 다른 경우에는 적용하기 어렵다는 점을 보여 준다.',
      '앞에 나온 조건을 선택하는 일이 그 결과보다 중요하다는 판단을 보여 준다.'
    ],
    explanation:'양보 표현을 기준으로 앞뒤를 연결해 보세요. 문장은 조건이나 어려움이 있더라도 함께 제시한 가능성이 사라지지 않는다는 뜻이에요.'
  },
  {
    pattern:/\b(?:instead of|rather than)\b/i,
    choices:[
      '두 방식 중 글이 더 중요하게 보는 대안이나 기준에 주목하게 한다.',
      '두 방식의 차이보다 둘을 반드시 함께 적용해야 한다는 점을 강조한다.',
      '두 방식을 사용하는 순서를 먼저 정해야 같은 결과를 얻을 수 있다는 뜻이다.',
      '어느 방식을 선택하는가는 결과와 관계가 없다는 뜻이다.',
      '앞서 제시된 두 가지 방식 모두 지금 상황에서는 실천하기 어렵다는 뜻이다.'
    ],
    explanation:'instead of와 rather than은 대비되는 두 대상을 놓고, 어느 쪽에 주목하거나 어느 방법을 택해야 하는지 보여 줘요.'
  },
  {
    pattern:/,\s*(?:but|yet)\s+/i,
    choices:[
      '앞부분만 보면 놓치기 쉬운 다른 측면이 있으며, 뒤에 나온 사실도 고려해야 한다는 뜻이다.',
      '뒷부분은 앞부분에서 말한 사실의 직접적인 원인을 설명한다는 뜻이다.',
      '뒷부분은 앞부분과 같은 판단을 구체적인 사례로 반복한다는 뜻이다.',
      '두 사건 사이의 차이는 시간 순서뿐이며, 두 부분의 판단은 똑같다는 뜻이다.',
      '앞에 나온 사실의 적용 범위가 뒤에 나온 상황으로만 한정된다는 뜻이다.'
    ],
    explanation:'but이나 yet 뒤에서는 앞부분에서 생긴 예상과 다른 측면을 제시해요. 두 내용이 어떻게 다르게 읽히는지 살펴보세요.'
  },
  {
    pattern:/^If\b.+,\s*.+/i,
    choices:[
      '특정한 조건이 갖춰지면 그에 맞는 결과나 대응이 가능하다는 뜻이다.',
      '그 결과가 먼저 일어나면 문장 처음에 나온 조건이 생긴다는 뜻이다.',
      '문장 처음의 조건이 달라져도 그 결과는 똑같이 나타난다는 뜻이다.',
      '문장 처음의 조건이 이미 충족되었고, 그 결과도 발생했다는 뜻이다.',
      '문장 처음에 나온 조건과 그 결과는 서로 독립된 두 사례라는 뜻이다.'
    ],
    explanation:'if절의 조건과 주절의 결과를 구별하세요. 글은 조건이 충족될 때 어떤 일이 가능하거나 예상되는지를 보여 줘요.'
  },
  {
    pattern:/\bbecause\s+(?!of\b)/i,
    choices:[
      '문장 안의 한 사실은 다른 사실이나 반응이 나타나는 이유를 설명해 준다.',
      '설명된 반응이 먼저 일어나야 문장 속 원인이 만들어진다는 뜻이다.',
      '두 사실이 시간상 연달아 나타나지만 이유와 결과의 관계는 아니라는 뜻이다.',
      '앞서 제시한 사례의 결과가 다른 경우에도 무조건 같다는 뜻이다.',
      '두 사실 중 어느 하나만 선택해도 같은 결과가 난다는 뜻이다.'
    ],
    explanation:'because가 이끄는 부분은 나머지 내용이 나타나는 까닭이에요. 원인과 결과를 바꾸어 읽으면 의미가 달라져요.'
  },
  {
    pattern:/\b(?:for example|for instance)\b/i,
    choices:[
      '글에서 제시한 생각을 구체적인 경우에 적용하면 어떻게 나타나는지 보여 준다.',
      '앞에 제시한 생각에 맞지 않는 반례를 들어 주장을 뒤집는다.',
      '이 사례에서만 앞의 생각이 성립하고 다른 경우에는 적용되지 않음을 보여 준다.',
      '이 사례가 다른 모든 사례보다 자주 일어난다는 빈도를 비교한다.',
      '앞에 나온 주장과 별개의 문제를 새로 제기하고 그쪽으로 주제를 바꾼다.'
    ],
    explanation:'이 문장은 글의 생각을 구체적인 사례에 연결해요. 한 사례가 등장한다고 해서 글의 전체 적용 범위가 그 사례로 한정되지는 않아요.'
  },
  {
    pattern:/\b(?:more|less|fewer|better|worse|easier|harder)\b[^.!?]{0,50}\bthan\b/i,
    choices:[
      '어떤 기준에서 두 대상이나 상황이 차이를 보이는지 주목하게 한다.',
      '한 대상이 문장에 제시된 기준 이외의 모든 기준에서도 앞선다는 뜻이다.',
      '두 대상이 서로 달라 보이지만, 문장에 나온 기준에서는 차이가 없다는 뜻이다.',
      '뒤에 언급된 대상이 앞에 언급된 대상을 직접 변화시켰다는 뜻이다.',
      '두 상황 중 하나는 실제 사례이고 다른 하나는 사실과 무관한 예외라는 뜻이다.'
    ],
    explanation:'비교 표현은 문장에 나온 특정 기준에서의 차이를 말해요. 그 차이를 모든 속성이나 인과관계로 확대할 수는 없어요.'
  }
];

function topicText(sentence) {
  const text = sentence.trim().replace(/^(?:그러나|하지만|따라서|결국|또한|예를 들어|예컨대)[,\s]+/,'');
  const attribution = /^(?:(?:이 |위 )?(?:글(?:에서는|에서|은)|지문(?:에서는|에서|은)|본문(?:에서는|에서|은)|구절(?:에서는|에서|은))|(?:필자|저자|글쓴이|작가|저술가)는)\s+/;
  const rest = text.replace(attribution,'');
  const indirect = rest.match(/^(.+?)(?:다고|라고|는다고)\s+(?:말합니다|설명합니다|강조합니다|주장합니다|지적합니다|제안합니다|말한다|설명한다|강조한다|주장한다|지적한다|제안한다)\.?$/);
  if (!indirect) return text;
  const stem = indirect[1];
  if (/[이가](?:\s|$)/.test(stem) || /(?:한|는|있|없|되|었|였|같|많|작|크|하|이|아니)$/.test(stem)) {
    return rest.replace(/\s+$/,'');
  }
  return text;
}

function passageQuestionRows(passage) {
  const stop = new Set(['the','this','that','with','from','they','their','these','what','when','which','will','about','them','more','have','there','also','some','then','were','into','each','than','could','would','people','person','passage','example','says','helps','think','make','another','things','different','sometimes']);
  const scopeTerms = /^(?:(?:the passage|the author|the writer|the text)\s+(?:says|suggests|argues|concludes|claims|emphasizes|shows|explains why|urges|warns)|the (?:point|main|idea|lesson)|overall|in short|in the end|what matters|these examples show|the example shows)\b/i;
  const sceneTerms = /^(?:for example|for instance|imagine|think of|suppose|a person|a student|a child|a worker|a scientist|one day|one person|one student|one child|one shop|one company|one farmer)\b/i;
  const dependentStart = /^(?:(?:it|they|he|she|this|that|these|those|such|both)\s+(?!(?:means|shows|explains|suggests)\b)|doing (?:this|that)\b)/i;
  const examples = /\b(?:example|for instance|for example|imagine|suppose|picture a|think of)\b/i;
  const rows = passage.sentences.map(([english,translation],index) => ({
    english,korean:topicText(translation),index,
    central:scopeTerms.test(english),
    scene:sceneTerms.test(english),
    dependent:dependentStart.test(english),
    example:examples.test(english),
    terms:new Set((english.toLowerCase().match(/[a-z]{4,}/g) || [])
      .map(word => word.replace(/(?:ing|ed|s)$/,''))
      .filter(word => word.length > 3 && !stop.has(word)))
  }));
  const frequencies = new Map();
  for (const {terms} of rows) for (const term of terms) frequencies.set(term,(frequencies.get(term) || 0) + 1);
  const thematicWeight = row => [...row.terms].reduce((sum,word) => sum + Math.min(2.5,(frequencies.get(word) - 1) * .75),0);
  const last = rows.length - 1;
  const overlap = (a,b) => [...a.terms].reduce((n,word) => n + (b.terms.has(word) ? 1 : 0),0);
  for (const row of rows) {
    const position = row.index >= last - 2 ? 4 - (last - row.index) : row.index < 3 ? 1 : 0;
    row.topicScore = Math.min(7,thematicWeight(row)) + position + (row.central ? 9 : 0)
      - (row.scene ? 5 : 0) - (row.dependent ? 5 : 0) - (row.example ? 2 : 0)
      - (/\b\d+\b/.test(row.english) ? 3 : 0) - (row.korean.length < 18 ? 4 : 0);
  }
  return {rows,overlap};
}

// Original advanced quizzes from 2/advanced, indexed by the selfstudy passage key.
// The original passage index determines the order of the choices.
const advancedQuizzes = readingLevel === 'advanced' ? {
  "advanced-1/1": [0,[["probabilistic view의 문맥상 뜻은?","확률에 근거한 관점","~의 핵심인","사회적으로 구성된"],["전형적인 범주 구성원을 더 빨리 알아보는 이유는?","다른 구성원들과 공유하는 특징이 많아서","다른 구성원보다 예외적이어서","관찰할 수 있는 특징이 없어서"],["글에서 박쥐는 무엇을 보여 주는 사례인가요?","전형성이 낮으면 분류가 어려울 수 있다","모든 포유류는 비슷한 특징을 보인다","두려움이 있으면 범주를 더 잘 구분한다"]]],
  "advanced-1/2": [1,[["central to의 문맥상 뜻은?","~의 핵심인","사회적으로 구성된","생활 방식의 변화"],["뛰어난 리더가 공감을 중요하게 여기는 이유는?","공감 자체에 가치가 있다고 보아서","공감이 언제나 수익을 높여 주어서","직원이 공감을 요구할 때만 필요해서"],["글이 말하는 진정성 있는 리더십의 핵심은?","결과보다 자신의 가치와 도덕적 신념에 따른 공감","목표를 달성할 때에만 보여 주는 공감","직원보다 이해관계자의 수익을 앞세우는 판단"]]],
  "advanced-1/3": [2,[["socially constructed의 문맥상 뜻은?","사회적으로 구성된","생활 방식의 변화","소득"],["타히티 사례에서 사람들이 실제로 경험한 것은?","사랑하는 사람을 잃고 낯설고 아픈 느낌을 경험했다","슬픔을 뜻하는 말을 자주 사용했다","사랑하는 사람을 잃어도 아무 느낌이 없었다"],["언어와 감정에 대한 글의 주장은?","특정 감정 단어가 없어도 그 감정을 경험할 수 있다","문화마다 기본 감정은 완전히 다르다","감정 단어가 생겨야 비로소 그 감정을 느낀다"]]],
  "advanced-1/4": [3,[["lifestyle changes의 문맥상 뜻은?","생활 방식의 변화","소득","시도"],["글에서 제시한 작은 실천은 무엇인가요?","고기와 유제품 섭취를 조금 줄이기","모든 식품을 항상 비닐로 포장해 사기","먼저 주변 사람의 선택을 바꾸기"],["환경을 보호하는 실천에 관한 글의 핵심은?","가능한 작은 변화도 의미가 있다","완벽히 실천할 수 없다면 시작할 필요가 없다","큰 생활 변화만 환경에 영향을 준다"]]],
  "advanced-1/5": [4,[["income의 문맥상 뜻은?","소득","시도","철학자"],["아이스크림 사례가 설명하는 것은?","더 많이 먹을수록 추가로 얻는 만족이 줄 수 있다","소득이 오르면 모든 상품을 정확히 두 배 산다","물건의 가격이 높으면 만족감도 커진다"],["스포츠 팬의 사례가 보여 주는 것은?","팬들은 더 많은 경기를 원해 일반적인 한계 효용의 예와 다를 수 있다","팬들은 경기가 늘면 더 이상 경기를 보지 않는다","경기 편성은 관중의 수요와 관련이 없다"]]],
  "advanced-1/6": [5,[["attempts의 문맥상 뜻은?","시도","철학자","과학의 진보"],["글에서 슬로 패션이 권장하는 행동은?","품질 좋은 옷을 적게 사서 오래 입기","값싼 옷을 더 자주 사서 교체하기","의류가 생산되는 조건에 관심을 두지 않기"],["글에서 옷을 만들고 수선하는 활동이 보여 주는 것은?","의류 생산과 소비가 다시 긴밀해질 수 있다","산업화 이전에는 아무도 옷을 소유하지 않았다","직접 만드는 옷은 공장에서 만든 옷과 구별할 수 없다"]]],
  "advanced-1/7": [6,[["philosopher의 문맥상 뜻은?","철학자","과학의 진보","~하는 과정에서"],["차고에 있는 상자를 본 사람이 위험을 느끼는 데 필요한 것은?","다이너마이트가 위험하다는 사실을 알아차리는 것","누가 상자를 옮겼는지 조사하는 것","상자를 둔 사람의 경고 의도를 알아차리는 것"],["글이 설명하는 자연적 의미의 특징은?","누군가 전달하려는 의도가 없어도 의미가 생길 수 있다","발신자의 의도가 있어야만 의미가 생긴다","말로 전달된 정보만 자연적 의미가 된다"]]],
  "advanced-1/8": [7,[["scientific progress의 문맥상 뜻은?","과학의 진보","~하는 과정에서","필연적으로"],["임종기 치료 사례에서 제시한 한계는?","생명을 유지해도 삶의 질을 높이지 못할 수 있다","의료 기술은 생명을 연장할 수 없다","모든 환자는 의료 기술 덕분에 고통에서 벗어난다"],["과학적 통제와 인간 복지에 관한 글의 주장은?","자연을 통제하는 능력이 늘어도 복지가 항상 향상되지는 않는다","자연을 통제할수록 모든 사람이 더 행복해진다","과학은 자연에 대한 이해를 높일 수 없다"]]],
  "advanced-1/9": [8,[["in the process of의 문맥상 뜻은?","~하는 과정에서","필연적으로","절댓값"],["야생 닭 조상의 어떤 행동을 보고 가설을 세웠나요?","밤에 나무에 올라가 잔다","다른 동물과 함께 먹이를 찾는다","낮에 땅속에 숨는다"],["야생 동물의 행동 지식은 사육 동물 복지에 어떻게 도움이 되나요?","사육 동물이 원하는지 검증할 행동 후보를 제시한다","사육 동물이 원하는 행동을 검증 없이 확정한다","사육 동물과 야생 동물이 모든 행동을 똑같이 한다는 것을 증명한다"]]],
  "advanced-1/10": [9,[["inevitably의 문맥상 뜻은?","필연적으로","절댓값","참여시키는 것"],["비례 선거 제도는 무엇을 맞추려 하나요?","정당의 득표수와 얻는 의석수","후보자 수와 선거 운동 기간","여당과 야당의 전체 지지자 수"],["글은 선거 제도를 무엇을 중심으로 분류하나요?","표를 의석으로 바꿨을 때 나오는 결과","투표가 실시되는 계절과 장소","후보자의 선거 운동 방식"]]],
  "advanced-1/11": [10,[["absolute value의 문맥상 뜻은?","절댓값","참여시키는 것","확률에 근거한 관점"],["같은 멜로디를 알아볼 수 있는 핵심 조건은?","음 사이의 상대적 간격이 유지되는 것","모든 음의 절대적인 높이가 유지되는 것","반드시 같은 악기와 같은 음량으로 연주되는 것"],["의자 비유가 설명하는 멜로디의 특징은?","일부 조건이 바뀌어도 같은 대상으로 인식된다","항상 특정한 공간에서만 알아볼 수 있다","음높이가 조금이라도 바뀌면 다른 곡이 된다"]]],
  "advanced-1/12": [11,[["incorporating의 문맥상 뜻은?","참여시키는 것","확률에 근거한 관점","~의 핵심인"],["새 프로젝트를 시작할 때 기자들은 독자에게 무엇을 하나요?","질문을 던지고 필요한 지식이나 도움을 요청한다","완성된 기사만 공개하고 토론을 막는다","이미 취재한 내용을 모두 지우고 독자에게 맡긴다"],["글에서 독자의 역할은 무엇인가요?","취재에 필요한 지식과 의견을 보태는 참여자","기사가 완성된 뒤에만 반응하는 소비자","신문사의 광고만 담당하는 이해관계자"]]],
  "advanced-2/1": [12,[["millennium의 문맥상 뜻은?","천년기","인지","의식"],["범고래의 발성 방언이 문화의 증거인 이유는?","집단마다 다르고 세대를 거쳐 전해지기 때문에","모든 집단이 태어날 때부터 같은 방언을 쓰기 때문에","먹이를 찾을 때만 발성을 하기 때문에"],["글의 주제로 가장 적절한 것은?","연구가 밝혀낸 돌고래의 인지 능력과 문화","바다 깊이에 따라 달라지는 돌고래의 이동 경로","먹이 경쟁이 돌고래의 몸집에 미치는 영향"]]],
  "advanced-2/2": [13,[["place faith in의 문맥상 뜻은?","~을 믿다","생태의","감당할 수 있는 가격의"],["새로운 기술적 해결책이 일으킬 수 있는 일은?","또 다른 문제를 만들어 추가 기술 개입을 요구한다.","소비량을 통제하지 않아도 생태 문제를 모두 해결한다.","기술의 전문화가 진행될수록 새 문제는 자연히 사라진다."],["글쓴이의 핵심 주장은?","기술과 함께 실제 소비를 줄이는 변화가 필요하다.","생태 위기를 해결하려면 모든 기술 사용을 중단해야 한다.","기술 발전만으로 소비 증가의 영향을 상쇄할 수 있다."]]],
  "advanced-2/3": [14,[["legislation의 문맥상 뜻은?","법률, 입법","마련된","규제하다"],["동물 복지의 접근에 가까운 것은?","동물을 이용하는 과정에서 고통을 줄이는 것","인간이 동물을 자원으로 여길 권리 자체를 부정하는 것","동물의 고통을 고려할 필요가 없다고 주장하는 것"],["글이 설명하는 핵심 차이는?","동물 이용의 방식을 개선하는 관점과 이용의 정당성 자체를 묻는 관점의 차이","야생 동물과 반려동물의 생물학적 차이","동물의 지능을 측정하는 두 가지 실험 방법의 차이"]]],
  "advanced-2/4": [15,[["consistently의 문맥상 뜻은?","일관되게","~의 맥락에서","개인 교사"],["고대 그리스 교육에서 학생에게 요구된 것은?","교사와 구두로 교류하며 적극적으로 참여하는 것","교사와 만나지 않고 글로만 질문하는 것","배운 내용에 질문하지 않고 조용히 필사하는 것"],["글의 주제로 가장 적절한 것은?","교사와 학생의 긴밀한 교류를 바탕으로 한 고대 그리스 교육","고대 그리스의 학교 건축과 도시 계획","고대 그리스의 교육을 대체한 새로운 제도"]]],
  "advanced-2/5": [16,[["approval의 문맥상 뜻은?","인정","성격이 형성되는 시기","돌봐 주는 사람"],["어린 시절 인정을 충분히 받지 못했다고 느낀 사람에게 나타날 수 있는 반응은?","사랑을 잃을까 두려워 타인의 인정을 지나치게 구한다.","타인의 평가에 반드시 무관심해진다.","성인이 되면 어린 시절 경험과 무관하게 같은 반응을 보인다."],["글의 주제로 가장 적절한 것은?","어린 시절의 경험이 성인기의 인정 욕구에 미치는 영향","공식적인 보상이 직장인의 임금에 미치는 영향","아이의 독립성을 높이는 놀이의 종류"]]],
  "advanced-2/6": [17,[["motivation의 문맥상 뜻은?","동기","~을 토대로 삼다","노력을 들이다"],["목표가 가까워질 때 나타나는 경향은?","목표를 향한 행동이 빨라지거나 노력이 커진다.","목표를 달성할 가능성이 높아질수록 활동량이 줄어든다.","목표까지의 거리와 행동에는 어떤 관련도 없다."],["쥐와 인간의 사례가 보여 주는 공통 원리는?","목표에 가까워질수록 동기가 강해질 수 있다.","같은 보상이라면 목표가 멀수록 동기가 강해진다.","동기를 느끼려면 목표를 반드시 눈으로 확인해야 한다."]]],
  "advanced-2/7": [18,[["reasoned의 문맥상 뜻은?","이성적으로 생각한","사례","파악하다"],["이성적으로 생각할 수 있는 사람도 충동적으로 행동하는 이유는?","자신이 충분히 파악하지 못한 감정이 쌓일 수 있기 때문에","이성적인 사고를 하는 사람에게는 감정이 없기 때문에","충동적인 행동은 항상 의식적으로 세운 계획의 결과이기 때문에"],["글의 주제로 가장 적절한 것은?","의식적으로 알아차리지 못한 감정과 충동적 행동의 관계","지능 검사에서 높은 점수를 얻는 방법","감정을 자세히 설명할수록 기억력이 향상되는 이유"]]],
  "advanced-2/8": [19,[["thought pattern의 문맥상 뜻은?","사고 패턴","신경 경로","처리하고 넘어가다"],["반복적으로 사용한 사고 경로가 하는 역할은?","정보 처리와 결정을 빠르게 한다.","같은 과업을 할수록 처리 속도를 늦춘다.","과거 경험이 다음 결정에 영향을 주지 않게 한다."],["글의 주제로 가장 적절한 것은?","반복으로 형성된 사고 패턴이 일상과 전문성에 주는 도움","모든 반복 학습이 창의성을 없애는 과정","생각의 속도와 무관한 신체 운동의 이점"]]],
  "advanced-2/9": [20,[["emerging의 문맥상 뜻은?","새로 나타나는","권력의 이동","주변부 참여자"],["디지털 미디어에서 청소년이 할 수 있는 역할은?","사회와 정치에 참여하고 새로운 미디어 변화를 이끈다.","성인이 만든 정보를 소비하는 역할로 제한된다.","새로운 미디어가 자리 잡은 뒤에만 참여할 수 있다."],["글의 주제로 가장 적절한 것은?","디지털 시대에 참여자이자 혁신가가 될 수 있는 청소년","청소년이 디지털 기기에 접근해서는 안 되는 이유","미디어 시장에서 청소년의 소비 지출을 줄이는 방법"]]],
  "advanced-2/10": [21,[["unwritten의 문맥상 뜻은?","명문화되지 않은","예절","정해 놓다"],["침엽수의 꼭대기 가지는 어떤 사례인가?","글이 설명하는 이상적인 나무 형태의 예외","모든 나무가 공유하는 형태의 유일한 사례","나무의 수명을 판단할 수 없게 하는 인간 활동의 사례"],["글에서 나무의 예절이 가리키는 것은?","오래 살 수 있는 나무의 생김새와 성장 방식","사람이 숲에서 지켜야 하는 행동 규범","나무의 종류마다 다른 번식 계절"]]],
  "advanced-2/11": [22,[["think of A as B의 문맥상 뜻은?","A를 B로 여기다","산출, 드러내기","생산"],["기술과 지식의 관계에 대한 설명으로 적절한 것은?","기술이 지식 생산에 관여하고 우리가 경험하는 세계를 드러낸다.","기술은 이미 만들어진 지식만 전달할 수 있다.","기술이 바뀌어도 세계를 경험하는 방식은 언제나 동일하다."],["글의 주제로 가장 적절한 것은?","기술이 우리가 세계를 알고 이해하는 방식에 미치는 영향","새로운 기술의 시장 가격을 정하는 절차","지식 생산과 무관한 도구만 일상에서 쓰는 방법"]]],
  "advanced-2/12": [23,[["consult의 문맥상 뜻은?","참고하다","전문 자료원","추적해 찾아내다"],["팬 편집자가 언어 장벽에 대응하는 방법은?","기계 번역을 이용하거나 여러 언어를 쓰는 동료의 도움을 받는다.","유료 자료만 사용해 번역을 피한다.","동료와의 정보 교류를 중단하고 최신 자료만 읽는다."],["글의 주제로 가장 적절한 것은?","팬 편집자의 정보 탐색 방식과 접근을 가로막는 장벽","팬 편집자가 전문 자료를 피하는 이유","오래된 자료가 최신 자료보다 언제나 찾기 쉬운 이유"]]],
  "advanced-3/1": [24,[["self-esteem의 문맥상 뜻은?","자존감","평가 면에서 일관된","자기 묘사"],["다음 문장의 뜻으로 가장 적절한 것은? When Campbell and Fehr examined how subjects rated themselves on sets of adjectives that were either uniformly positive or uniformly negative, subjects with low self-esteem not only gave ratings that were (on average) less positive or more negative, but their ratings within each set exhibited more individual scatter or greater variance.","Campbell과 Fehr가 조사했을 때 / 참가자들이 자신을 어떻게 평가하는지를 / 모두 긍정적이거나 모두 부정적인 형용사 집합에서 / 낮은 자존감 집단은 평균적으로 덜 긍정적이거나 더 부정적인 점수를 주었을 뿐 아니라 / 각 집 합 내에서 평가의 산포나 분산도 더 크게 나타냈다.","낮은 자존감을 가진 사람들이 / 평가 면에서 덜 일관적이라는 증거가 있다 / 자신을 묘사할 때.","높은 자존감 집단은 강하고 일관되게 인정했다 / 긍정 형용사를 / 그리고 부정 형용사를 배척했다."],["자존감과 자기 평가의 관계로 가장 적절한 것은?","자존감이 낮은 사람은 자존감이 높은 사람보다 자신을 덜 긍정적으로 평가하는 경향이 있고 평가의 일관성도 낮다.","자존감이 낮은 사람은 부정적인 형용사를 강하고 일관되게 받아들여 평가가 매우 안정적이다.","자존감의 높낮이는 평가의 평균에만 영향을 줄 뿐 평가의 일관성과는 관련이 없다."]]],
  "advanced-3/2": [25,[["literate의 문맥상 뜻은?","읽고 쓸 수 있는","실제 삶에서 드러나다","희생"],["다음 문장의 뜻으로 가장 적절한 것은? Many individuals, and in fact whole societies, make considerable sacrifices to become literate just as others take it for granted.","많은 개인과 실제로 사회 전체가 / 읽고 쓸 수 있게 되려고 상당한 희생을 치른다 / 다른 이들이 그것을 당연하게 여기는 바로 그때.","읽고 쓰는 사회에서 문해력을 갖는 힘과 가치는 / 매일 실제로 드러난다 / 전 세계에서.","문해 활동을 하지 않는 사회는 / 흔히 비참하고 / 정신과 신체가 충분히 성장하지 못하며 / 인권과 존엄성을 억압 하고 / 잔혹하고 가혹하다."],["이 글의 핵심 주장으로 가장 적절한 것은?","문해력은 사회의 삶의 질과 밀접히 연결되며 개인에게 힘과 자유를 준다.","문해력은 누구나 당연히 갖게 되는 능력이므로 사회적 가치는 크지 않다.","문해력보다 구두 전통이 사회의 삶의 질을 높이는 데 더 중요하다."]]],
  "advanced-3/3": [26,[["culturally shared의 문맥상 뜻은?","문화 안에서 공유되는","깊은, 큰","~에 중심을 두다"],["다음 문장의 뜻으로 가장 적절한 것은? In Western cultures, individuals are encouraged to discover their internal attributes such as desires and personal goals, and therefore they may be expected to focus their attention on events that are relevant to such desires and goals.","서구 문화에서는 개인이 발견하도록 장려된다 / 욕구와 개인적 목표 같은 내적 특성을 / 따라서 그런 욕구나 목표와 관련된 사건에 / 주의를 집중할 것으로 예상할 수 있다.","문화적으로 공유되는 자아관은 / 큰 영향을 미치는 것으로 제시되어 왔다 / 기본적인 주의 과정에.","그 결과 / 그들의 주의는 집중될 수 있다."],["실험이 뒷받침하는 글의 주제로 가장 적절한 것은?","문화적으로 공유되는 자아관은 사람들이 초점 대상에 집중하는지, 주변 맥락과 관계까지 살피는지에 영향을 준다.","사람들이 장면을 볼 때 주목하는 대상은 문화와 관계없이 누구에게나 똑같다.","주변 맥락에 주목하는 경향은 문화가 아니라 개인의 시력 차이에서 비롯된다."]]],
  "advanced-3/4": [27,[["demand의 문맥상 뜻은?","수요","기능을 멈추다","잠재적인"],["다음 문장의 뜻으로 가장 적절한 것은? Wanting to buy (drugs, plastic surgery, artificial hip, etc.) but not doing so leaves that potential patient invisible, part of latent demand that does not effectively participate in the market.","구매하고 싶어도 실제로 구매하지 않는 것은 / 그 잠재 환자를 보이지 않게 둔다 / 시장에 실질적으로 참여하지 않는 잠재 수요의 일부로.","환자가 구매하기로 선택할 때 / 그 환자는 수요의 일부가 된다.","그 추가 수요는 드러날 것이다 / 가격이 충분히 낮아지면."],["인공 심장 사례를 일반화한 글의 주제로 가장 적절한 것은?","가격이 충분히 하락하면 잠재 수요가 실제 구매로 이어지고 시장에 참여하는 사람의 범위가 넓어진다.","가격이 내려가도 필요한 사람의 수는 정해져 있으므로 시장 규모는 변하지 않는다.","새로운 의료 기술은 가격이 높을수록 신뢰를 얻어 더 많은 사람이 구매한다."]]],
  "advanced-3/5": [28,[["interpret evidence의 문맥상 뜻은?","증거를 해석하다","설득력 있는","서사"],["다음 문장의 뜻으로 가장 적절한 것은? Chronological order is generally part of making history plausible, especially when the causes of change are central, although in practice much historical writing must go back and forth in time in order to pick up various threads of a complex story.","시간순 배열은 보통 역사를 그럴듯하게 만드는 방법의 일부다 / 특히 변화의 원인이 핵심일 때 / 실제로 많은 역사 서술은 시간을 오가야 하지만 / 복잡한 이야기의 여러 줄기를 포착하기 위해.","역사가는 증거를 고르고 해석하는 것 이상의 일을 한다 / 그들은 또한 증거를 조직한다 / 이해하기 쉽고 바라 건대 설득력 있는 서사를 만들기 위해.","역사가는 또한 사건을 이해할 수 있게 한다 / 특정한 관점에서 제시하거나 / 서사에 특정한 어조를 부여함으로 써."],["글쓴이가 설명하는, 역사가가 역사에 의미를 부여하는 과정으로 가장 적절한 것은?","역사가는 증거를 선택·해석하고 시간 배열, 관점, 어조를 조절하여 이해할 수 있는 서사를 구성한다.","역사가는 해석을 배제하고 남아 있는 모든 증거를 시간 순서대로 빠짐없이 나열한다.","역사가는 증거보다 독자의 흥미를 우선하여 사건을 새롭게 지어낸다."]]],
  "advanced-3/6": [29,[["prestige의 문맥상 뜻은?","존경에서 비롯되는 명성","지위","힘에 의한 우위"],["다음 문장의 뜻으로 가장 적절한 것은? Most animals observe the advantages of dominance, such as being the most powerful or aggressive individual, and these are also important for humans: fearsome warriors are celebrated universally.","대부분의 동물은 우위의 이점을 경험한다 / 가장 강력하거나 공격적인 개체가 되는 것과 같은 / 이는 인간에게도 중요하다 / 두려움을 주는 전사들은 어디서나 찬양받는다.","명성은 특별한 형태의 지위다 / 인간만이 인식하는.","명성은 / 거의 그 반대다."],["명성이 인간의 학습과 선택에 미치는 영향으로 가장 적절한 것은?","사람들은 배울 만한 사람에게 명성을 부여하고, 그 명성을 바탕으로 해당 분야를 넘어 그 사람의 선택까지 모방한다.","사람들은 명성 있는 사람을 그 사람의 전문 분야에서만 따라 하고 다른 선택은 따라 하지 않는다.","명성은 실제 능력과 무관하게 주어지므로 학습할 대상을 고르는 데 쓰이지 않는다."]]],
  "advanced-3/7": [30,[["unconscious의 문맥상 뜻은?","무의식적인","신경생물학적인","인지적인"],["다음 문장의 뜻으로 가장 적절한 것은? This is undoubtedly a much more complicated dynamic and there is a great degree of highly detailed information explaining the interworking of these two.","이것은 분명 훨씬 더 복잡한 역학 관계이며 / 이 둘의 상호 작용을 설명하는 매우 상세한 정보가 많이 있다.","감정은 무의식적인 신경생물학적 반응을 가리키는 데 쓰일 수 있다 / 반면 느낌은 우리가 그 감정에 인지적으로 부여하는 의미다.","그러나 감정과 느낌의 구분에서 가장 주목할 만한 적용은 / 인간이 인지적으로 의미를 부여할 능력이 어느 정도 있다는 점이다 / 즉, 자신이 겪는 특정 감정이 무엇을 뜻할지 생각하고 결정할 수 있다는 것이다."],["인간이 감정과 관련해 할 수 있는 일로 가장 적절한 것은?","인간은 자동으로 일어나는 감정 반응을 경험하면서 그 반응이 자신에게 무엇을 뜻하는지 생각하고 의미를 부여할 수 있다.","인간은 감정 반응이 일어나는 것 자체를 의지로 막아 신경생물학적 반응을 없앨 수 있다.","인간은 감정 반응에 의미를 부여할 수 없으며 정해진 느낌을 그대로 받아들일 뿐이다."]]],
  "advanced-3/8": [31,[["unlock the potential의 문맥상 뜻은?","잠재력을 실현하다","~에 있다","관개"],["다음 문장의 뜻으로 가장 적절한 것은? Early Mesopotamians, particularly the Sumerians, were pioneers in developing sophisticated irrigation techniques.","초기 메소포타미아인들, 특히 수메르인들은 / 개척자였다 / 정교한 관개 기술을 개발하는 데서.","메소포타미아의 농업 잠재력을 실현하는 열쇠는 / 관개에 있었다.","그들은 운하, 제방, 저수지를 건설했다 / 강물의 흐름을 통제하기 위해 / 건기에 물을 밭으로 돌리고 / 홍수에서 정착지를 보호하면서."],["관개의 발전이 메소포타미아 사회에 미친 영향으로 가장 적절한 것은?","대규모 관개는 농업을 가능하게 했을 뿐 아니라 협력과 중앙 통제를 요구해 도시 국가, 정치 권력, 사회적 위계의 발전에 기여했다.","대규모 관개는 각 가정이 독립적으로 운영했기 때문에 정치 권력이 한곳에 모이는 것을 막았다.","관개는 농업 생산을 늘렸지만 사회 조직이나 정치 체계에는 별다른 영향을 주지 않았다."]]],
  "advanced-3/9": [32,[["metaphorical basis의 문맥상 뜻은?","비유적 토대","교류","~와 관련지어"],["다음 문장의 뜻으로 가장 적절한 것은? When our society is connected to other societies, we are connected to other people, and we can suddenly compare things and judge them in relation to each other.","우리 사회가 다른 사회와 연결되면 / 우리는 다른 사람들과 연결되고 / 갑자기 사물들을 비교하고 서로 관련지어 판단할 수 있다.","문화가 농업에서 비유적 토대를 찾는다면 / 문명은 교류에서 그 토대를 찾는다.","그 결과 우리는 더 좋거나 더 저렴한 대안 중에 고를 수 있다 / 새롭고 한 번도 시도하지 않은 것을 선택할 수 있다."],["글에서 설명하는 교류의 두 효과로 가장 적절한 것은?","문명을 떠받치는 교류는 선택의 폭을 넓혀 사람들을 해방시키지만 기존 문화의 관습과 정체성을 약화시킬 수 있다.","교류는 선택의 폭을 좁히지만 기존 문화의 관습과 정체성을 더욱 단단하게 지켜 준다.","교류는 경제적 이익만 가져올 뿐 사람들의 선택이나 문화적 정체성에는 영향을 주지 않는다."]]],
  "advanced-3/10": [33,[["illegitimate의 문맥상 뜻은?","정당하지 않은","주장, 요구","정당화하다"],["다음 문장의 뜻으로 가장 적절한 것은? The authority of both scientific knowledge and democratic governance is legitimated by representation.","과학 지식과 민주적 통치의 권위는 모두 / 표상이나 대표 방식을 통해 정당화된다.","과학과 민주주의는 중요한 원칙과 이상을 공유한다 / 지식과 권력에 대한 정당하지 않은 주장을 거부하는.","이러한 표상이나 대표 방식이 정당하다고 받아들여질 때에만 / 그것은 제기된 지식 주장의 권위나 / 특정 통치 형태의 권위를 뒷받침할 수 있다."],["과학과 민주주의가 개선되는 방식으로 가장 적절한 것은?","과학과 민주주의는 대안에 열려 있어 기존 표상과 대표 방식을 비판적으로 평가하고 개선할 수 있다.","과학과 민주주의는 한 번 정해진 표상과 대표 방식을 바꾸지 않고 지킬 때 발전한다.","과학과 민주주의는 전문가의 권위에 의존하므로 비판적인 평가를 받아들이지 않는다."]]],
  "advanced-3/11": [34,[["geology의 문맥상 뜻은?","지질","지속 가능한 농업","풍화 속도"],["다음 문장의 뜻으로 가장 적절한 것은? In particular, the abundant rainfall and high weathering rates on the gentle slopes of many tropical landscapes mean that after enough time, rainfall seeping into the ground leaches out almost all of the nutrients from both the soil and the weathered rocks beneath the soil.","특히 여러 열대 지역의 완만한 경사면에 내리는 풍부한 비와 빠른 풍화는 / 충분한 시간이 지나면 / 땅으로 스 며드는 빗물이 토양과 그 아래의 풍화된 암석 모두에서 거의 모든 영양분을 씻어 낸다는 뜻이다.","지질과 기후의 차이는 / 지역마다 토양이 지속적으로 농업을 뒷받침할 수 있는 정도를 다르게 한다.","일단 이런 일이 일어나면 / 울창한 식생은 사실상 자기 자신을 먹여 살린다 / 오래전에 풍화된 암석에서 물려 받은 영양분을 보유하고 재활용하면서."],["열대 토양 사례가 보여 주는 생태계의 원리로 가장 적절한 것은?","생태계의 생산력은 이전 생명체에 들어 있던 영양분을 보유하고 다시 순환시키는 데 의존한다.","생태계의 생산력은 토양에 처음부터 쌓여 있는 무기질의 양만으로 결정된다.","열대 토양은 영양분이 풍부해 다른 생명체의 순환 없이도 높은 생산력을 유지한다."]]],
  "advanced-3/12": [35,[["priority의 문맥상 뜻은?","우선순위","측정하다","혼자만 알고 있다"],["다음 문장의 뜻으로 가장 적절한 것은? And one way to measure the amount of trust on a team is by looking at how much information people keep to themselves (low trust) or share openly (high trust).","팀 내 신뢰의 정도를 측정하는 한 방법은 / 사람들이 얼마나 많은 정보를 혼자만 알고 있거나 또는 공개적으로 공 유하는지를 살펴보는 것이다.","지식은 / 힘이다.","팀의 리더는 팀을 신뢰한다는 신호를 보낸다 / 제한된 정보를 팀과 공유할 때."],["정보 공유가 팀의 신뢰를 보여 주고 강화하는 과정으로 가장 적절한 것은?","리더가 정보를 공유하면 팀원은 신뢰받는다고 느끼고 믿을 만한 행동으로 응답해 팀의 신뢰가 강화된다.","리더가 정보를 혼자만 알고 있어야 팀원이 리더의 권위를 믿게 되어 신뢰가 강화된다.","정보를 공유하면 팀원들이 서로 경쟁하게 되어 신뢰는 낮아지지만 성과는 높아진다."]]],
  "advanced-4/1": [36,[["arms supplier의 문맥상 뜻은?","무기 공급자","군사 장비","A를 사용하다"],["다음 문장의 뜻으로 가장 적절한 것은? Friends can become enemies, and supplying weapons can backfire — generating what the CIA calls blowback to describe what can happen when foreign activities such as covert shipments of arms are later used in retaliations against the supplier.","우방은 적이 될 수 있고 무기 공급은 역효과를 낼 수 있다 / CIA가 ‘역타격’이라 부르는 상황을 만들어 내면서 / 이는 비밀 무기 수송과 같은 해외 활동이 나중에 공급자를 보복하는 데 이용될 때 벌어질 일을 설명하는 말이다.","무기 공급자가 통제할 수 없다는 점은 / 그들의 군사 장비가 어떤 용도로 쓰일지를 / 우려스럽다.","미국은 이 고통스러운 교훈을 배웠다 / 쓰라린 경험을 통해."],["무기 공급이 역타격을 낳을 수 있는 이유로 가장 적절한 것은?","무기 공급자는 장비의 최종 사용자와 용도를 통제하기 어려워, 공급한 무기가 나중에 자신에게 불리하게 사용될 수 있다.","무기 공급자는 장비의 최종 사용자를 항상 통제할 수 있지만, 무기 제작 비용이 지나치게 커지기 때문이다.","무기를 받은 쪽이 기술을 익히지 못해 공급자가 직접 전쟁에 나서야 하기 때문이다."]]],
  "advanced-4/2": [37,[["wholesaler의 문맥상 뜻은?","도매상","중간 단계","생산자"],["다음 문장의 뜻으로 가장 적절한 것은? It is reasonable to ask what the point might be of having a wholesaler in the distribution channel.","물어보는 것은 타당하다 / 유통 경로에 도매상을 두는 이유가 무엇일지.","도매상은 조직이나 개인이다 / 생산자와 소매상 사이에서 중간 단계 역할을 하는.","왜 제조업체는 스포츠용품을 / 그냥 소매상에게 바로 넘기지 않을까?"],["유통 경로에 도매상이 필요한 이유로 가장 적절한 것은?","도매상은 여러 제조업체의 물품을 대량 구매·보관하고 필요할 때 운송해, 소매상이 한 곳에서 다양한 상품을 공급받게 한다.","도매상은 소비자에게 직접 판매하여 소매상이 필요 없도록 유통 단계를 줄인다.","도매상은 한 제조업체의 상품만 다루어 소매상이 여러 곳과 거래하도록 만든다."]]],
  "advanced-4/3": [38,[["logically의 문맥상 뜻은?","논리적으로","현실 검증","범주를 나누다"],["다음 문장의 뜻으로 가장 적절한 것은? Her ongoing emotional interactions support this ability to form a category of reality because they continuously put a “me” in contact (through the interactions) with a “not me or you.”","아이의 지속적인 정서적 상호 작용은 현실 범주를 형성하는 능력을 뒷받침한다 / 그 상호 작용을 통해 ‘나’를 ‘ 내가 아닌 존재, 곧 너’와 계속 접촉하게 하기 때문이다.","생각을 논리적으로 연결하는 것은 현실 검증의 토대다 / 생후 약 30~40개월 아이가 내면의 경험을 외부 경험과 연결하고 / 어느 쪽이 상상이고 어느 쪽이 현실인지 분류하기 때문이다.","‘내가 아닌’ 누군가와의 지속적 접촉은 / 자신 밖의 현실과 계속 맞닿게 해 준다."],["현실 검증이 기대는 능력과 그것이 토대가 되는 사고로 가장 적절한 것은?","타인과 구별되는 정서적 자아 감각에 기대며, 논리적 사고의 토대가 된다.","타인과 하나가 되는 정서적 융합에 기대며, 상상적 사고의 토대가 된다.","타고난 언어 능력에 기대며, 정서적 공감의 토대가 된다."]]],
  "advanced-4/4": [39,[["procedure의 문맥상 뜻은?","절차","모방","사회적 영향"],["다음 문장의 뜻으로 가장 적절한 것은? Such findings should not be surprising because social learning, whether by imitation or some other process, often provides greater benefits than genetically predisposed behavior or trial-and-error learning.","이런 결과는 놀랍지 않다 / 모방으로 하든 다른 과정으로 하든 사회 학습은 흔히 더 큰 이점을 주기 때문이다 / 유전적으로 소인이 있는 행동이나 시행착오 학습보다.","모방을 다른 사회적 영향과 사회 학습 형태로부터 구별하는 절차가 최근 개발되었다 / 초기 연구 결과는 침팬 지에서 메추라기까지 여러 종이 모방할 수 있음을 보여 준다.","그러나 관련 과정은 잘 이해되지 않았다 / 동물이 자기 행동을 시범 개체의 행동에 맞출 수 있게 하는 과정은."],["다른 개체로부터 배우는 능력이 주는 이점으로 가장 적절한 것은?","생존과 번식에 필요한 행동을 더 효율적으로 습득하게 하고, 시행착오 부담을 줄여 새로운 행동을 시도할 여지를 준다.","모든 행동을 스스로 시행착오를 거쳐 익히게 하여 개체마다 완전히 다른 행동을 만든다.","새로운 행동을 시도할 필요를 없애 기존 행동만 반복하도록 하여 위험을 피하게 한다."]]],
  "advanced-4/5": [40,[["delight의 문맥상 뜻은?","큰 기쁨, 감탄","영구적으로","강도"],["다음 문장의 뜻으로 가장 적절한 것은? If, for example, fitness centre customers remember being delighted the last time they used a service, their expectations may be raised well above normal.","예를 들어 피트니스 센터 고객이 지난번 서비스를 이용할 때 크게 기뻤던 일을 기억한다면 / 기대치가 평소보다 훨씬 높아질 수 있다.","스포츠 산업에서 고객이 느낀 큰 기쁨은 영구히 지속되지 않는다 / 고객은 흥분이나 들뜬 기쁨 같은 감정의 신체적 강도를 끝없이 느끼지는 않는다 / 다만 그 경험을 기억할 가능성은 크다.","이를 ‘기대에 흡수된 기쁨’이라고 부를 수 있다 / 고객이 자신을 기쁘게 했던 요소를 정상이라고 기대하는 것에 포함했기 때문이다."],["스포츠 업체가 고객을 기쁘게 하는 요소의 비용을 따져야 하는 이유로 가장 적절한 것은?","특별한 요소가 새 기준이 되거나 경쟁사에 모방돼 차별성이 약해질 수 있으므로, 업체는 그 효과가 비용을 정당화하는지 판단해야 한다.","고객을 기쁘게 하는 요소는 한번 제공하면 영원히 차별성을 유지하므로 비용은 크게 문제 되지 않는다.","고객은 특별한 서비스를 싫어하므로 비용을 들일수록 만족도가 떨어지기 때문이다."]]],
  "advanced-4/6": [41,[["definition의 문맥상 뜻은?","정의","범위가 넓은","범위가 좁은"],["다음 문장의 뜻으로 가장 적절한 것은? A counterexample is a particular instance that proves a definition wrong.","반례는 구체적인 사례다 / 정의가 틀렸음을 입증하는.","정의가 너무 넓은지 또는 너무 좁은지 알 수 있다 / 반례를 찾아봄으로써.","정의가 너무 좁다면 / 반례는 개념에 속하지만 정의에서 제외되는 것이다."],["반례를 사용해 정의를 평가하는 방법으로 가장 적절한 것은?","실제 개념에 속하는 대상과 정의가 포함하는 대상을 비교해, 빠진 사례나 잘못 들어간 사례로 범위 오류를 찾는다.","정의에 쓰인 단어의 수를 세어 짧은 정의일수록 더 정확하다고 판단한다.","정의에 맞는 사례를 많이 모을수록 그 정의가 완전하다는 것이 증명된다고 본다."]]],
  "advanced-4/7": [42,[["depict의 문맥상 뜻은?","묘사하다","유전적으로 고정된","정형화된"],["다음 문장의 뜻으로 가장 적절한 것은? For instance, some species of wasps hide their nests in several places that they keep hidden and visit regularly to provide them with food.","예를 들어 일부 말벌 종은 여러 곳에 둥지를 숨겨 두고 / 그 장소들을 감춰 두며 정기적으로 방문한다 / 둥지에 먹이를 공급하기 위해.","곤충은 흔히 유전적으로 고정된 정형화된 행동을 보이는 것으로 묘사되지만 / 최근 연구는 곤충이 꽤 정교한 행동을 할 수 있음을 보여 주었다 / 높은 학습 능력과 유연성, 주의력과 길 찾기 능력, 좋은 공간 기억을 드러내면서.","말벌은 각 둥지에 제공한 먹이의 질과 먹이를 나른 때를 기억하는 듯하다 / 적절한 시점에 다시 방문하기 위해."],["곤충의 기억 연구와 인간 기억의 차이로 가장 적절한 것은?","말벌도 사건의 내용·장소·시간에 관한 기억을 보이지만, 인간의 일화 기억은 그 내용을 말로 전달할 수 있는 명시적 기억이다.","말벌은 사건의 장소를 전혀 기억하지 못하므로 인간의 기억과 공통점이 없다.","말벌의 기억도 인간처럼 말로 전달할 수 있으므로 두 기억 사이에는 차이가 없다."]]],
  "advanced-4/8": [43,[["markedly의 문맥상 뜻은?","두드러지게","파급 효과","상당한"],["다음 문장의 뜻으로 가장 적절한 것은? Fewer people are likely to engage in the most popular traditional and, incidentally, most athletic sports, such as soccer, other forms of football, and basketball.","더 적은 사람이 참여할 가능성이 있다 / 가장 인기 있는 전통 스포츠이자 공교롭게도 운동 강도가 높은 스포츠에 / 축구, 다른 형태의 풋볼, 농구 같은 종목에.","사람들이 더 오래 살고 평균 연령이 크게 높아지면서 / 스포츠가 받는 영향도 상당하다.","이 종목들은 상품을 다르게 홍보할 필요가 있을 것이다 / 더 나이 든 관중이나 팬의 요구를 충족하려면."],["고령화 시대에 성공할 스포츠 조직의 특징으로 가장 적절한 것은?","젊은 이미지와 고령층이 원하는 편안함을 결합하고 관람 환경과 마케팅을 고령층에 맞추는 조직이 성공할 가능성이 크다.","고령층은 스포츠를 소비하지 않으므로 청소년만을 겨냥한 마케팅에 집중하는 조직이 성공한다.","젊은 이미지를 완전히 버리고 고령층 전용 종목만 운영하는 조직이 성공할 가능성이 크다."]]],
  "advanced-4/9": [44,[["three-fourths의 문맥상 뜻은?","4분의 3","먹다, 섭취하다","정해진 양"],["다음 문장의 뜻으로 가장 적절한 것은? Typically, we completely consume items of defined quantity and have experience with these particular quantities.","대개 우리는 양이 정해진 식품을 남김없이 먹고 / 이런 특정 분량을 먹어 본 경험이 있다.","샌드위치나 쿠키를 / 4분의 3만 먹는 일이 얼마나 자주 있는가?","예를 들어 샌드위치를 처음 몇 번 접했을 때 / 샌드위치 하나를 먹으면 편안한 포만감과 충분한 에너지가 뒤따 랐다고 볼 수 있다."],["익숙한 1인분을 기준으로 먹는 습관의 한계로 가장 적절한 것은?","익숙한 분량은 포만감을 가늠하는 기준이지만, 실제 분량이나 열량 밀도가 달라지면 예상보다 많은 열량을 섭취할 수 있다.","익숙한 분량을 기준으로 먹으면 언제나 몸에 필요한 열량을 정확하게 섭취할 수 있다.","사람들은 분량보다 맛에만 의존해 먹기 때문에 1인분이라는 기준은 식사량에 영향을 주지 않는다."]]],
  "advanced-4/10": [45,[["performance domain의 문맥상 뜻은?","수행 영역","능숙한","실행"],["다음 문장의 뜻으로 가장 적절한 것은? In this context, decision-making can generally be viewed as the process of committing to a particular course of action (choosing one option over another) and relates to the choices that are made when a number of options are available to the performer for selection.","이 맥락에서 의사 결정은 특정 행동 방침을 선택하는 과정으로 볼 수 있다 / 한 선택을 다른 선택보다 우선하는 과정으로 / 수행자에게 여러 선택지가 있을 때 내리는 선택과 관련된다.","여러 수행 영역에서 성공적인 수행은 / 능숙한 동작 제어와 기술의 성공적 실행에만 달린 것이 아니다 / 효과적인 의사 결정도 흔히 핵심 요건이다.","모든 경우에 내려진 결정은 / 과거 경험과 수행자가 해당 상황에 대해 지닌 지식의 영향을 받는다."],["수행 상황에서 옳은 결정이나 결정 과정이 달라지는 이유로 가장 적절한 것은?","정답이 하나가 아닐 수 있고 수행자의 기술과 전문성이 서로 다르며, 의사 결정 과정은 시간 제약의 유무에 따라서도 달라진다.","모든 상황에는 하나의 정답이 있으므로 결정이 달라지는 것은 수행자의 실수 때문이다.","시간 제약은 결정 과정에 영향을 주지 않으며, 결정은 오직 규칙에 따라 정해진다."]]],
  "advanced-4/11": [46,[["emerging finding의 문맥상 뜻은?","새롭게 나온 연구 결과","주장하다","같은 집단에 속함"],["다음 문장의 뜻으로 가장 적절한 것은? Several fascinating studies have also demonstrated a persuasive and performance advantage for remote or geographically removed minorities.","몇몇 흥미로운 연구는 또한 보여 주었다 / 멀리 떨어진 소수파가 설득과 집단 성과 면에서 유리함을.","새 연구는 시사한다 / 전자적으로 관점을 주장하는 소수파가 집단의 성과를 높이는 방식으로 영향력을 발휘할 수 있음을 / 자신이 같은 집단에 속함을 밝히고 관점을 일관되게 유지한다면.","이런 경우 지리적으로 떨어진 소수 의견 옹호자가 있는 집단은 성과가 더 좋은 듯했다 / 소수파가 토론을 위해 반대 의견을 낼 수 있어 / 다수파가 대안을 생각하도록 효과적으로 이끌었기 때문이다."],["전자 소통이 집단의 의사 결정에 줄 수 있는 이점으로 가장 적절한 것은?","전자 소통은 소수 의견이 제시되고 검토될 여지를 넓혀 다수가 대안을 고려하게 하고 집단의 결정을 개선할 수 있다.","전자 소통은 다수 의견만 빠르게 모아 소수 의견을 걸러 내므로 결정이 신속해진다.","전자 소통은 대화를 줄여 구성원들이 대안을 고려하지 않게 하므로 갈등이 사라진다."]]],
  "advanced-4/12": [47,[["concept의 문맥상 뜻은?","개념","속성","식별하다"],["다음 문장의 뜻으로 가장 적절한 것은? According to essentialism, a chair has specific properties necessary to be recognized and identified as a chair.","본질주의에 따르면 / 의자는 의자로 인식되고 식별되기 위해 필요한 특정 속성이 있다.","‘의자’라는 개념을 / 생각해 보라.","이런 속성에는 좌석, 등받이, 다리를 갖추는 것이 포함될 수 있다 / 이런 요소들이 앉을 수 있게 한다."],["대상의 분류에 관한 두 관점의 차이로 가장 적절한 것은?","본질주의는 대상에 필수 속성이 있어야 한다고 보고, 비본질주의는 그런 속성 없이도 해당 기능을 수행하면 같은 범주에 넣을 수 있다고 본다.","본질주의는 기능만 같으면 같은 범주로 보고, 비본질주의는 필수 속성이 반드시 있어야 한다고 본다.","두 관점 모두 대상의 겉모습이 같아야만 같은 범주에 넣을 수 있다고 본다."]]],
  "advanced-5/1": [48,[["green consumer의 문맥상 뜻은?","친환경 소비자","대안","책임"],["다음 문장의 뜻으로 가장 적절한 것은? Green consumers believe that they are guided by their internal control and open-mindedness, so they would not leave the responsibilities of protecting the environment to governments, business communities, environmentalists or scientists.","녹색 소비자는 자기 통제와 열린 태도에 따라 행동한다고 믿는다 / 그래서 환경 보호 책임을 정부, 기업계, 환경 운동가, 과학자에게 맡기지 않으려 한다.","녹색 소비자는 일반 소비자와 비교할 때 / 일반 제품보다 친환경 제품의 구매를 선호한다.","녹색 소비자는 평범한 사람들이다 / 기업 운영이 전반적인 환경 보호에 중요하다고 생각하는."],["녹색 소비자가 추구하는 수단과 목표로 가장 적절한 것은?","개인의 소비가 환경에 영향을 준다고 보고 구매력으로 지속 가능성을 추구한다.","개인의 소비는 환경과 무관하다고 보고 정부 규제만으로 지속 가능성을 추구한다.","구매를 완전히 중단하여 기업의 이윤을 줄이는 것만을 목표로 한다."]]],
  "advanced-5/2": [49,[["plain wrong의 문맥상 뜻은?","명백히 틀린","공부 요령","반복"],["다음 문장의 뜻으로 가장 적절한 것은? For instance, study tips published on a website at George Mason University include this advice: “The key to learning something well is repetition; the more times you go over the material, the better chance you have of storing it permanently.”","George Mason University 웹사이트의 공부 요령에는 이런 조언이 있다 / 잘 배우는 비결은 반복이며 / 자료를 더 많이 볼수록 영구히 저장할 가능성이 커진다는 것이다.","학생들이 하도록 권고받는 일은 / 흔히 명백히 틀리다.","Dartmouth College 웹사이트의 다른 조언은 이렇다 / 기억할 의도가 있으면 아마 기억하게 될 것이다."],["글쓴이가 반복만으로 잘 배울 수 있다는 견해에 반대하는 이유로 가장 적절한 것은?","반복은 단기 기억에 도움이 될 수 있으나 반복만으로는 대개 장기 학습이 이루어지지 않기 때문이다.","반복은 단기 기억에도 전혀 도움이 되지 않고 오히려 기억을 방해하기 때문이다.","반복하면 장기 학습은 저절로 이루어지지만 시간이 너무 많이 들기 때문이다."]]],
  "advanced-5/3": [50,[["deviant의 문맥상 뜻은?","규범에서 벗어난","~을 따르다","~보다 성과가 좋다"],["다음 문장의 뜻으로 가장 적절한 것은? For example, when white children outperform minority students, teachers rarely see it as “academic bullying” or express sympathy about minorities’ “emotional well-being.”","백인 아이들이 소수 집단 학생보다 성과가 높으면 / 교사는 이를 학업상의 괴롭힘으로 보거나 소수 집단의 정서적 안녕에 공감하는 일이 드물다.","미국 교육자들은 아시아계 미국인의 양육을 규범에서 벗어난 것으로 보았다 / 백인 중산층 부모와 아이들이 남들이 따라야 할 기준을 세운다고 여겼다.","아시아계 미국인보다 백인 성과가 낮을 때 교육자는 병리적 설명을 만들지 않는다 / 소수 집단이 백인보다 성과가 낮을 때와 달리."],["백인 학생의 관행을 정상으로 보는 가정이 기여하는 결과로 가장 적절한 것은?","아시아계 미국인을 문제로 규정하고 학교의 인종 불평등을 지속시키는 데 기여한다.","모든 학생의 문화적 차이를 존중하게 하여 학교의 인종 불평등을 줄이는 데 기여한다.","아시아계 미국인 학생을 모범으로 삼아 학교 전체의 성적을 높이는 데 기여한다."]]],
  "advanced-5/4": [51,[["implication의 문맥상 뜻은?","영향","구역","지리적 범위"],["다음 문장의 뜻으로 가장 적절한 것은? To counteract what can be regarded as a planetary boundary threat, we need tailored instruments to provide various layers of knowledge in an accessible manner.","지구 시스템의 한계를 위협하는 문제에 대응하려면 / 여러 층위의 지식을 이해하기 쉽게 제공할 맞춤형 수단이 필요하다.","해양 플라스틱 오염은 여러 수준에서 발생하는 복합 문제다 / 작은 구역에 물리적·화학적·생물학적 영향을 주면서 / 광대한 범위에도 걸쳐 있기 때문이다.","실험과 관찰은 플라스틱 관련 오염의 특정 측면을 파악하는 데 필수적이다 / 그러나 복잡하게 모인 자료는 현상을 전체적으로 설명하기에는 부족하다."],["글에 따르면 필요한 대응으로 가장 적절한 것은?","자료를 종합해 생태계를 잇거나 교란하는 기제를 이해하고 그 지식에 근거해 신속하게 대응해야 한다.","생태계의 변화는 자연스러운 현상이므로 자료를 모으기보다 그대로 두고 지켜보아야 한다.","충분한 자료가 수십 년간 쌓일 때까지 어떤 대응도 미루어야 한다."]]],
  "advanced-5/5": [52,[["publisher의 문맥상 뜻은?","출판사","저작물 불법 이용","무단의"],["다음 문장의 뜻으로 가장 적절한 것은? This is hardly a recent phenomenon, as copyright law dates back to 1709 during the reign of Britain’s Queen Anne.","이는 최근의 현상과 거리가 멀다 / 저작권법은 영국 Anne 여왕 통치기인 1709년까지 거슬러 올라가기 때문이다.","출판사와 서점의 판매 능력에 영향을 주는 요인 중 하나는 불법 이용이다 / 저작권으로 보호되는 콘텐츠의 무단 복제, 유통, 사용을 뜻한다.","디지털 형식은 불법 이용을 쉽게 한다 / 개인적으로 무단 이용하든 소매가의 일부만 받고 팔든 마찬가지다."],["디지털 형식이 불법 이용과 출판사 대응에 미치는 영향으로 가장 적절한 것은?","디지털 형식은 불법 이용을 쉽게 하며 출판사는 보호책을 발전시키고 막지 못한 손실을 결손 처리한다.","디지털 형식은 복제를 불가능하게 만들어 출판사가 보호책을 마련할 필요가 없어졌다.","디지털 형식 때문에 출판사는 모든 손실을 독자에게 청구하여 손실을 완전히 막았다."]]],
  "advanced-5/6": [53,[["battle with의 문맥상 뜻은?","~와 씨름하다","중립적인","바꾸다"],["다음 문장의 뜻으로 가장 적절한 것은? Susan Sontag refers to an official use of the printed photograph that passes for unquestionable proof that a given thing happened.","Susan Sontag는 인화 사진의 공적 사용을 언급한다 / 사건이 일어났다는 의심할 수 없는 증거로 통하는 사 용이다.","사진은 현실을 바꾸지 않고 중립적으로 담는다는 / 환상과 씨름한다.","하지만 그는 사진도 회화나 그림만큼이나 / 세계에 대한 해석이라는 의견을 밝힌다."],["디지털 사진이 현실에서 한 단계 더 멀어지는 이유로 가장 적절한 것은?","디지털 파일의 비트는 소프트웨어와 표시 장치가 해석하고 표시해야 이미지가 되기 때문이다.","디지털 사진은 필름 사진보다 해상도가 낮아 실제 모습을 담지 못하기 때문이다.","디지털 사진은 촬영할 때마다 사진가가 직접 그림을 덧그리기 때문이다."]]],
  "advanced-5/7": [54,[["hypothetical의 문맥상 뜻은?","가상의","체육 부서","보도 자료"],["다음 문장의 뜻으로 가장 적절한 것은? The newspaper elects to print only a story previewing the women’s soccer game and ignores both the track and field event and the blood drive.","신문은 여자 축구를 미리 소개하는 기사만 싣기로 한다 / 육상과 헌혈 행사는 다루지 않는다.","가상의 상황에서 지역 대학 체육 부서는 언론에 보도 자료를 보낼 수 있다 / 내일 열릴 세 행사를 알리는 자료다 / 여자 축구, 육상 경기, 남자 테니스팀이 후원하는 헌혈 행사다.","그 신문만 지역 정보원으로 쓰는 독자는 / 육상이나 헌혈 행사가 열린다는 사실을 모를 수 있다."],["이 사례를 바탕으로 한 게이트키핑의 정의로 가장 적절한 것은?","편집자가 보도할 사건을 선별해 독자가 접하는 정보를 결정하는 과정이다.","독자가 직접 기사를 써서 신문에 싣는 과정이다.","모든 사건을 빠짐없이 똑같은 비중으로 보도하는 원칙이다."]]],
  "advanced-5/8": [55,[["flourish의 문맥상 뜻은?","번성하다","해내다","전문화하다"],["다음 문장의 뜻으로 가장 적절한 것은? So, for example, the work of brick-making was conducted separately from the work of shipbuilding — just as the work of laying roads was separate from the work of farming, which was separate from the work of building dwellings or making pots.","벽돌 만드는 일은 배 만드는 일과 따로 수행되었다 / 도로를 놓는 일이 농사와 다르고 농사가 집이나 항아리를 만드는 일과 다른 것처럼.","문명이 번성하기 시작하면서 / 사람들은 전문화하고 일을 나누면 더 적은 노력으로 더 많이 해낼 수 있음을 알았다.","각 분야는 별개의 활동이었고 / 각 분야 종사자가 그 활동을 맡아 일종의 제도로 발전시켰다."],["분업과 직업 조직의 관계로 가장 적절한 것은?","일이 세분화되고 전문성이 커지면서 같은 직업에 종사하는 사람들이 협회나 길드로 조직되었다.","일이 세분화될수록 사람들은 서로 경쟁하게 되어 직업 조직이 사라졌다.","직업 조직은 분업과 관계없이 국가가 정한 규칙에 따라 처음부터 만들어졌다."]]],
  "advanced-5/9": [56,[["object to의 문맥상 뜻은?","~에 반대하다","격렬하게","의식"],["다음 문장의 뜻으로 가장 적절한 것은? By energetic work, they had proved that the animal was a very good subject for psychological study, and had discovered much that was important regarding instinct and learning in animals.","그들은 활발한 연구를 통해 동물이 심리학 연구의 좋은 대상임을 증명했고 / 동물의 본능과 학습에 관한 중요한 내용을 많이 발견했다.","심리학을 의식의 과학으로 정의하고 의식에만 한정하는 데 / 동물 심리학자들만큼 격렬하게 반대한 집단은 없다.","연구 대상의 특성상 동물의 의식은 관찰할 수 없었다 / 관찰할 수 있었던 것은 행동이었다 / 즉 알려진 조건에 서의 운동 활동과 때에 따라 분비 활동이었다."],["동물 연구가 심리학의 정의에 던진 도전으로 가장 적절한 것은?","의식을 직접 관찰하지 않고도 행동으로 본능과 학습을 연구할 수 있어, 심리학을 의식에 한정하는 정의에 도전했다.","동물에게도 언어가 있다는 것을 밝혀 심리학을 언어학의 한 분야로 만들었다.","동물은 학습하지 못한다는 것을 증명해 심리학의 연구 대상을 인간으로 좁혔다."]]],
  "advanced-5/10": [57,[["urban agriculture의 문맥상 뜻은?","도시 농업","식품 접근성","소득 창출"],["다음 문장의 뜻으로 가장 적절한 것은? Botanical gardens can use emerging research in these areas to inform programmatic approaches.","식물원은 이 분야의 새 연구를 활용할 수 있다 / 프로그램의 접근법을 정하는 데.","여러 연구가 도시 농업의 잠재적 이점을 설명했지만 더 많은 연구가 필요하다 / 식품 접근성과 영양, 소득에 미치는 영향을 측정하고 / 기후 변화와 생물 다양성 감소 같은 문제를 완화할 가능성을 살피며 / 이점을 극대화할 방법을 제안하는 연구다.","또한 연구자들은 재배 방식을 탐구한다 / 도시 공간의 생산량을 극대화할 수 있는 방식을."],["도시 농업 연구와 식물원의 관계로 가장 적절한 것은?","식물원은 도시 농업 연구를 활용하고 이에 기여하며, 교육과 공유로 연구 결과를 지역사회에 연결할 수 있다.","식물원은 희귀 식물 전시에만 집중하므로 도시 농업 연구와는 관련이 없다.","도시 농업 연구는 식물원의 역할을 대신하므로 식물원은 더 이상 필요하지 않다."]]],
  "advanced-5/11": [58,[["colonial의 문맥상 뜻은?","식민지의","노동 체제","낮추다"],["다음 문장의 뜻으로 가장 적절한 것은? First, they depressed payments to workers in the colonies, enabling the production of comparatively and historically cheap products that nonetheless were highly profitable for the companies of the metropolitan colonizers.","첫째 식민지 노동자의 보수를 낮췄다 / 비교적, 그리고 역사적 기준으로도 값싼 상품을 생산할 수 있게 하면서 / 그 상품은 본국 기업에 높은 이윤을 안겼다.","식민지 노동 체제는 / 세계 불평등을 두 가지 방식으로 심화했다.","이로 인해 본국에서 이윤이 계속 늘고 / 상업, 산업, 금융에서 큰 부가 생겼다."],["글이 제시하는 불평등 심화의 두 경로로 가장 적절한 것은?","저임금 노동의 이익이 본국에 집중되었고, 해방 후에도 보상이 기존 수혜자에게 돌아가 부가 다시 이전되었다.","저임금 노동의 이익이 노동자에게 골고루 돌아갔고, 해방 후에는 보상이 피해자에게 전해졌다.","불평등은 자연재해 때문에 생겼으며, 해방 후 정부가 모든 부를 똑같이 나누었다."]]],
  "advanced-5/12": [59,[["day off의 문맥상 뜻은?","쉬는 날","알아내다","A가 마음대로 하게 두다"],["다음 문장의 뜻으로 가장 적절한 것은? Even though the alarm clock doesn’t go off on weekends, some people still merrily leap out of bed.","주말에는 알람이 울리지 않는데도 / 어떤 사람들은 기분 좋게 침대에서 벌떡 일어난다.","쉬는 날을 이용할 수 있다 / 자신이 아침형인지 저녁형인지 알아보는 데.","다른 사람들은 베개를 머리 위로 끌어당긴다 / 이번만은 한밤중에 억지로 깨지 않아도 된다고 안도하면서 / 정오에 침대에서 아침을 먹는 모습을 상상하며 다시 잠든다."],["쉬는 날이 수면 유형을 드러내는 이유로 가장 적절한 것은?","알람과 일정의 제약이 줄면 각자 선호하는 시간에 자고 일어나므로 아침형과 저녁형의 차이가 드러난다.","쉬는 날에는 모두가 같은 시간에 일어나므로 수면 유형의 차이가 사라진다.","쉬는 날에는 잠을 적게 자기 때문에 누구나 아침형이 된다."]]],
  "advanced-6/1": [60,[["atmospheric temperature의 문맥상 뜻은?","대기 온도","산성도","능력"],["다음 문장의 뜻으로 가장 적절한 것은? If allowed to continue unstopped, this could potentially change pH in the deep-sea regions and hinder the critical processes associated with carbon particulate burial.","이 추세를 멈추지 않고 지속되게 두면 / 심해의 pH가 달라지고 / 탄소 입자 매몰에 관련된 핵심 과정이 방해 받을 수 있다.","지구 대기 온도와 바닷물 산성도가 높아지는 현재 추세는 / 해양이 더 많은 이산화탄소를 흡수하는 전반적 능력을 낮춘다.","마찬가지로 해양에서 수온과 산성도의 복잡한 관계는 / 껍데기가 있는 생물의 석회화 속도를 낮추고 / 산호초의 생존을 위협한다."],["해양 산성화의 영향으로 가장 적절한 것은?","배출이 현재 수준으로 이어지면 해양 산성화가 심해져 해양 생물과 먹이 그물, 바닷물의 화학적 성질과 탄소 저장 기능에 악영향을 줄 수 있다.","배출이 현재 수준으로 이어져도 바다가 탄소를 무한히 흡수하므로 해양 생물에는 영향이 없다.","해양 산성화는 일부 산호에만 영향을 줄 뿐 먹이 그물이나 바닷물의 성질은 바꾸지 않는다."]]],
  "advanced-6/2": [61,[["sophisticated의 문맥상 뜻은?","정교한","막대한","알고리즘"],["다음 문장의 뜻으로 가장 적절한 것은? Deep learning techniques, specifically neural networks, are typically used in the construction of LLMs in order to process and learn from massive volumes of data.","딥러닝 기법, 특히 신경망이 / 보통 대규모 언어 모델을 구축하는 데 사용된다 / 방대한 자료를 처리하고 그 자료에서 학습하기 위해.","대규모 언어 모델은 강력한 인공지능 시스템이다 / 정교한 알고리즘과 막대한 자료로 인간 언어를 이해하고 해석하며 생성하는.","대규모 언어 모델은 기본적으로 방대한 자료로 훈련되어야 한다 / 보통 페타바이트 단위로 측정되는 자료로."],["모델이 학습하는 방식으로 가장 적절한 것은?","여러 출처에서 텍스트를 수집·전처리하고, 신경망이 이를 학습하는 동안 모델의 매개 변수가 조정된다.","사람이 모든 규칙을 직접 입력하므로 학습 과정에서 매개 변수는 변하지 않는다.","한 권의 사전만 그대로 저장한 뒤 필요할 때 그 내용을 검색해 보여 준다."]]],
  "advanced-6/3": [62,[["efficient의 문맥상 뜻은?","효율적인","응답하다","~와 관련되다"],["다음 문장의 뜻으로 가장 적절한 것은? Yet, this also raises a question: is this actually a good thing?","하지만 이는 질문도 제기한다 / 이것이 실제로 좋은 일인가?","이모지는 응답할 때 / 우리가 아주 빠르고 효율적으로 반응하도록 돕는다.","이런 빠른 반응은 / 스마트폰의 발전과 밀접히 관련된다."],["빠른 의사소통에 대한 글쓴이의 우려로 가장 적절한 것은?","빠른 답을 당연하게 여길수록 인간적인 여유와 느린 대화를 누릴 능력을 잃을 수 있다.","빠른 의사소통은 답장을 늦게 만들어 사람들 사이의 오해를 늘린다.","느린 대화는 비효율적이므로 모든 대화를 즉각적인 답으로 바꾸어야 한다."]]],
  "advanced-6/4": [63,[["habitat loss의 문맥상 뜻은?","서식지 상실","줄어드는","관광 명소"],["다음 문장의 뜻으로 가장 적절한 것은? Last chance tourism is travel motivated by the desire to see threatened or diminishing natural attractions, including glaciers, coral reefs and endangered species.","마지막 기회 관광은 / 빙하, 산호초, 멸종 위기 종 등 위협받거나 줄어드는 자연 명소를 보려는 욕구에서 비롯된 여 행이다.","기후 변화, 오염, 서식지 상실처럼 인간 활동으로 일부 또는 전부 일어난 자연 변화를 인식하고 / 관광객은 ‘마지막 기회’ 관광을 추구한다.","이런 명소가 있는 곳에서는 방문이 계속 증가할 수 있다 / 인식과 자원 보호를 높일 기회를 만들면서 동시에 과잉 관광 위험도 키운다."],["마지막 기회 관광을 지속 가능하게 관리할 방안으로 가장 적절한 것은?","관광지 특성에 맞는 관리 계획을 개선하고 여러 이해 당사자가 협력해 장기적이고 사실에 근거한 대응을 마련한다.","관광객 수를 최대한 늘려 얻은 수입으로 사라지기 전에 관광지를 최대한 활용한다.","모든 관광지에 똑같은 규칙을 적용하고 지역 주민의 의견은 배제한다."]]],
  "advanced-6/5": [64,[["utilize의 문맥상 뜻은?","활용하다","잔여물","농산물 가공"],["다음 문장의 뜻으로 가장 적절한 것은? The fruit processing industry produces a lot of waste dumped in landfills or rivers, threatening the ecosystem.","과일 가공 산업은 매립지나 강에 버려지는 폐기물을 많이 만든다 / 그 결과 생태계가 위협받는다.","과일 가공 부문의 쓰레기나 잔여물을 활용하는 일은 / 최근 농산물 가공 업체에 큰 과제가 되었고 / 환경에도 부정적 영향이 있다.","따라서 이를 재활용하거나 / 가축 사료의 자원을 제공하거나 / 부가 가치 상품을 추출하거나 만드는 처리 기술이 필요하다."],["과일 가공 폐기물 활용이 유망한 연구 분야인 이유로 가장 적절한 것은?","버려지는 자원을 제품으로 전환하면 환경 부담을 줄이는 동시에 산업에 새로운 가치를 더할 수 있다.","과일 가공 폐기물은 양이 매우 적어 처리 비용이 거의 들지 않기 때문이다.","폐기물을 땅에 묻으면 토양이 비옥해져 별도의 연구 없이도 이익이 생기기 때문이다."]]],
  "advanced-6/6": [65,[["procedural의 문맥상 뜻은?","절차에 관한","전문 지식","적절하게"],["다음 문장의 뜻으로 가장 적절한 것은? These skills are clearly listed in the job description and are acquired through more highly specific education and training programs.","이런 능력은 직무 기술서에 명시되며 / 전문화된 교육과 훈련으로 습득된다.","하드 스킬은 일을 수행하는 데 필요한 구체적 절차 능력과 기술적 전문 지식으로 정의된다 / 더 적절하게 말 하면 무엇을 해야 하는가에 해당한다.","하드 스킬은 / 전문 직무 관련 대학 학위를 생각할 때 떠올리는 능력이다."],["기업이 졸업생에게 두 능력을 모두 기대하는 이유로 가장 적절한 것은?","직무 수행에는 무엇을 해야 하는지에 관한 전문성과 사람을 대하며 어떻게 할지에 관한 능력이 함께 필요하다.","전문성만 있으면 직무를 수행할 수 있으므로 대인 관계 능력은 입사 후에 저절로 생긴다.","기업은 전문성보다 졸업한 학교의 명성을 더 중요하게 여기기 때문이다."]]],
  "advanced-6/7": [66,[["inevitable의 문맥상 뜻은?","피할 수 없는","애쓰다","거래"],["다음 문장의 뜻으로 가장 적절한 것은? In all periods, people have engaged in transactions that involve the exchange of goods, services, and ideas.","모든 시대에 / 사람들은 거래를 해 왔다 / 재화와 서비스, 생각의 교환을 수반하는 거래를.","무역은 / 인간이 살아가는 데 피할 수 없는 활동이다.","무역은 사회가 위험과 불확실성에 맞게 대응 방식을 조정하도록 도왔을 뿐 아니라 / 집단 간 관계에서 중심 역할도 했다 / 그 관계가 우호적이든 약탈적이든."],["이 글의 주제로 가장 적절한 것은?","인류의 오래된 교환 활동인 무역은 초기 사회에서 시작해 장거리 교역으로 발전하며 현대 상업의 토대를 형성했다.","무역은 화폐가 발명된 근대에 처음 시작되어 초기 사회와는 관련이 없다.","초기의 교환은 장거리 교역으로 발전하지 못하고 현대 상업과 단절되었다."]]],
  "advanced-6/8": [67,[["founder의 문맥상 뜻은?","창업자","고용주","성장률"],["다음 문장의 뜻으로 가장 적절한 것은? The likelihood of an employee leaving to become a founder has also been linked to the employee’s own performance.","직원이 회사를 떠나 창업자가 될 가능성은 / 그 직원 자신의 성과와도 관련이 있는 것으로 나타났다.","직원들은 회사를 떠나 창업자가 되는 경향이 있다 / 고용주의 성장률이 떨어지기 시작할 때 / 그 결과 회사에 남는 매력과 창업의 기회비용이 줄어든다.","성과가 분포의 중간에 속한 직원은 / 떠날 가능성이 가장 낮았다. / 가장 높았던 쪽은 성과가 낮은 직원들 / 즉 급여가 낮아 창업하러 떠나도 잃을 것이 가장 적은 ‘게으름뱅이들’과 / 성과가 높은 직원들 / 즉 자영업으로 높은 소득을 얻을 잠재력이 있는 ‘스타들’이었다."],["이 글의 주제로 가장 적절한 것은?","직원의 창업 이직 가능성은 회사의 성장률, 자신의 성과, 창업에 뛰어들 여력을 주는 저축에 따라 달라진다.","직원의 창업 이직은 회사의 상황과 관계없이 개인의 나이에 의해서만 결정된다.","저축이 많은 직원일수록 안정을 원해 창업을 위해 이직할 가능성이 낮다."]]],
  "advanced-6/9": [68,[["evidence의 문맥상 뜻은?","증거","체내 시계","더 느린 속도로"],["다음 문장의 뜻으로 가장 적절한 것은? One experiment found that divers immersed in 39-degree sea water estimated a 60-second interval to pass more than 10 percent faster than they did before entering the water.","한 실험에서 밝혀진 바에 따르면 / 39도 바닷물에 잠긴 잠수부들은 / 60초가 지나가는 속도를 10퍼센트 넘게 더 빠르다고 추정했다 / 물에 들어가기 전 그렇게 추정했을 때보다.","체온이 더 낮으면 / 사람의 체내 시계가 더 느린 속도로 움직일 수 있다는 / 증거가 일부 있다.","다른 연구에서는 / 열이 높은 사람들이 시계가 실제보다 더 느리게 간다고 느낀다는 점을 발견했다 / 즉 시간 간격을 실제보다 길게 추정한다."],["더운 곳과 추운 곳의 사람들이 각자의 일상 속도를 비슷하게 받아들일 수 있다고 보는 이유로 가장 적절한 것은?","각자 자신의 체내 시계를 기준으로 삼기 때문에 실제 시간 규범이 달라도 주관적으로는 일상의 속도가 비슷하거나 알맞게 느껴질 수 있다.","더운 곳과 추운 곳의 실제 시간 규범이 완전히 같기 때문에 차이를 느끼지 못한다.","사람들은 다른 지역의 속도를 기준으로 삼아 자신의 일상을 맞추기 때문이다."]]],
  "advanced-6/10": [69,[["social theorist의 문맥상 뜻은?","사회 이론가","생애 과정","시대"],["다음 문장의 뜻으로 가장 적절한 것은? The first serious attempt to look at the social importance of age groups was made by the German sociologist Karl Mannheim in an essay titled “The Problem of Generations,” which was first published in 1927.","연령 집단의 사회적 중요성을 살펴본 첫 본격적인 시도는 / 독일 사회학자 카를 만하임이 ‘세대 문제’라는 글에서 했다 / 그 글은 1927년에 처음 출간되었다.","1950년대에 이르러 / 사회 이론가들은 나이와 노화, 세대, 생애 과정에 대해 생각하고 글을 쓰기 시작했다.","그들의 연구는 / 오늘날에도 의의가 있다."],["만하임이 말하는 세대 소속으로 가장 적절한 것은?","세대 소속은 같은 시기에 태어났다는 연령 조건과 공통된 역사적 경험을 통해 형성한 의식이 결합된 것이다.","세대 소속은 같은 시기에 태어났다는 연령 조건만으로 결정되며 의식과는 관계가 없다.","세대 소속은 태어난 시기와 관계없이 개인이 원하는 세대를 골라 정하는 것이다."]]],
  "advanced-6/11": [70,[["promising의 문맥상 뜻은?","유망한","출발점","의식"],["다음 문장의 뜻으로 가장 적절한 것은? With human consciousness we at least know what it is from our own personal experience and we also have the advantage of being able to use language to ask other people what their conscious experiences are like.","인간의 의식에 대해서는 / 적어도 자신의 경험으로 그것이 무엇인지 알며 / 언어를 써서 다른 사람에게 그들의 의식 경험이 어떤지 물을 수 있다는 이점도 있다.","우리가 현재 의식을 얼마나 잘 이해하는지 알아보는 유망한 출발점은 / 의식 경험을 한다고 우리가 확실히 아는 한 종을 살피는 것이다 / 바로 인간이다.","우리 뇌에서 의식의 고유한 표지를 찾아낼 수 있다면 / 비슷한 표지를 동물의 뇌에서도 찾아볼 수 있을 것이다 / 자신이 무엇을 느끼는지 말로 알려 줄 수 없는 동물의 뇌에서."],["이 글의 주제로 가장 적절한 것은?","인간의 의식과 관련된 뇌의 특징을 알아내면, 동물의 뇌에서 유사한 특징을 찾아 동물 의식을 이해하는 데 활용할 수 있다.","동물은 의식이 없으므로 인간 의식 연구는 동물 연구와 아무 관련이 없다.","동물의 행동만 관찰하면 되므로 뇌의 특징을 연구할 필요는 없다."]]],
  "advanced-6/12": [71,[["organic chemistry의 문맥상 뜻은?","유기화학","화합물","~으로 구성되다"],["다음 문장의 뜻으로 가장 적절한 것은? The food that we eat and the clothes that we wear are comprised of organic compounds.","우리가 먹는 음식과 우리가 입는 옷은 / 유기 화합물로 이루어져 있다.","유기화학은 우리 주변 세계에서 중심적인 역할을 한다 / 우리가 유기 화합물에 둘러싸여 있기 때문이다.","냄새를 맡거나 색을 볼 수 있는 우리의 능력은 / 유기 화합물의 작용에서 비롯된다."],["이 글의 주제로 가장 적절한 것은?","유기화학은 일상의 물질과 생명 현상을 설명하며, 인체의 약물 반응을 이해하고 새 약을 개발하는 보건의료의 기초다.","유기화학은 실험실에서만 쓰이는 학문으로 일상생활이나 의료와는 관련이 적다.","새 약의 개발은 유기화학이 아니라 오직 물리학의 발전에 달려 있다."]]],
  "advanced-7/1": [72,[["give life to의 문맥상 뜻은?","~에 생명력을 불어넣다","~에서 끌어오다","의도적인"],["다음 문장의 뜻으로 가장 적절한 것은? In the absence of deliberate actions, ideas end up as dead letters and, as Steve Jobs said, result in regrets.","의도적인 행동이 없으면 / 아이디어는 실행되지 않는 글로 남고 / 스티브 잡스가 말했듯 후회로 이어진다.","상상력은 아이디어에 생명력을 불어넣는다 / 받아 온 교육이라는 원천에서 끌어오고 지금까지의 경험에 바탕을 둠으로써.","유용한 목적을 가진 행동으로 바뀌면 / 아이디어는 공상의 영역을 벗어난다."],["개방형 혁신이 아이디어를 발전시키는 방식으로 가장 적절한 것은?","열린 대화에서 다양한 사람의 생각을 결합하고 새 질문을 탐구하면 아이디어가 더 나은 결과로 이어지고 그 과정의 거래 비용도 줄일 수 있다.","아이디어를 외부에 알리지 않고 소수의 전문가만 비밀리에 다룰 때 가장 좋은 결과가 나온다.","다양한 사람의 생각을 모으면 의견이 충돌해 거래 비용이 늘고 혁신이 늦어진다."]]],
  "advanced-7/2": [73,[["hallmark의 문맥상 뜻은?","두드러진 특징","다양성, 변이성","판정 기준"],["다음 문장의 뜻으로 가장 적절한 것은? This variability both enriches the social fabric and complicates the researcher’s desire for simple, absolute descriptions.","이러한 다양성은 사회 조직을 풍부하게 하고 / 단순하고 절대적인 설명을 얻으려는 연구자의 일을 어렵게 한다.","돌고래 사회의 두드러진 특징 중 하나는 / 높은 다양성이다.","모든 암컷을 무리의 구성원으로 명확히 분류할 수 있는 것은 아니다 / 우리의 현재 기준을 적용하면."],["이 글의 주제로 가장 적절한 것은?","돌고래의 양육 방식은 다양하며, 안정적인 집단생활과 어미의 양육 경험은 더 높은 번식 성공과 관련된다.","돌고래의 양육 방식은 모두 같으며, 집단생활은 번식 성공에 방해가 된다.","어미의 양육 경험이 많을수록 새끼의 생존율은 오히려 낮아진다."]]],
  "advanced-7/3": [74,[["pattern의 문맥상 뜻은?","반복적으로 나타나는 양상","실험을 수행하다","탐구하다"],["다음 문장의 뜻으로 가장 적절한 것은? For example, Ed Tronick got nine-month-olds to watch their mothers suddenly adopt a perfectly still pose — a kind of impassive, iron face.","예를 들어 에드 트로닉은 생후 9개월 아기들이 지켜보게 했다 / 엄마들이 갑자기 완전히 움직임을 멈추고 / 마치 철로 된 듯한 무표정한 얼굴을 하는 것을.","아이들은 눈에 보이는 패턴에서 배우지만 / 심리적 실험도 한다 / 외부 세계뿐 아니라 내면세계도 탐구하기 위해.","예상할 수 있듯이 / 아기들은 이 일로 불안해했고 / 종종 울기까지 했다."],["두 실험에서 아기가 공통으로 보여 준 학습 방식으로 가장 적절한 것은?","아기는 어른이 예상과 다르게 행동하면 몸짓으로 반응을 유도하고 그 결과로 무슨 일이 일어나는지 알아낸다.","아기는 어른이 예상과 다르게 행동하면 관심을 잃고 다른 곳을 바라본다.","아기는 어른의 말을 그대로 따라 하는 방식으로만 새로운 것을 배운다."]]],
  "advanced-7/4": [75,[["scarce resource의 문맥상 뜻은?","희소 자원","경합적인","비경합적인"],["다음 문장의 뜻으로 가장 적절한 것은? Many resources, however, are non-rival, which means that use by one person does not leave less for others to use.","하지만 많은 자원은 비경합적이다 / 한 사람이 사용해도 다른 사람이 쓸 자원이 줄어들지 않는다는 뜻이다.","모든 희소 자원은 경합적이다 / 한 사람이 사용하면 다른 사람이 사용할 자원이 질이나 양에서 줄어든다는 뜻이다.","그 말이 성립하면 사용을 둘러싼 경쟁이 없고 / 총공급량이 부족하더라도 / 경제적 의미에서 희소한 자원은 아니다."],["비경합 자원에서 사회적 가치와 시장 공급이 충돌하는 이유로 가장 적절한 것은?","비경합 자원은 무료일 때 사회적 가치가 가장 크지만, 시장은 이용자를 배제하고 값을 받을 수 있어야 공급한다.","비경합 자원은 한 사람이 쓰면 남의 몫이 줄어들어 가격을 높일수록 사회적 가치가 커진다.","시장은 비경합 자원을 무료로 공급하는 것을 가장 선호하므로 충돌은 일어나지 않는다."]]],
  "advanced-7/5": [76,[["resilience의 문맥상 뜻은?","회복탄력성","침착함을 유지하다","해결해야 할 난관"],["다음 문장의 뜻으로 가장 적절한 것은? Resilience is necessary for our physical survival, for our mental and physical well-being, for our ability to realise our potential, and for the successful achievement of our life goals.","회복탄력성은 필요하다 / 신체적 생존, 정신적·신체적 안녕, 잠재력 실현, 인생 목표 달성을 위해.","회복탄력성이란 / 예상치 못한 일이 일어나도 침착함을 유지하고 / 자신에게 닥친 어떤 난관이든 처리하는 것이다.","원초적인 차원에서 우리의 최우선 목표는 신체적 생존이다 / 죽음을 피할 수 없지만 가능한 한 오래 피하는 것이다."],["회복탄력성이 중요한 이유로 가장 적절한 것은?","회복탄력성은 갑작스러운 위협에 침착하게 대응하고 현대의 복잡한 생활 과제를 해결하도록 해 생존과 안녕에 기여한다.","회복탄력성은 고대의 위협에만 필요했고 현대의 생활 과제와는 관련이 없다.","회복탄력성이 강할수록 위험을 무시하게 되어 생존 가능성이 낮아진다."]]],
  "advanced-7/6": [77,[["overwhelming의 문맥상 뜻은?","압도적인","감지","인식하다"],["다음 문장의 뜻으로 가장 적절한 것은? That is, it is a phenomenon that some people perceive on the planet, in the news, or in their own lives, while others do not.","즉 기후 변화는 어떤 사람들은 지구나 뉴스, 자신의 삶에서 알아차리지만 / 다른 사람들은 알아차리지 못하는 현상이다.","압도적인 과학적 증거에도 불구하고 / 기후 변화에는 여전히 감지하기 어렵다는 문제가 있다.","환경 철학자 티머시 모턴은 기후 변화를 초객체라고 불렀다 / 그가 만든 이 말은 규모가 거대하고 특정 장소에 국한되지 않으며 ‘끈적한’ 실재를 뜻한다 / 다른 대상이 상호 작용해 만들어 낸 현상을 통해서만 스스로를 드러낸다는 의미다 / 이 조건을 ‘ 상호객체성’이라 한다."],["과학적 증거가 많아도 기후 변화를 알아차리기 어려운 이유로 가장 적절한 것은?","기후 변화는 하나의 형태나 특정 위치로 확인하기 어렵고, 광범위한 현상에 걸쳐 간접적으로 드러나기 때문에 알아차리기 어렵다.","기후 변화는 특정 지역에서만 뚜렷하게 나타나므로 그곳에 가 보지 않으면 알 수 없다.","기후 변화에 관한 과학적 증거가 거의 없기 때문에 알아차리기 어렵다."]]],
  "advanced-7/7": [78,[["liberation의 문맥상 뜻은?","해방","낳다, 초래하다","오만"],["다음 문장의 뜻으로 가장 적절한 것은? This is because science is knowledge and knowledge is power, and with power come wisdom and liberation.","과학은 지식이고 지식은 힘이기 때문이다 / 그리고 힘과 함께 지혜와 해방이 찾아온다.","과학은 선한 주인이자 / 악한 주인으로 여겨질 수 있다.","그러나 동시에 / 과학은 오만과 폭정을 낳을 수도 있다."],["이 글의 주제로 가장 적절한 것은?","과학은 해방과 억압 모두에 쓰일 수 있으므로, 시민은 열린 정보 교환과 민주적 참여를 통해 오용을 막고 해방적인 역할을 하도록 이끌 수 있다.","과학은 언제나 해방적인 결과만 가져오므로 시민이 관여할 필요가 없다.","과학의 오용은 막을 수 없으므로 시민은 과학 발전을 멈추도록 요구해야 한다."]]],
  "advanced-7/8": [79,[["sensitivity의 문맥상 뜻은?","민감한 인식","복지","불러일으키다"],["다음 문장의 뜻으로 가장 적절한 것은? Images of animals are used by activist organizations to provoke strong affective responses as part of initiatives to fight animal cruelty.","활동 단체들은 동물 이미지를 사용한다 / 강한 감정적 반응을 불러일으키기 위해 / 동물 학대에 맞서는 활동의 일부로.","자연환경과 생태계의 복지와 안녕에 대한 민감한 인식과 관심이 커지면서 / 사람들이 다른 동물에 대해 느끼는 방식도 달라지고 있다.","야생 동물 중 코알라는 온라인에서 ‘귀여운 동물’로 자주 묘사되며 / 보전 인식을 높이고 기금을 모을 때 / 사람을 끄는 대표 종으로 전략적으로 활용된다."],["동물 이미지, 윤리·환경 인식, 소비 습관의 관계로 가장 적절한 것은?","동물 이미지는 감정적 관심을 불러일으키고, 깊어진 윤리·환경 인식은 사람들이 동물을 대하는 태도와 소비 습관을 바꾸도록 이끈다.","동물 이미지는 사람들의 감정에 아무 영향을 주지 않아 소비 습관도 변하지 않는다.","윤리·환경 인식이 깊어질수록 사람들은 동물 관련 제품을 더 많이 소비한다."]]],
  "advanced-7/9": [80,[["conspicuous consumption의 문맥상 뜻은?","과시 소비","등장","빠르게 휩쓸다"],["다음 문장의 뜻으로 가장 적절한 것은? Yet even though the fundamental elements of a consumer culture — the use of goods for both social positioning and as a symbolic means of self-expression — were both in place by the nineteenth century, it is only with the rise of industrial capitalism that a full-blown consumerism appeared.","그러나 소비문화의 기본 요소 / 즉 재화를 사회적 지위를 드러내고 자기표현의 상징적 수단으로 쓰는 일이 / 19세기 무렵 이미 자리 잡았어도 / 산업 자본주의가 등장하고 나서야 본격적인 소비주의가 나타났다.","브로델이나 무케르지 같은 저술가들은 중요한 점을 지적한다 / 과시 소비 또는 사치 소비가 자본주의의 등장과 함께 시작된 것이 아니라는 점이다.","18세기 이후에는 / 한때 상류층에 한정되던 활동을 / 대중도 이제 하게 되었다."],["이 글의 주제로 가장 적절한 것은?","기존의 과시 소비는 산업 자본주의의 등장과 함께 더 많은 상품, 새 구매 기회, 유행과 광고를 통해 대중의 본격적인 소비문화로 확대되었다.","과시 소비는 산업 자본주의와 함께 처음 생겨났으며 그 이전에는 존재하지 않았다.","산업 자본주의가 등장하자 상류층의 과시 소비는 사라지고 소비문화가 축소되었다."]]],
  "advanced-7/10": [81,[["assumption의 문맥상 뜻은?","가정","명시적인","~에 기여하다"],["다음 문장의 뜻으로 가장 적절한 것은? Each utterance in a social interaction does much more work.","사회적 상호 작용에서 각각의 발화는 / 훨씬 더 많은 역할을 한다.","더 명확히 알려 주면 수업이 더 좋아진다는 가정은 / 언어가 단순한 정보 전달 체계 / 곧 지식을 문자 그대로 포장하는 수단이라고 전제한다.","언어는 그렇지 않다."],["능숙한 교사가 직접 알려 주는 데 시간을 많이 쓰지 않는 이유로 가장 적절한 것은?","학생이 스스로 알아낼 기회를 주면 해결 능력에 대한 믿음과 독립성을 기를 수 있으므로, 능숙한 교사는 직접 지시하는 데 많은 시간을 쓰지 않는다.","능숙한 교사는 수업 준비에 시간을 쓰느라 학생을 지도할 시간이 부족하기 때문이다.","학생은 스스로 알아낼 능력이 없으므로 교사가 정답만 짧게 알려 주는 것이 효과적이기 때문이다."]]],
  "advanced-8/1": [82,[["ingroup의 문맥상 뜻은?","내가 속한 집단","충성심","조롱을 담은 유머"],["다음 문장의 뜻으로 가장 적절한 것은? Zillmann and Bryant argue that ridicule in humor is often used to disparage outgroup members and venerate ingroup members.","질만과 브라이언트는 주장한다 / 유머 속 조롱은 흔히 외집단 구성원을 깎아내리고 / 내집단 구성원을 높이는 데 쓰인다고.","내집단과 충성심의 영역에 매우 민감한 사람들은 / 조롱을 담은 유머를 특히 매력적으로 느낄 것이다 / 자기 집단이 표적이 아니라는 조건에서.","따라서 내집단과 충성심에 더 민감한 사람은 / 이런 유머가 자기 집단의 가치를 인정해 주면서 보상을 느낄 수 있다."],["같은 풍자 유머가 서로 다른 시청자에게 호응을 얻은 이유로 가장 적절한 것은?","시청자가 기존 견해와 집단 정체성에 맞게 풍자를 다르게 읽고, 자신이 외집단이라고 여기는 쪽을 조롱의 표적으로 보기 때문이다.","모든 시청자가 풍자의 의도를 똑같이 이해하고 같은 대상을 조롱의 표적으로 보기 때문이다.","시청자들이 풍자의 내용보다 출연자의 외모에만 반응하기 때문이다."]]],
  "advanced-8/2": [83,[["near의 문맥상 뜻은?","~에 가까워지다","먹이 찾는 장소","남아 필요한"],["다음 문장의 뜻으로 가장 적절한 것은? It has the opportunity to visit one last foraging site before dark to get the remaining food energy it needs to survive the night.","새에게는 어두워지기 전에 먹이 장소 한 곳을 더 방문할 기회가 있다 / 밤을 넘기는 데 필요한 나머지 먹이 에너지를 얻으려고.","작은 새 한 마리를 상상해 보라 / 길고 추운 겨울날이 끝나갈 무렵의 새다.","새에게 먹이가 네 단위 더 필요하고 / 두 곳 중에서 고를 수 있다고 가정하자."],["새의 선택에서 드러나는 먹이 탐색의 기준으로 가장 적절한 것은?","생존에 최소한의 먹이 양이 필요할 때는 평균 수확량보다 굶주림의 위험을 줄일 수 있는지를 기준으로 먹이 장소를 고를 수 있다.","새는 상황과 관계없이 언제나 평균 수확량이 가장 많은 장소만 고른다.","새는 먹이의 양보다 다른 새가 적은 장소를 기준으로 먹이 장소를 고른다."]]],
  "advanced-8/3": [84,[["representative art의 문맥상 뜻은?","재현 예술","예술 작품","닮다"],["다음 문장의 뜻으로 가장 적절한 것은? When a portrait is said to be like the sitter, what is meant is that the spectator, when he looks at the portrait, ‘feels as if’ he were in the sitter’s presence.","초상화가 모델과 닮았다고 할 때 / 그 말의 뜻은 감상자가 초상화를 보고 / 마치 모델 앞에 있는 듯 느낀다는 것이다.","재현 예술의 참된 정의는 / 작품이 원래 대상을 닮았다는 데 있지 않고 / 작품이 불러일으키는 느낌이 원래 대상이 불러일으키는 느낌과 비슷하다는 데 있다.","이것이 / 재현 예술가가 재현 예술가로서 추구하는 바다."],["재현 예술의 목표로 가장 적절한 것은?","재현 예술은 원래 대상이 주는 느낌을 작품으로 되살리는 것을 목표로 하며, 예술가는 관객의 반응을 관찰해 그 느낌을 불러낼 방법을 익힌다.","재현 예술은 대상의 겉모습을 사진처럼 똑같이 베끼는 것만을 목표로 하며, 관객의 반응은 고려하지 않는다.","재현 예술은 예술가 자신의 감정만 표현하는 것을 목표로 하며, 원래 대상과는 관계가 없다."]]],
  "advanced-8/4": [85,[["jury의 문맥상 뜻은?","배심원단","시사점","목격자"],["다음 문장의 뜻으로 가장 적절한 것은? In her expert testimony, she explains to juries that eyewitness testimony can be very unreliable, that recalling is not like playing back a videotape, and that we fill in many of the missing details without knowing it — a process called confabulation.","전문가 증언에서 그녀는 배심원단에게 설명한다 / 목격자 증언은 신뢰하기 매우 어려울 수 있고 / 기억해 내는 일은 비디오를 재생하는 것과 같지 않으며 / 우리는 자신도 모르게 빠진 세부 사항을 많이 채운다고 / 이를 작화라고 부른다.","연구 심리학자 엘리자베스 로프터스는 누구보다 더 많이 기여했다 / 목격자 증언에 대한 연구의 시사점을 배심원단이 이해하도록 돕는 데.","검사들이 다른 전문가 증인들을 부르는 것은 흔한 일이다 / 로프터스의 증언을 반박하려고."],["정확한 기억의 사례가 작화에 관한 연구 결과를 반박하기 어려운 이유로 가장 적절한 것은?","일부 사람의 정확한 기억은 일반적 경향에 예외가 있을 수 있음을 보여 줄 뿐, 기억의 빈틈을 무의식적으로 메우는 현상 자체를 부정할 증거는 아니다.","정확한 기억의 사례가 너무 많아서 작화 현상은 실제로 존재하지 않는다는 것이 증명되었기 때문이다.","작화는 의식적으로 거짓말을 하는 것이므로 정확한 기억과 비교할 수 없기 때문이다."]]],
  "advanced-8/5": [86,[["addition의 문맥상 뜻은?","덧셈","수 연산","할 수 있는 행동의 범위"],["다음 문장의 뜻으로 가장 적절한 것은? The ability to compare two numerical quantities is an even more fundamental ability, and indeed it is widespread among animals.","두 수량을 비교하는 능력은 / 훨씬 더 기초적인 능력이며 / 실제로 동물 사이에 널리 나타난다.","덧셈은 동물이 할 수 있는 / 유일한 수 연산이 아니다.","침팬지에게 쟁반 두 개를 보여 주어라 / 초콜릿 조각을 몇 개 올려 둔 쟁반이다."],["침팬지의 선택을 통해 글이 보여 주려는 수 연산 능력으로 가장 적절한 것은?","침팬지는 각 쟁반의 조각 수를 합산하고 두 합계를 비교해 먹이가 더 많은 쟁반을 고를 수 있다.","침팬지는 조각 수를 세지 못해 무작위로 쟁반을 고른다.","침팬지는 가장 큰 조각 하나가 있는 쟁반만 골라 합계를 비교하지 않는다."]]],
  "advanced-8/6": [87,[["self-regulation의 문맥상 뜻은?","자기조절","자극","A를 B에 비유하다"],["다음 문장의 뜻으로 가장 적절한 것은? In fact, Roy Baumeister and his colleagues liken self-regulation to exercising a muscle.","실제로 로이 바우마이스터와 동료들은 자기조절을 / 근육을 운동시키는 일에 비유한다.","자기조절은 / 힘든 일일 수 있다.","처음에는 운동이 쉬울 수 있다 / 그러나 반복하면 점점 더 힘들어진다."],["자기조절에 미치는 자원 소모의 영향으로 가장 적절한 것은?","자원이 소모되면 다른 과제에서 자기조절이 어려워질 수 있지만, 인지 부담이 유혹에 대한 주의를 줄일 때는 자기조절이 쉬워질 수도 있다.","자원이 소모되면 어떤 상황에서도 자기조절이 항상 쉬워진다.","자원 소모는 자기조절과 무관하며 오직 타고난 성격이 자기조절을 결정한다."]]],
  "advanced-8/7": [88,[["metaphor의 문맥상 뜻은?","비유","저장고","~을 갖추다"],["다음 문장의 뜻으로 가장 적절한 것은? A more up-to-date version of this storehouse metaphor is a large library.","이 저장고 비유의 더 현대적인 형태는 / 큰 도서관이다.","수 세기에 걸쳐 기억을 설명하는 비유는 대부분 / 기억 체계를 저장고나 방이 많은 궁전으로 그려 왔다 / 그 안에 기억을 넣어 둘 수 있다는 것이다.","이런 체계에서 새 책은 정확한 위치에 보관된다 / 일반 주제, 출판일, 저자 이름과 같은 정해진 특성에 따라."],["도서관 비유의 한계로 가장 적절한 것은?","기억은 정해진 자리에 놓인 고정된 책과 달리 넓게 분포한 신경망이 구현하는 역동적 뇌 활동으로 이해하는 편이 타당하다.","기억은 도서관의 책처럼 뇌의 한 장소에 고정되어 저장되므로 비유에는 한계가 없다.","기억은 뇌가 아니라 몸 전체에 저장되므로 도서관 비유는 전혀 쓸모가 없다."]]],
  "advanced-8/8": [89,[["ever-changing의 문맥상 뜻은?","끊임없이 변하는","감소하다","불에 적응한"],["다음 문장의 뜻으로 가장 적절한 것은? If a fire destroys a forest, for example, the carrying capacities for most forest animals will decline, whereas carrying capacities for species that benefit from fire (such as fire-adapted grasses or trees with specially adapted seeds) will increase.","예를 들어 불이 숲을 파괴하면 / 대부분의 숲 동물을 위한 수용 능력은 줄어들지만 / 불의 혜택을 받는 종의 수용 능력은 늘어난다 / 불에 적응한 풀이나 특별히 적응한 씨앗을 가진 나무 같은 종이다.","환경은 복잡하고 끊임없이 변하기 때문에 / 환경의 수용 능력도 달라질 수 있다.","우리 인간은 환경을 의도적으로 바꿀 수 있음이 입증되었다 / 인간에 대한 수용 능력을 높이기 위해서다."],["인간의 수용 능력이 커진 과정과 다른 종이 치른 대가로 가장 적절한 것은?","인간은 기술과 제도로 환경을 바꾸고 천연자원을 많이 차지해 자신의 수용 능력을 높였지만, 같은 자원에 의존하는 다른 종의 수용 능력은 줄었다.","인간은 자원 사용을 줄여 수용 능력을 높였고, 그 덕분에 다른 종의 수용 능력도 함께 커졌다.","인간의 수용 능력은 자연적으로 정해져 있어 기술이나 제도로 바뀌지 않았다."]]],
  "advanced-8/9": [90,[["groundbreaking의 문맥상 뜻은?","획기적인","도덕성","지적하다"],["다음 문장의 뜻으로 가장 적절한 것은? An act that was morally wrong yesterday will be morally wrong tomorrow, and to the same degree, assuming the circumstances have not changed.","어제 도덕적으로 잘못된 행동은 내일도 잘못될 것이다 / 그 정도도 같을 것이다 / 여건이 바뀌지 않았다는 전제에서.","도덕성과 시간에 관한 유진 카루소의 획기적인 연구는 / 도덕 규칙이 일반적으로 변함없이 유지된다고 여겨진다는 점을 / 지적하면서 시작했다.","그런데 그의 연구에서는 사람들이 똑같은 잘못을 더 강하게 비난한다는 사실이 드러났다 / 과거에 일어난 것으로 설정했을 때보다 미래에 일어날 것으로 설정했을 때다."],["미래를 생각하는 일이 도덕 판단과 평판에 미치는 영향으로 가장 적절한 것은?","사람들은 미래를 생각할 때 잘못을 더 엄격하게 판단하고 좋은 평판을 얻는 데 더 신경을 써 평판을 위한 희생도 더 감수한다.","사람들은 미래를 생각할 때 잘못에 더 너그러워지고 평판에는 관심을 덜 갖는다.","미래를 생각하는 일은 도덕 판단에는 영향을 주지만 평판에는 전혀 영향을 주지 않는다."]]],
  "advanced-8/10": [91,[["learning potential의 문맥상 뜻은?","새로운 내용을 학습할 잠재력","자세히 설명하다","상황"],["다음 문장의 뜻으로 가장 적절한 것은? One of the possible reasons for such a state of affairs is the tendency to view learning only through its products.","그런 상황이 생긴 한 가지 가능한 이유는 / 학습을 결과물을 통해서만 보려는 경향이다.","학습에 관한 책이 수천 권 쓰였지만 / 학습 잠재력이라는 개념은 여전히 충분히 설명되지 않았다.","학생들에게 수학이나 역사 시험을 치르게 하면 / 시험 결과가 학생들의 이전 학습 효율성을 보여 줄 것이라고 가정한다."],["일반 시험과 지능 검사의 공통 한계로 가장 적절한 것은?","일반 시험은 기존 학습의 결과를, 지능 검사는 현재의 지식과 문제 해결 능력을 보여 주지만, 두 검사로 새로운 내용을 배울 잠재력을 파악하기는 어렵다.","두 검사는 새로운 내용을 배울 잠재력을 정확히 보여 주지만 기존 학습의 결과는 알려 주지 못한다.","지능 검사는 학습 잠재력을 완벽하게 측정하므로 일반 시험만 한계를 가진다."]]],
  "advanced-9/1": [92,[["boundary의 문맥상 뜻은?","경계","목표","~할 위험을 감수하다"],["다음 문장의 뜻으로 가장 적절한 것은? A narrow definition risks excluding issues that should be included.","좁게 정의하면 / 포함해야 할 쟁점을 제외할 위험이 있다.","한 분야의 경계를 정하는 일은 / 어쩌면 어리석은 목표다.","반면 지나치게 넓게 정의하면 / 관련성이 너무 낮은 연구 문제까지 끌어들일 위험이 있다."],["이 글의 주제로 가장 적절한 것은?","학문 분야의 경계를 정하는 일에는 한계가 있으며, 이론적 정의는 초점을 분명히 하지만 관련 학자나 쟁점을 빠뜨릴 수 있다.","이론적 정의는 학문 분야의 모든 학자와 쟁점을 빠짐없이 포함하므로 한계가 없다.","학문 분야의 경계는 명확하므로 정의를 내리는 데 어려움이 없다."]]],
  "advanced-9/2": [93,[["out of sight의 문맥상 뜻은?","눈에 보이지 않는","관심 밖인","광대한"],["다음 문장의 뜻으로 가장 적절한 것은? Not long ago, common (even academic) thinking was that the ocean was so vast that humans were not capable of changing it substantially.","얼마 전까지는 바다가 너무 광대해서 / 사람이 바다를 상당히 변화시킬 수 없다는 생각이 일반적이었다 / 학 계에서도 그랬다.","대부분의 사람에게 심해는 / 눈에 보이지도 관심을 끌지도 않는다.","이는 특히 인간이 밀집한 연안에서 멀리 떨어진 / 심해에 해당했다."],["이 글의 주제로 가장 적절한 것은?","인간의 개발과 오염은 멀리 떨어진 심해에까지 영향을 미치며, 피해를 입은 심해 생태계가 회복하는 데는 오랜 시간이 걸린다.","심해는 인간 활동과 멀리 떨어져 있어 개발과 오염의 영향을 전혀 받지 않는다.","심해 생태계는 회복 속도가 매우 빨라 피해를 입어도 몇 주 안에 원래대로 돌아온다."]]],
  "advanced-9/3": [94,[["acknowledge의 문맥상 뜻은?","인정하다","인식하다","상황, 환경"],["다음 문장의 뜻으로 가장 적절한 것은? Animals are eaten, worn, deprived of their freedom and natural environments, legally and illegally sold, blamed for pandemics and used as a buffer to loneliness, to name just a few.","동물은 먹히고 옷의 재료로 쓰이며 / 자유와 자연환경을 빼앗기고 합법 또는 불법으로 팔리며 / 대유행의 원 인으로 비난받거나 외로움을 덜어 주는 데 이용된다 / 이는 몇 가지 예일 뿐이다.","일부 동물이 감정을 느낄 수 있음을 인정하는 일은 / 그 감정을 인간이 이해할 수 있는 방식일 필요는 없지만 / 다양한 동물이 여러 상황에서 어떻게 인식되고 대우받는지에 직접 영향을 미친다 / 연구실에만 한정된 일이 아니다.","이런 모든 상황에서 동물에게 감정 능력이 있는지와 그 정도는 / 종 사이에서도 같은 종 안에서도 다르게 인 식되며 / 인간이 지배하는 세계에서 동물의 경험과 복지에 직접 영향을 준다."],["동물의 감정에 대한 인간의 인식이 동물 복지에 주는 영향으로 가장 적절한 것은?","인간이 사회적으로 형성한 동물 감정에 대한 관념은 동물을 대하는 방식을 바꾸고 동물의 생활과 복지에도 영향을 미친다.","동물의 감정에 대한 인간의 생각은 동물을 대하는 방식과 아무 관련이 없다.","동물 복지는 동물의 감정이 아니라 오직 경제적 가치에 따라서만 결정된다."]]],
  "advanced-9/4": [95,[["experimental method의 문맥상 뜻은?","실험 방법","통제하다","관세"],["다음 문장의 뜻으로 가장 적절한 것은? In the social sciences, less use can be made of the method of controlled experiment because the investigator cannot control the situations.","사회과학에서는 통제 실험 방법을 활용할 여지가 적다 / 연구자가 상황을 통제할 수 없기 때문이다.","실험 방법을 쓰는 데는 한계가 있다 / 과학자가 문제 해결에 중요한 상황을 통제할 수 없을 때다.","예를 들어 높은 관세가 번영을 가져온다는 명제를 입증하거나 반박하는 방법 하나는 / 상당 기간 미국에 들어오는 모든 상품에 아주 높은 관세를 적용하면서 / 기업 활동에 영향을 주는 다른 모든 요인을 일정하게 유지하는 것이다."],["사회과학에서 통제 실험이 제한되는 이유로 가장 적절한 것은?","사회과학에서는 중요한 조건을 조작하거나 다른 요인을 일정하게 유지하기 어려워, 한 원인의 효과를 다른 사회 변화에서 분리하기 어렵다.","사회과학에서는 모든 조건을 쉽게 조작할 수 있어 실험이 필요하지 않다.","관세는 경제에 아무 영향을 주지 않으므로 실험할 가치가 없다."]]],
  "advanced-9/5": [96,[["hospitality industry의 문맥상 뜻은?","숙박·접객 산업","경기 순환","~에 취약한"],["다음 문장의 뜻으로 가장 적절한 것은? For example, the global nature of the industry means that it is vulnerable to external events that cause fluctuations in tourist visits and spend.","예를 들어 이 산업은 세계적으로 운영되므로 / 관광객 방문과 지출을 흔드는 외부 사건에 취약하다.","관광·숙박업은 경기 순환과 정치적 문제에 특히 민감하며 / 불확실한 시기에 큰 타격을 받을 수 있다.","2001~2004년의 세계 경기 침체와 9·11, 이라크 전쟁, 사스 발생은 모두 / 업계 매출 하락으로 이어졌다."],["이 글의 주제로 가장 적절한 것은?","항공사들은 평소 직원 역량을 키우면서도 침체기에 감원을 시행할 수 있어 직원에게 상반된 메시지를 준다.","항공사들은 침체기에도 직원을 절대 감원하지 않아 직원에게 일관된 신뢰를 준다.","항공사들은 직원 교육에 투자하지 않으므로 침체기의 감원은 자연스러운 일이다."]]],
  "advanced-9/6": [97,[["law enforcement의 문맥상 뜻은?","법 집행","범죄 예측을 활용한 치안","과거 기록 데이터"],["다음 문장의 뜻으로 가장 적절한 것은? By identifying high-risk areas and individuals, predictive policing aims to allocate law enforcement resources more efficiently and reduce crime.","위험도가 높은 지역과 개인을 파악함으로써 / 범죄 예측 치안은 법 집행 자원을 더 효율적으로 배분하고 범죄를 줄이는 것을 목표로 한다.","법 집행에 인공지능을 적용하는 사례 중 논쟁이 가장 활발한 것의 하나는 범죄 예측 치안이다 / 알고리즘은 과거 범죄 데이터를 분석해 / 어디에서 범죄가 일어날 가능성이 큰지, 누가 관련될 수 있는지를 예측한다.","그러나 범죄 예측 치안은 편향과 차별을 고착시킨다는 비판을 받아 왔다 / 특히 소수 집단 공동체를 상대로 그렇다."],["이 글의 주제로 가장 적절한 것은?","범죄 예측 치안은 자원 배분을 개선하려 하지만 과거 기록의 편향을 되풀이할 수 있으므로, 신중한 설계와 엄격한 검증이 필요하다.","범죄 예측 치안은 과거 기록을 쓰기 때문에 편향이 전혀 없어 검증이 필요하지 않다.","범죄 예측 치안은 자원 배분과 관계없이 범죄자를 직접 체포하는 기술이다."]]],
  "advanced-9/7": [98,[["source의 문맥상 뜻은?","공급원","어획 방식","고갈시키다"],["다음 문장의 뜻으로 가장 적절한 것은? However, present fishing methods have become so efficient that we have dangerously depleted fish stocks over large parts of the ocean.","그러나 현재의 어획 방식은 매우 효율적이어서 / 바다의 넓은 지역에서 어류 자원을 위험한 수준까지 고갈시 켰다.","우리는 바다를 / 식량의 공급원으로 이용한다.","육지에서 농사를 짓는 것처럼 / 바다에서 해양 생물을 길러 내는 기술을 / 우리는 이제 막 개발하기 시작했다."],["바다를 연구해야 하는 이유로 가장 적절한 것은?","바다는 식량 공급원이자 폐기물을 받아들이는 곳이지만 남획으로 어류가 줄고 오염 흡수에도 한계가 있으므로, 바다의 작동 방식을 연구해야 한다.","바다는 식량과 폐기물을 무한히 감당할 수 있으므로 새로운 자원을 찾기 위해서만 연구한다.","바다는 인간 생활과 관련이 없으므로 순수한 호기심 때문에 연구해야 한다."]]],
  "advanced-9/8": [99,[["genetic evolution의 문맥상 뜻은?","유전적 진화","발달 과정에서 나타나는 학습 성향","선천적으로"],["다음 문장의 뜻으로 가장 적절한 것은? This means that humans are innately prepared to learn certain behaviours and predisposed to avoid others.","이것은 인간이 특정 행동을 배울 선천적 준비가 되어 있고 / 다른 행동은 피하는 성향을 타고났다는 뜻이다.","적어도 유전적 진화는 모든 인간에게 비슷하게 프로그램된 감각 기관과 뇌를 주었다 / 그 결과 ‘준비된 학습’이라는 발달상의 성향이 생겼다.","인간은 사물을 보고 들은 다음 / 그것을 따라 하기 시작하도록 선천적으로 준비되어 있다."],["밈의 전파에서 모방과 유용성의 관계로 가장 적절한 것은?","농업이 퍼진 동력은 장기적 이익에 대한 이해보다 모방이었고, 이처럼 밈은 숙주에게 뚜렷한 이익이 없어도 모방으로 퍼질 수 있다.","농업은 사람들이 장기적 이익을 정확히 계산했기 때문에 퍼졌고, 밈은 이익이 있을 때만 퍼진다.","밈은 모방과 관계없이 유전자를 통해서만 다음 세대로 전해진다."]]],
  "advanced-9/9": [100,[["censorship의 문맥상 뜻은?","검열","수단","표현"],["다음 문장의 뜻으로 가장 적절한 것은? Social, religious, political, military, and other authorities practise censorship in the name of the common good of society, seeking to protect it from heresy, treason, or ideological error.","사회·종교·정치·군사 및 기타 권력 기관은 사회의 공동선을 내세워 검열을 시행한다 / 사회를 이단이나 반역, 이념적 오류로부터 보호하려는 것이다.","검열은 사상, 발언 또는 행동의 표현을 / 막는 수단이다.","어떤 형태로든 검열은 / 그리스 역사 전반에 걸쳐 널리 존재해 왔다."],["고대 그리스에서 검열의 명분과 실제 기능으로 가장 적절한 것은?","검열은 공동선과 도시국가 보호를 명분으로 표현을 제한했으며, 참주 등의 통치 아래에서는 반대자를 억누르는 수단이 되었다.","검열은 개인의 표현의 자유를 넓히기 위한 제도였으며 반대자를 보호하는 수단이 되었다.","고대 그리스에는 검열이 없었고 모든 표현이 자유롭게 허용되었다."]]],
  "advanced-9/10": [101,[["trendy의 문맥상 뜻은?","유행하는","~와 상충하는","교양 있는"],["다음 문장의 뜻으로 가장 적절한 것은? There was a popular belief that scientific knowledge was somehow at odds with being a cultured individual, when in fact it is central to it.","과학 지식은 교양 있는 사람이 되는 것과 어떻게든 상충한다는 믿음이 널리 퍼져 있었다 / 사실 과학 지식은 교양의 핵심인데도 그랬다.","흥미롭게도 20세기 후반에는 / 과학이나 수학을 전혀 모른다고 말하는 것이 / 꽤 유행했다.","1959년 영국의 과학자이자 소설가인 C. P. 스노는 유명한 강연을 했다 / 과학과 예술, 즉 인문학이라는 ‘두 문화’ 사이의 거리와 적대감까지 언급했다."],["이 글의 주제로 가장 적절한 것은?","과학적 이해는 교양의 중요한 일부이며, 인문학과 예술이 일깨운 관심을 실제 문제 해결에 활용하도록 돕는다.","교양은 인문학과 예술만으로 이루어지며 과학적 이해는 교양과 관련이 없다.","과학적 이해는 실제 문제 해결에는 도움이 되지만 교양을 쌓는 데는 방해가 된다."]]],
  "advanced-10/1": [102,[["rater의 문맥상 뜻은?","평가자","평가 대상 기간","성과 기록 일지"],["다음 문장의 뜻으로 가장 적절한 것은? One method of dealing with this is to keep performance logs.","이 문제에 대처하는 한 가지 방법은 / 성과 일지를 쓰는 것이다.","최근성 오류 같은 문제는 인간의 기억이 실수할 수 있어 생긴다 / 평가자가 평가 기간에 일어난 일을 모두 기 억하기는 어렵다.","평가자가 좋은 성과와 낮은 성과의 사례를 기록하면 / 중요한 성과 사건의 기록이 더 많아지고 / 실제 평가는 평가 기간의 주요 사건을 더 잘 반영하게 된다."],["이 글의 주제로 가장 적절한 것은?","성과 일지는 평가 기간의 사건을 더 잘 기억하고 평가하도록 돕지만, 호감에 따른 편향까지 줄여 주지는 않는다.","성과 일지는 호감에 따른 편향을 완전히 없애 주지만 사건을 기억하는 데는 도움이 되지 않는다.","성과 일지는 평가자의 시간만 빼앗을 뿐 평가에 아무 도움이 되지 않는다."]]],
  "advanced-10/2": [103,[["compartmentalization의 문맥상 뜻은?","서로 다른 역할의 구획화","특정 역할에서의 정체성","경계"],["다음 문장의 뜻으로 가장 적절한 것은? Strong boundaries help entrepreneurs keep their identities as entrepreneurs and identities that are not related to work distinct.","강한 경계는 창업가가 / 창업가로서의 정체성과 일과 무관한 정체성을 / 서로 분리해 유지하도록 돕는다.","여러 역할 정체성을 구획하는 가장 효과적인 전략은 / 경계가 강하다.","다시 말해 한 정체성이 다른 정체성에 끼어드는 일이 / 최소한으로 줄어든다."],["구획화 전략의 효과로 가장 적절한 것은?","여러 정체성을 구획하는 창업가의 심리적 안녕은 경계가 강할 때 높아지고 약할 때 낮아진다.","여러 정체성을 구획하는 창업가의 심리적 안녕은 경계가 약할 때 높아지고 강할 때 낮아진다.","정체성 사이의 경계는 창업가의 심리적 안녕과 관계가 없다."]]],
  "advanced-10/3": [104,[["increased의 문맥상 뜻은?","늘어난","정보를 기록하다","공통점"],["다음 문장의 뜻으로 가장 적절한 것은? While younger adults’ brains may be drafting memory structures with lots of details — some of them unimportant — older adults’ memory structures are more likely to include just the essential elements.","젊은 성인의 뇌는 중요하지 않은 것을 포함해 많은 세부 사항으로 기억 구조를 짤 수 있다 / 반면 나이 든 성인의 기억 구조에는 핵심 요소만 들어가는 경우가 더 많다.","나이 든 성인은 기억의 어려움이 늘었음을 자주 알아차리지만 / 그들의 뇌가 정보를 기록하는 방식에도 장점이 있다.","핵심 정보만 기억하면 나이 든 성인은 ‘나무만 보고 숲을 놓치는’ 흔한 함정을 피하기 쉬워진다 / 그래서 상황의 전체적인 중요성을 파악할 수 있다."],["기억의 어려움이 늘어도 나이와 함께 지혜를 얻을 수 있는 이유로 가장 적절한 것은?","나이 든 뇌는 핵심을 중심으로 기억해 전체 맥락과 공통점을 보기 쉬우므로, 축적된 지식을 새로운 상황에 적용하는 지혜를 얻을 수 있다.","나이 든 뇌는 세부 사항을 젊은 뇌보다 더 정확하게 기억하기 때문에 지혜를 얻을 수 있다.","나이가 들면 새로운 상황을 피하게 되어 지식을 적용할 필요가 없기 때문이다."]]],
  "advanced-10/4": [105,[["easy-going의 문맥상 뜻은?","까다롭지 않고 느긋한","~에 대해 요구를 분명히 말하다","협상"],["다음 문장의 뜻으로 가장 적절한 것은? This means we’ll avoid negotiation, because it just doesn’t feel natural.","이는 우리가 협상을 피하리라는 뜻이다 / 협상이 자연스럽게 느껴지지 않기 때문이다.","느긋한 사람처럼 보이려는 노력으로 / 우리는 삶에서 원하거나 필요한 것을 분명히 말하기를 자주 피한다 / 개인적 관계든 직장 생활이든 그렇다.","우리 중 많은 사람은 가정한다 / 협상이 사랑하는 사람이나 고용주와 지속 중인 관계를 위태롭게 하리라고."],["협상이 관계를 지키는 데 도움이 되려면 추구해야 할 것으로 가장 적절한 것은?","양쪽이 이익을 얻을 수 있는 지점을 찾아 함께 해결책을 협상하면 미래의 관계를 유지하는 데 도움이 된다.","상대가 양보할 때까지 자신의 요구를 끝까지 고수해야 미래의 관계를 유지할 수 있다.","관계를 지키려면 협상을 피하고 상대의 요구를 모두 받아들여야 한다."]]],
  "advanced-10/5": [106,[["orient oneself의 문맥상 뜻은?","방향이나 위치를 파악하다","소매점","공간 위치의 단서"],["다음 문장의 뜻으로 가장 적절한 것은? Studies also show that consumers orient themselves to distinctive features in the store, such as the main aisles, large objects such as refrigerated counters or display units, as well as colored surfaces and advertising boards.","연구는 소비자가 매장에서 눈에 띄는 특징을 기준으로 방향을 잡는다는 점도 보여 준다 / 주요 통로, 냉장 판매대나 진열대 같은 큰 물건, 색이 있는 표면과 광고판 등이 그 예다.","소비자는 소매점에서 자기 위치를 파악한다 / 물건 사이의 공간 관계와 눈에 띄는 시각 요소의 도움을 받는다 / 올리브유가 발사 믹 식초 아래 오른쪽에 있다거나 붉은 기둥 맞은편 선반에 있다는 식이다.","이러한 물건은 보통 / 매장의 가장자리 구역에 놓인다."],["매장 길 찾기 기술이 고객의 구매 행동에 영향을 주는 과정으로 가장 적절한 것은?","비컨으로 고객의 매장 내 위치를 파악하고 특별 할인 상품으로 안내하거나 개인 할인을 제공하면, 고객이 특정 상품에 관심을 갖거나 구매하도록 유도할 수 있다.","비컨은 고객의 위치를 알 수 없으므로 매장 안에서 모든 고객에게 똑같은 광고만 보여 준다.","길 찾기 기술은 고객이 매장에 머무는 시간을 줄여 구매를 오히려 감소시킨다."]]],
  "advanced-10/6": [107,[["dollarization의 문맥상 뜻은?","달러 등 외국 통화의 자국 통화 채택","채택하다","외국 통화"],["다음 문장의 뜻으로 가장 적절한 것은? The main disadvantage of dollarization is the loss of autonomy.","달러화의 주된 단점은 / 자율성을 잃는 것이다.","달러화는 한 나라가 / 미국 달러 같은 외국 통화를 / 자국 통화로 채택하는 상황을 말한다.","미국 연방준비제도 이사회의 통제 아래 들어가면 / 한 국가는 자기 통화 정책에 대한 통제력을 잃고 / 어느 정도까지는 재정 정책에 대한 통제력도 잃게 된다."],["공통 통화의 이점을 누리기 위해 중앙은행이 충족해야 할 조건으로 가장 적절한 것은?","중앙은행이 통화를 사용하는 모든 나라에 책임을 지는 구조여야 공통 통화의 장점을 실현하고 더 널리 받아들여질 수 있다.","중앙은행은 가장 큰 한 나라에만 책임을 지는 구조여야 공통 통화가 안정된다.","공통 통화는 중앙은행 없이 각 나라가 따로 발행해야 장점을 누릴 수 있다."]]],
  "advanced-10/7": [108,[["navigation의 문맥상 뜻은?","항법, 길 찾기","주기적인 조정","겉보기 움직임"],["다음 문장의 뜻으로 가장 적절한 것은? Their calculations involved a thorough knowledge of star and constellation positions in relation to their seasonal and nocturnal cycles.","이들의 계산에는 별과 별자리의 위치에 대한 철저한 지식이 포함되었다 / 계절과 밤의 주기에 따라 달라지는 위치에 관한 지식이다.","이누이트는 항법 도구 중 하나로 별을 사용했다 / 별의 겉보기 움직임을 고려해 주기적으로 조정하면서.","그러나 별 관찰에 전적으로 의존하는 것은 전혀 실용적이지 않았다 / 별이 구름이나 안개, 바람에 날리는 눈에 자주 가려졌기 때문이다."],["이누이트가 별 관찰의 한계를 보완한 방법으로 가장 적절한 것은?","이누이트는 별을 여러 항법 도구 중 하나로 쓰고, 바람·해류·동물의 행동 등 다른 단서를 결합해 길을 찾았다.","이누이트는 별이 보이지 않을 때는 이동을 멈추고 별이 다시 보일 때까지 기다렸다.","이누이트는 별 대신 나침반과 지도만을 사용해 길을 찾았다."]]],
  "advanced-10/8": [109,[["urge의 문맥상 뜻은?","충동, 강한 욕구","떼를 이루다","포식자"],["다음 문장의 뜻으로 가장 적절한 것은? Mammals cluster when predators lurk and spread out when it’s safe.","포유류는 포식자가 숨어 있을 때 무리를 이루고 / 안전할 때는 흩어진다.","떠나고 싶은 욕구는 / 동물의 관점에서 보면 이해하기 쉽다.","글에서는 호랑이와 오랑우탄이 포식자가 없는 유일한 포유류이자 / 혼자 사는 유일한 포유류라고 말한다."],["직접적인 갈등에서 이기기 어려운 상황에 떠나는 선택의 기능으로 가장 적절한 것은?","기존 집단을 떠나면 직접 충돌을 피하면서 새 집단이나 정착지에서 더 높은 지위를 얻을 가능성이 있다.","기존 집단을 떠나면 반드시 지위를 잃고 생존 가능성도 크게 낮아진다.","떠나는 선택은 갈등을 더 키워 기존 집단과의 싸움을 피할 수 없게 만든다."]]],
  "advanced-10/9": [110,[["bring back on line의 문맥상 뜻은?","다시 활성화하다","신경세포","처음 겪은 경험"],["다음 문장의 뜻으로 가장 적절한 것은? The neurons represent the world to us as the thing is happening, and as we recall it, those same neurons re-present the thing to us.","신경세포들은 일이 일어날 때 우리에게 세계를 나타내고 / 그 일을 떠올릴 때는 바로 그 신경세포들이 / 그 일을 우리에게 다시 나타낸다.","무엇인가를 기억하는 행위는 / 처음 경험에 관여한 신경세포들을 / 다시 활성화하는 과정이다.","그 신경세포들을 처음 사건 때와 비슷한 방식으로 활성화하면 / 우리는 기억을 처음 사건의 해상도 낮은 재생으로 경험한다."],["글쓴이가 기억을 ‘다시 쓰기’라고 한 이유로 가장 적절한 것은?","기억은 원래 경험을 완전히 재생하는 것이 아니라 신경세포가 불완전하게 다시 활성화되면서 재구성되어 왜곡될 수 있기 때문이다.","기억은 원래 경험을 녹화한 영상처럼 그대로 재생되기 때문이다.","기억은 떠올릴 때마다 종이에 다시 적어 두어야 유지되기 때문이다."]]],
  "advanced-10/10": [111,[["evolutionary advantage의 문맥상 뜻은?","진화상의 이점","체면을 지키다","소모하다"],["다음 문장의 뜻으로 가장 적절한 것은? Laughing uses up energy, perhaps, and the noise created by laughter might have made our early ancestors vulnerable to predators, but these potential problems are far outweighed by the benefits.","웃음은 에너지를 소모할 수 있고 / 웃음소리가 초기 인류를 포식자에게 취약하게 만들었을 수도 있다 / 그러나 유머의 이점은 이런 잠재적 문제보다 훨씬 크다.","다윈은 유머와 관련된 어떤 진화상의 이점이 분명 있을 것이라고 말했다 / 실제로 인간이 유머를 발달시킨 직접적인 이유는 / 유머에 긍정적 특성이 많고 부정적 특성은 매우 적기 때문으로 보인다.","일부는 발달의 어느 단계에서 유머를 주고받는 즐거움이 / 사회적 털 손질에서 얻는 즐거움을 대체했다고 주장한다 / 웃음과 사회적 털 손질 모두 내인성 아편제의 분비를 일으키므로 / 그 만족감이 두 행동을 강화한다."],["잠재적인 비용에도 유머와 웃음이 발달한 이유로 가장 적절한 것은?","유머와 웃음은 에너지 소모 등의 비용보다 협력을 촉진하고 갈등을 완화하며 사회적 유대를 강화하는 이점이 크기 때문에 발달했을 수 있다.","유머와 웃음은 아무 비용이 들지 않기 때문에 특별한 이점이 없어도 발달했다.","유머와 웃음은 갈등을 키우고 유대를 약하게 하지만 개인의 건강에 좋기 때문에 발달했다."]]],
  "advanced-11/1": [112,[["review의 문맥상 뜻은?","검토하다","우려 사항","기여"],["다음 문장의 뜻으로 가장 적절한 것은? Your excellent article made a significant contribution to our journal, and I’m sorry we have not returned the favor.","훌륭한 글은 저희 학술지에 크게 기여했습니다 / 그에 보답하지 못해 죄송합니다.","크럼프 님께 / 2월 9일 자 편지를 검토했고 / 우려하시는 점을 충분히 이해합니다.","저희는 홍보 회사와 일합니다 / 이 회사는 매호 한두 편을 홍보용으로 고릅니다."],["이 편지의 목적으로 가장 적절한 것은?","보도 자료에 연구 출처를 제대로 밝히지 않아 생긴 혼란에 사과하고, 앞으로 정확히 표기하도록 조치했음을 알리려는 편지다.","보도 자료에 실린 연구 결과가 틀렸다고 지적하고, 연구진에게 결과를 수정해 달라고 요청하려는 편지다.","새로운 연구 결과를 소개하고, 다음 보도 자료에 공동 연구자로 참여해 달라고 부탁하려는 편지다."]]],
  "advanced-11/2": [113,[["snowstorm의 문맥상 뜻은?","눈보라","가만히 서 있다","슬며시 떠오르다"],["다음 문장의 뜻으로 가장 적절한 것은? Her chest felt heavy, and her fingers trembled on the leash.","가슴이 무거웠고 / 목줄을 쥔 손가락이 떨 렸다.","눈보라가 / 모든 것을 뒤덮었다.","엠마는 가만히 서 있었다 / 목줄을 손에 쥔 채."],["사건의 전개에 따른 엠마의 감정 변화로 가장 적절한 것은?","눈보라 속에서 맥스를 영영 잃을까 두려워했지만, 맥스가 무사히 돌아와 다시 안게 되자 안도했다.","눈보라 속에서 맥스와 즐겁게 놀며 신났지만, 맥스가 지쳐 잠들자 지루해했다.","맥스가 돌아오지 않아 처음에는 무관심했지만, 나중에는 맥스에게 화가 났다."]]],
  "advanced-11/3": [114,[["perception의 문맥상 뜻은?","인식, 통념","별개의","격식적인"],["다음 문장의 뜻으로 가장 적절한 것은? Because it is unfamiliar to most people, it makes them uncertain about getting words together to get started.","대부분에게 익숙하지 않기 때문에 / 글을 시작할 말을 어떻게 엮어야 할지 자신이 없게 만든다.","과학과 연구에는 별개의 언어가 있다는 인식이 있다 / 그 언어는 격식을 차리고 딱딱하며 / 우리가 평소 소통에 쓰는 일상 언어와는 다른 독특한 문체를 지닌다는 인식이다.","다행히 과학 글쓰기가 딱딱하고 격식적이며 어려운 표현 수단이라는 인식은 / 실제와 다른 믿음이다."],["정확성과 읽기 쉬운 설명을 함께 갖춘 과학 글쓰기의 원칙으로 가장 적절한 것은?","정확성을 위해 필요한 전문 용어는 사용하되, 그 용어를 풀어 설명하는 말은 최대한 단순하고 명확하게 써야 한다.","읽기 쉽게 하기 위해 전문 용어는 모두 빼고 일상적인 비유로만 설명해야 한다.","정확성이 가장 중요하므로 전문 용어를 최대한 많이 사용하고 따로 풀어 쓰지 않아야 한다."]]],
  "advanced-11/4": [115,[["life-history의 문맥상 뜻은?","일생의 과정","뿌리를 내리다","싹을 틔우다"],["다음 문장의 뜻으로 가장 적절한 것은? They sink roots, grow, sprout leaves and shed them, bring forth seeds and scatter them, and in the end die.","식물은 뿌리를 내리고 자라며 / 잎을 틔우고 떨어뜨리고 / 씨앗을 만들어 퍼뜨리다가 / 결국 죽는다.","식물에게도 / 일생의 과정이 있다.","식물처럼 동물도 먹이를 변환하고 자라며 번식하고 죽는다 / 하지만 감각 능력 때문에 식물과 구별된다 / 가장 원시적인 동물도 촉각이 있다 / 동물의 일생은 감각으로 받아들인 것에 반응하는 과정이 일부 포함된다는 점에서 식물의 일생과 다르다."],["하등 동물과 고등 동물의 반응 차이로 가장 적절한 것은?","일부 하등 동물의 감각 반응은 고정되어 있지만, 마카크 같은 고등 동물은 기존 반응 외의 가능성을 알아차리고 새로운 방식으로 대응할 수 있다.","하등 동물과 마카크 같은 고등 동물은 모두 정해진 방식으로만 반응하며 차이가 없다.","하등 동물은 새로운 방식으로 자유롭게 대응하지만, 마카크 같은 고등 동물의 반응은 고정되어 있다."]]],
  "advanced-11/5": [116,[["cultural center의 문맥상 뜻은?","문화 중심지","연구 기관","밖으로 스며들다"],["다음 문장의 뜻으로 가장 적절한 것은? Universities are cultural centers, research institutes, and halls of education.","대학은 문화 중심지이자 / 연구 기관이며 교육의 장이다.","라스베이거스와 달리 / 대학에서 일어나는 일은 대학 안에 머무르지 않는다.","대학 문화는 더 넓은 사회의 문화 속으로 / 거의 삼투 현상처럼 스며든다."],["대학 운영의 중요성으로 가장 적절한 것은?","대학은 지식과 문화를 사회에 널리 전하므로, 제대로 운영하면 귀중하지만 잘못 운영하면 해로운 세뇌의 수단이 될 수 있다.","대학의 문화는 캠퍼스 밖으로 퍼지지 않으므로 어떻게 운영해도 사회에 미치는 영향은 없다.","대학은 운영 방식과 관계없이 항상 사회에 이로운 결과만 가져온다."]]],
  "advanced-11/6": [117,[["seek의 문맥상 뜻은?","추구하다","관련성, 의미","이해"],["다음 문장의 뜻으로 가장 적절한 것은? It seeks not just an understanding of what we are and what the world is, but an understanding of why things are the way they are, what difference it makes, and how we can know what is possible for us to know (and what is not).","철학은 우리와 세계가 무엇인지 이해할 뿐 아니라 / 사물이 왜 지금과 같은지, 그것이 어떤 차이를 만드는지 / 우리가 알 수 있는 것과 알 수 없는 것을 어떻게 알아낼지 이해하려 한다.","철학은 지식만을 추구하는 데 그치지 않는다 / 그 지식의 의미와 관련성을 찾으려 한다.","철학은 다른 모든 지식 분야의 어머니다 / 예를 들어 과학이라는 발상 자체를 세웠고 / 과학이 답할 수 없는 질문을 계속 던진다 / 과학이 어떻게 작동하며 그 한계가 무엇인지 묻는다."],["철학의 역할로 가장 적절한 것은?","철학은 다른 지식 분야가 전제하거나 답하지 못하는 근본적인 문제를 물어 그 지식의 의미와 한계를 살핀다.","철학은 과학과 심리학의 실험 결과를 정리해 암기하기 쉽게 만드는 일을 한다.","철학은 다른 학문과 관계없이 오직 옛 철학자의 말을 해석하는 데 그친다."]]],
  "advanced-11/7": [118,[["date back to의 문맥상 뜻은?","~까지 거슬러 올라가다","선창과 응답","배우"],["다음 문장의 뜻으로 가장 적절한 것은? The players would call out something and expect the audience to answer.","배우가 무언가를 외치면 / 관객이 대답할 것을 기대하곤 했다.","몰입형 연극은 / 배우가 부르고 관객이 응답하는 형태로 / 중세까지 거슬러 올라간다.","몰입형 연극은 장소 특정형 연극 또는 참여형 연극으로도 알려져 있다 / 관객을 물리적·정서적으로 여러 장소에 데려가는 형식이다."],["관객이 서로 다른 공연을 경험하게 되는 과정으로 가장 적절한 것은?","장면이 여러 층에서 동시에 펼쳐지는 가운데 관객이 자유롭게 탐색하고 어떤 배우를 따라갈지 선택하므로 저마다 다른 공연을 경험한다.","모든 관객이 정해진 자리에 앉아 같은 장면을 같은 순서로 보지만 해석만 서로 다르다.","배우가 관객마다 다른 대본을 나누어 주어 관객이 직접 연기하도록 하기 때문이다."]]],
  "advanced-11/8": [119,[["graph의 문맥상 뜻은?","그래프, 도표","비중","응답자"],["다음 문장의 뜻으로 가장 적절한 것은? The highest percentage of respondents who do not follow any nutrition rules is among Baby Boomers, at 65%, while the lowest is among Gen Z, at 44%.","식생활 규칙을 따르지 않는 응답자 비중은 베이비붐 세대에서 65%로 가장 높고 / Z세대에서 44%로 가장 낮다.","위 그래프는 / 미국 응답자 중 채식주의자, 완전 채식주의자, 또는 별도의 식생활 규칙을 따르지 않는 사람의 비중을 / 세대별로 보여 준다.","네 세대 중 완전 채식주의자 비중은 Z세대에서 가장 높다 / 다만 이 비중은 같은 세대의 채식주의자 비중보다 약간 낮다."],["그래프가 보여 주는 Z세대와 베이비붐 세대의 차이로 가장 적절한 것은?","Z세대는 베이비붐 세대보다 별도의 식생활 규칙이 없는 응답자 비중이 낮고, 채식과 완전 채식 비중은 모두 높다.","Z세대는 베이비붐 세대보다 별도의 식생활 규칙이 없는 응답자 비중이 높고, 채식 비중은 낮다.","Z세대와 베이비붐 세대의 식생활 규칙 비중은 모든 항목에서 똑같다."]]],
  "advanced-11/9": [120,[["grow up의 문맥상 뜻은?","자라다","라켓","A에게 B를 접하게 하다"],["다음 문장의 뜻으로 가장 적절한 것은? Gibson was given her first tennis racket by a musician named Buddy Walker, who introduced her to the game of tennis.","깁슨은 버디 워커라는 음악가에게서 첫 테니스 라켓을 받았다 / 그는 깁슨에게 테니스를 접하게 했다.","앨시아 깁슨은 사우스캐롤라이나주의 실버에서 태어나 / 뉴욕시 할렘에서 자랐다.","깁슨이 살던 할렘에는 테니스 코트가 많지 않았다 / 그래서 핸드볼 코트에서 연습해야 했다."],["깁슨의 테니스 여정을 요약한 것으로 가장 적절한 것은?","코트가 부족한 환경에서 테니스를 시작한 깁슨은 주변의 지원과 뛰어난 실력을 바탕으로 성장해 윔블던에서 단식·복식 우승을 거두고 명예의 전당에 올랐다.","좋은 시설에서 어릴 때부터 훈련한 깁슨은 혼자 힘으로 성장했지만 윔블던에서는 한 번도 우승하지 못했다.","깁슨은 테니스를 그만두고 지도자로 활동하며 명예의 전당에 오를 선수를 길러 냈다."]]],
  "advanced-11/10": [121,[["cause의 문맥상 뜻은?","지원할 가치가 있는 목적","동행하다","자선 행사"],["다음 문장의 뜻으로 가장 적절한 것은? Join our exciting Tie-Dye Charity Event, where you can design vibrant, one-of-a-kind creations while supporting a meaningful cause. All proceeds from this event will be donated to the Children’s Hospital.","신나는 홀치기 염색 자선 행사에 참여하세 요 / 뜻깊은 목적을 지원하면서 생생한 색의 독특한 작품을 디자인할 수 있습니다. / 이 행사의 수익금은 모두 어린이병원에 기부됩니다.","좋은 일을 위한 / 홀치기 염색.","날짜와 시간 / 4월 17일 오전 9시부터 오후 5시까지."],["이 안내문의 목적으로 가장 적절한 것은?","참가자가 홀치기 염색으로 자신의 작품을 만들면서 어린이병원 기부에도 참여하도록 자선 행사를 알리는 것이 목적이다.","홀치기 염색 강사를 모집하고 강사에게 지급할 수업료를 안내하는 것이 목적이다.","어린이병원의 새 건물 개관을 알리고 입원 절차를 안내하는 것이 목적이다."]]],
  "advanced-11/11": [122,[["urban farming의 문맥상 뜻은?","도시 농업","체험 강좌","기르다"],["다음 문장의 뜻으로 가장 적절한 것은? Grow your own food — anywhere, anytime! Even with limited space, you can garden with less stress, less water, and a lot more fun.","어디서든 언제든 먹을 것을 직접 기르세요 / 공간이 제한되어 있어도 스트레스와 물 사용을 줄 이고 / 더 즐겁게 가꿀 수 있습니다.","도시 농업 체험 강좌.","날짜와 장소."],["세 가지 활동이 공통으로 가르치려는 내용으로 가장 적절한 것은?","좁은 생활 공간에서도 집에 있는 물건이나 음식물 쓰레기를 활용하는 등 실용적인 방법으로 식물을 기르는 법을 가르친다.","넓은 정원이 있어야만 가능한 대규모 채소 재배법과 전문 장비 사용법을 가르친다.","음식물 쓰레기를 줄이는 요리법과 남은 음식을 보관하는 방법을 가르친다."]]],
  "advanced-11/12": [123,[["parental investment의 문맥상 뜻은?","부모의 양육 투자","달라지다","경향"],["다음 문장의 뜻으로 가장 적절한 것은? Men from all cultures studied invest in their children by providing food and protection and through teaching.","연구된 모든 문화권의 남성은 자녀에게 투자한다 / 먹을 것과 보호를 제공하고 자녀를 가르치는 방식으로.","동물의 한 분류인 포유류 전체에서 보면 / 수컷의 양육 투자는 대체로 상당히 낮다.","그러나 인간 남성은 / 이런 경향을 거스르는 편이다."],["이 글의 주제로 가장 적절한 것은?","인간 아버지는 문화에 따라 자녀와 직접 보내는 시간이 다르지만, 일을 하며 자녀의 생존에 간접적으로 기여할 수도 있다.","인간 아버지는 문화와 관계없이 모두 자녀와 같은 시간을 보내며 직접 양육만으로 기여한다.","일터에 있는 아버지는 자녀의 생존에 아무런 기여도 하지 않는다."]]],
  "advanced-11/13": [124,[["emotional labor의 문맥상 뜻은?","감정 노동","요구","차이를 좁히다"],["다음 문장의 뜻으로 가장 적절한 것은? Emotional labor involves closing the gap between what you are feeling (e.g., disappointment that you didn’t get a promotion) and what you want to express (e.g., happiness for your colleague who did get the promotion).","감정 노동은 실제 느끼는 것과 표현하고 싶은 것 사이의 차이를 좁히는 일이다 / 승진하지 못한 실망감과 승진한 동료를 향한 기쁨 사이의 차이처럼.","감정 노동은 / 직장에서 상황이 요구하는 감정에 맞추어 / 자신의 감정을 관리하는 데 필요한 노력을 뜻한다.","감정 노동에는 두 측면이 있다 / 표면 연기와 내면 연기다."],["내면 연기의 특징으로 가장 적절한 것은?","내면 연기는 상황에 맞는 감정을 실제로 느끼도록 스스로 노력해 내적 감정을 바꾸므로 더 진실한 반응으로 이어질 수 있다.","내면 연기는 실제 감정은 그대로 둔 채 표정과 몸짓만 꾸며 내므로 진실한 반응과는 거리가 멀다.","내면 연기는 감정을 완전히 억눌러 어떤 상황에서도 같은 반응을 보이도록 하는 것이다."]]],
  "advanced-11/14": [125,[["strip A of B의 문맥상 뜻은?","A에게서 B를 빼앗다","나타내다","용서"],["다음 문장의 뜻으로 가장 적절한 것은? This might indicate that we must therefore be ‘bad’, but the reality is more complicated.","그렇다면 우리가 나쁜 사람이라는 뜻일 수도 있지만 / 현실은 더 복잡하다.","실패가 빼앗는 것 하나는 / 우리가 좋은 사람일 수 있다는 느낌이다.","역설적으로 진정으로 선한 사람들 / 친절과 인내, 용서와 타협, 사과와 온화함을 아는 사람들은 / 자신이 그리 선하지 않다고 늘 의심한다."],["실패와 양심의 가책이 선함에 기여할 수 있는 이유로 가장 적절한 것은?","실패는 자신이 완전히 선하다는 확신을 흔들어 잘못할 가능성을 자각하게 하므로, 윤리적으로 자신을 경계하는 태도의 토대가 될 수 있다.","실패는 자신이 완전히 선하다는 확신을 강하게 해 주므로 더 이상 자신을 돌아볼 필요가 없게 한다.","양심의 가책은 사람을 무기력하게 만들어 선한 행동을 할 의욕을 없앤다."]]],
  "advanced-11/15": [126,[["dilemma의 문맥상 뜻은?","딜레마","능력이 충분하지 않은","평가하다"],["다음 문장의 뜻으로 가장 적절한 것은? Attempts to solve the fundamental dilemma by training users have largely been unsuccessful.","사용자를 교육해 이 딜레마를 해결하려는 시도는 / 대체로 성공하지 못했다.","컴퓨터 보안의 근본 딜레마는 다음과 같다 / 사람들은 보안을 원하지만 / 자신의 보안을 평가하거나 개선하게 할 결정을 내릴 준비는 충분하지 않다.","따라서 사용자의 선택을 단순히 줄이는 편이 더 낫다 / 더 나은 선택을 하도록 돕는 시도에 비해 그렇다."],["글쓴이가 제안하는 보안 개선 방안으로 가장 적절한 것은?","사용자 교육만으로 결정을 개선하려 하기보다, 위험을 초래할 선택을 줄이고 안전한 기본 설계와 자동 보호를 적용해야 한다.","기술적 보호 장치는 줄이고 사용자 교육을 늘려 사용자가 모든 보안 결정을 스스로 내리게 해야 한다.","보안 사고는 막을 수 없으므로 사고가 난 뒤 빠르게 복구하는 데만 집중해야 한다."]]],
  "advanced-11/16": [127,[["distinction의 문맥상 뜻은?","차이, 구별","관점","주관적인"],["다음 문장의 뜻으로 가장 적절한 것은? Art often depicts the outer world along with the inner, and science not only investigates subjective experience but also, as science writer George Johnson has extensively documented, provides abundant indications that objectivity is a goal that can never be completely realized.","예술은 내면뿐 아니라 외부 세계도 자주 묘사한다 / 과학은 주관적 경험을 연구할 뿐 아니라 / 조지 존슨이 자세히 밝혔듯 / 완전한 객관성은 결코 달성되지 않는 목표임을 보여 주는 증거도 많이 제공한다.","예술과 과학을 크게 구별한다고 여기는 점 / 주관적 관점과 객관적 관점의 대조는 / 자세히 살피면 흐려지기 시작한다.","따라서 주관과 객관의 관점은 연속체 위에 있다 / 그 선을 따라 예술과 과학은 서로 가까워진다."],["예술과 과학의 근본적인 사고 과정에 대한 글의 관점으로 가장 적절한 것은?","예술과 과학은 겉으로 다른 분야처럼 보여도 바탕에 있는 인지 과정에는 공통점이 많다.","예술과 과학은 바탕에 있는 인지 과정이 완전히 달라 서로 배울 점이 없다.","과학은 논리만, 예술은 감정만 사용하므로 둘을 함께 공부하면 혼란이 생긴다."]]],
  "advanced-11/17": [128,[["scientific enterprise의 문맥상 뜻은?","과학적 탐구","연역하다","규칙성"],["다음 문장의 뜻으로 가장 적절한 것은? His domain was the physics of motion, which he proposed to explain in terms of three laws of motion and a law of gravity, and he showed how his laws could precisely account for the movement of the bodies in the solar system.","그의 분야는 운동 물리학이었다 / 세 운동 법칙과 중력 법칙으로 설명하고자 했으며 / 법칙이 태양계 천체의 움직임을 어떻게 정확히 설명하는지 보였다.","뉴턴은 자신의 과학적 탐구를 / 소수의 수학 법칙을 찾는 일로 정의했다 / 그 법칙들에서 자연의 관찰된 규칙성을 연역할 수 있다.","뉴턴식 설명의 예로 중력 법칙을 보자 / 두 물체 사이에는 서로 끌어당기는 힘이 있으며 / 그 세기는 거리의 제 곱에 반비례한다."],["뉴턴이 자신의 설명을 충분하다고 본 기준으로 가장 적절한 것은?","힘의 구체적인 작동 원리를 제시하지 않아도, 가정한 힘과 법칙으로 천체의 움직임을 예측할 수 있으면 충분하다고 보았다.","힘이 어떻게 작용하는지 그 원리를 완전히 밝혀야만 설명이 충분하다고 보았다.","천체의 움직임을 예측하지 못해도 다른 학자들이 동의하면 충분하다고 보았다."]]],
  "advanced-11/18": [129,[["ingest의 문맥상 뜻은?","섭취하다","면역 체계","구별하다"],["다음 문장의 뜻으로 가장 적절한 것은? A healthy immune system remains quietly vigilant, like a muscular guard, admitting the good and swiftly destroying the bad.","건강한 면역 체계는 힘센 경비원처럼 조용히 경계한다 / 좋은 것을 들이고 나쁜 것은 신속하게 파괴한다.","무언가를 먹을 때마다 장의 면역 체계는 / 친구와 적을 구별해야 한다 / 영양소와 미생물, 세균과 벌레를 받아 들이거나 내보낸다.","하지만 환경 독소, 영양이 부족한 식사, 스트레스, 약물 등 / 제멋대로 끊임없이 밀려오는 무리가 장을 공격하면 / 경비원은 압도되고 방어력은 약해진다."],["경비원 비유로 설명한 나쁜 세균의 침입 과정으로 가장 적절한 것은?","몸을 지키는 면역 체계가 여러 유해 요인에 압도되면 경계가 약해지고, 나쁜 세균은 그 틈을 이용해 들어온다.","면역 체계가 지나치게 강해지면 좋은 세균까지 공격해 나쁜 세균만 남게 된다.","나쁜 세균은 면역 체계의 상태와 관계없이 언제나 쉽게 몸 안으로 들어온다."]]],
  "advanced-11/19": [130,[["flavor의 문맥상 뜻은?","풍미","미묘한","구성 요소"],["다음 문장의 뜻으로 가장 적절한 것은? When odor information — the most important component of flavor — enters the brain, it goes directly to the ancient parts of the brain responsible for emotion and memory.","풍미의 가장 중요한 요소인 냄새 정보가 뇌에 들어오면 / 감정과 기억을 담당하는 뇌의 오래된 부위로 곧장 간다.","풍미는 미묘하지만 강력한 방식으로 / 우리의 뇌를 움직인다.","여러 단계를 더 거치고 나서야 / 대뇌 피질의 의식적이고 논리적인 부위에 도달한다."],["풍미가 개인적 기억과 집단 정체성에서 하는 역할로 가장 적절한 것은?","풍미는 과거의 경험과 감정을 강하게 불러내며, 음식에 대한 공유된 애착으로 민족 집단을 세대와 국경 너머에서 연결한다.","풍미는 개인의 기억에는 영향을 주지만 집단의 정체성과는 아무 관련이 없다.","풍미는 세대가 바뀌면 완전히 사라지므로 민족 집단을 연결하지 못한다."]]],
  "advanced-11/20": [131,[["positional good의 문맥상 뜻은?","상대적 지위에서 가치를 얻는 재화","학위, 자격","성취"],["다음 문장의 뜻으로 가장 적절한 것은? Possession of a university qualification indicates an academic achievement that makes the graduate a more valuable employee.","대학 학위를 지닌 것은 학문적 성취를 뜻한다 / 그 성취는 졸업생을 더 가치 있는 직원으로 만든다.","교육은 / 상대적인 지위를 나타내는 재화다.","하지만 대학교육이 상층 집단에게만 열려 있었을 때 / 대학 학위는 그 집단의 구성원임을 뜻하기도 했다 / 따라서 상당한 지위 가치도 있었다."],["고등교육의 확대가 사회적 차별화에 가져온 변화로 가장 적절한 것은?","대학 졸업 자체의 배타성이 줄어들면서, 지위를 구별하려는 관심이 대학이나 교육과정, 상위 학위의 선택으로 옮겨 가 체계가 계층화된다.","고등교육이 확대되면서 지위를 구별하려는 관심이 완전히 사라지고 모든 대학이 같은 평가를 받게 되었다.","고등교육이 확대될수록 대학 졸업장의 배타성이 더 커져 졸업 여부만으로 지위가 정해진다."]]],
  "advanced-11/21": [132,[["space capsule의 문맥상 뜻은?","우주선 캡슐","국경","이념적 차이"],["다음 문장의 뜻으로 가장 적절한 것은? They cannot see people falling in love, building friendships, or celebrating successes, and neither can they see unfulfilled hopes, broken promises, or shattered expectations.","사랑에 빠지고 우정을 쌓고 성공을 기념하는 사람들도 볼 수 없고 / 이루지 못한 희망, 깨진 약속과 기대도 볼 수 없다.","우주선 창문으로는 우주비행사가 / 국경이나 정치적 긴장, 이념의 차이와 사회적 구분을 볼 수 없다.","그러나 생명 없는 우주의 어둠과 / 지구를 이루는 반짝이는 초록과 파랑의 뚜렷한 대조는 볼 수 있다."],["우주에서 보는 지구의 한계가 인류에게 요구하는 태도로 가장 적절한 것은?","같은 유한한 지구를 공유하므로 서로 협력하고 평화롭게 공존하며 현재 사람들과 미래 세대의 삶을 함께 책임져야 한다.","지구의 자원이 유한하므로 각 나라가 먼저 자원을 확보하기 위해 경쟁해야 한다.","지구의 한계를 극복하기 위해 미래 세대보다 현재 세대의 필요를 우선해야 한다."]]],
  "advanced-11/22": [133,[["fandom의 문맥상 뜻은?","팬 공동체","~에 참여하다","문화 콘텐츠"],["다음 문장의 뜻으로 가장 적절한 것은? This particularly seems to be the trend for the years in which Generation MZ — a pairing of Millennials and Generation Z — engage in language learning.","이런 경향은 특히 / 밀레니얼 세대와 Z세대를 묶은 MZ세대가 언어를 배우는 시기에 나타나는 듯하다.","팬덤 언어 학습자는 특정 문화 콘텐츠의 팬으로서 언어를 배우는 개인이다 / 이들은 팬 공동체의 문화적 맥락에 깊이 들어가 있다.","잉글랜드에서는 현재 / 외국어 학습이 줄어드는 데 대한 우려가 크다."],["시험 등록 감소만으로 MZ세대의 언어 학습 관심을 판단하기 어려운 이유로 가장 적절한 것은?","MZ세대는 문화 콘텐츠와 팬 공동체, 국제적 우정을 계기로 언어를 배울 수 있어 기존 시험 등록과는 다른 동기로 학습에 참여하기 때문이다.","MZ세대는 언어 학습에 관심이 전혀 없어 시험 등록 자료를 조사할 필요조차 없기 때문이다.","시험 등록 자료는 MZ세대만 포함하고 다른 세대는 포함하지 않기 때문이다."]]],
  "advanced-11/23": [134,[["of ancient origin의 문맥상 뜻은?","기원이 오래된","~만으로 버티다","시각적 범주"],["다음 문장의 뜻으로 가장 적절한 것은? Earliest forms of man had to make do with the recognition of visual categories or patterns and to learn appropriate responses to them (e.g., the mate, the enemy, some prey).","초기 인류는 시각적 범주나 패턴을 알아보는 것에 의존해 살아야 했고 / 배우자, 적, 사냥감 같은 대상에 알맞게 반응하는 법을 배 워야 했다.","언어를 필요로 하고 사용하는 일의 기원은 / 아주 오래되었다.","이런 방식으로 복잡하게 밀려드는 감각을 처리하느라 / 초기 인류의 삶은 하루하루에 국한되었다."],["범주화가 의사소통을 가능하게 한다는 글의 주장으로 가장 적절한 것은?","언어가 복잡한 감각 정보를 공유 가능한 단위로 묶고 이름을 붙여 기억하고 다시 쓰게 하므로, 그 단위를 바탕으로 의사소통할 수 있다.","언어는 감각 정보를 하나하나 따로 기억하게 하므로 범주화 없이도 의사소통할 수 있다.","범주화는 사람마다 완전히 달라서 오히려 의사소통을 방해한다."]]],
  "advanced-11/24": [135,[["dominance의 문맥상 뜻은?","지배적 지위","~에서 유래하다","행동 의도를 드러내는 움직임"],["다음 문장의 뜻으로 가장 적절한 것은? The dominant individual assumes an upright posture, facing directly toward the subordinate, and makes a gesture that is an intention movement to strike or is a subtly derived version of such a movement.","지배적인 개체는 몸을 곧게 세워 낮은 지위 개체를 정면으로 마주하고 / 때리려는 의도의 동작이나 그 동작에서 미묘하게 파생된 몸짓을 한다.","지배적 지위를 주장하는 신호는 / 공격 의도를 드러내는 움직임에서 유래하는 경향이 있다.","따라서 인간을 포함한 원숭이와 유인원에서는 / 자세만으로 지배 지위를 읽을 수 있다."],["몸 크기나 능력을 과장하는 신호의 효과와 한계로 가장 적절한 것은?","신호는 몸을 더 커 보이게 하거나 능력을 과장해 경쟁에 유리하게 만들 수 있지만, 상대가 철저히 평가하므로 특히 능력에 대한 거짓 신호의 성공 사례는 적다.","능력을 과장하는 거짓 신호는 상대가 평가하지 않기 때문에 거의 언제나 성공한다.","몸을 크게 보이게 하는 신호는 경쟁에 아무런 도움이 되지 않으며 오히려 불리하다."]]],
  "advanced-11/25": [136,[["on one's own의 문맥상 뜻은?","독립해서","우선순위","넓은"],["다음 문장의 뜻으로 가장 적절한 것은? They moved into a new house far from their parents’ home.","두 사람은 부모님 집에서 멀리 떨어진 / 새집으로 이사했다.","(A) 대학을 졸업한 뒤 짐과 톰 형제는 / 독립해서 살기로 했다.","새집에는 작은 잔디밭과 여러 작은 식물이 있는 / 넓은 마당이 있었다."],["정원이 상징하게 된 공동체의 가치로 가장 적절한 것은?","이웃을 위한 작고 꾸준한 친절은 바쁜 삶의 변화 속에서도 서로 돕는 공동체 의식을 만들어 낸다.","정원을 잘 가꾸려면 이웃과의 교류를 줄이고 혼자 시간을 들여야 한다.","바쁜 삶 속에서는 작은 친절이 금세 잊히므로 공동체 의식으로 이어지지 않는다."]]],
  "advanced-12/1": [137,[["support의 문맥상 뜻은?","지원하다","도움을 받을 만한","졸업식"],["다음 문장의 뜻으로 가장 적절한 것은? Thank you for considering our facilities for your graduation ceremony on June 3rd.","6월 3일 졸업식을 위한 장소로 / 저희 시설을 고려해 주셔서 감사합니다.","가드너 박사님께 / 저희 회사는 여러 해 동안 리버벤드 커뮤니티 칼리지를 다양한 방식으로 지원해 기뻤고 / 귀 기관이 많은 자격 있는 학생에게 제공하는 기회를 높이 평가합니다.","과거처럼 졸업식을 열어 드리고 싶지만 / 올해는 5월 25일과 6월 1일이 속한 주간에 / 전사 영업 회의가 열립니다."],["이 편지의 목적으로 가장 적절한 것은?","일정 충돌로 올해 졸업식 장소를 제공할 수 없다고 알리면서 대학에 대한 지속적인 협력을 약속하려는 편지다.","올해 졸업식 장소 대여료가 올랐다고 알리고 추가 비용을 내 달라고 요청하려는 편지다.","대학과의 협력을 앞으로 모두 중단하겠다고 통보하려는 편지다."]]],
  "advanced-12/2": [138,[["legendary의 문맥상 뜻은?","전설적인","군인들","출발"],["다음 문장의 뜻으로 가장 적절한 것은? As his departure time neared, I happened to be by Hope’s plane and saw him and his wife approaching.","출발 시간이 다가올 때 우연히 비행기 옆에 있다가 / 호프 부부가 다가오는 것을 보았다.","크리스마스에 전설적인 코미디언 밥 호프가 / 해외 장병을 위문하는 전통을 이어 사우디아라 비아의 우리 기지를 방문했다.","그가 계단을 오를 때 서명 받을 종이를 찾았지만 / 찾은 것은 사우디 리얄 지폐뿐이었다."],["마지막에 그의 말을 ‘크리스마스 선물’이라 한 이유로 가장 적절한 것은?","유명인의 서명뿐 아니라 자신의 복무를 알아주고 따뜻하게 격려하는 진심 어린 친절을 받아 깊이 감동했기 때문이다.","유명인에게서 값비싼 선물을 받아 동료들에게 자랑할 수 있었기 때문이다.","유명인의 서명을 받지 못했지만 크리스마스 휴가를 얻게 되었기 때문이다."]]],
  "advanced-12/3": [139,[["discretion의 문맥상 뜻은?","신중함","체면을 잃다","성가신 존재"],["다음 문장의 뜻으로 가장 적절한 것은? We are unlikely to improve our relationships by becoming a nuisance, or heavy-handedly persuading others to help us when they are already struggling to cope with the pressure of their own lives.","성가신 사람이 되거나 자기 삶의 압박을 견디느라 바쁜 사람을 강압적으로 설득해서는 / 관계가 좋아질 가능성이 낮다.","도움을 청할 때는 / 언제나 매우 신중해야 한다.","따라서 상대가 체면을 잃지 않고 요청을 거절할 기회를 / 충분히 주는 것이 필수적이다."],["좋은 관계를 지키며 도움을 구하는 방법으로 가장 적절한 것은?","상대의 다른 책임과 바쁜 사정을 존중하고 부담 없이 거절할 여지를 남겨 도움을 요청해야 한다.","상대가 거절하지 못하도록 여러 번 반복해서 강하게 도움을 요청해야 한다.","상대의 사정은 묻지 않고 자신에게 필요한 일만 분명하게 지시해야 한다."]]],
  "advanced-12/4": [140,[["big-seed marketing의 문맥상 뜻은?","큰 초기 집단을 활용한 마케팅","사람 사이 전파를 이용한 마케팅","전통 매체"],["다음 문장의 뜻으로 가장 적절한 것은? Viral marketing, Watts and Peretti note, “assumes that one starts with a seed of individuals who spread a message by infecting their friends, where the expected number of new infectious people generated by each existing one is called the ‘reproduction rate,’ or R.","두 사람에 따르면 바이럴 마케팅은 처음 집단이 친구들에게 메시지를 퍼뜨리는 데서 출발한다고 가정한다 / 각 사람이 새로 전파하는 사람을 몇 명 만드는지 나타내는 기댓값을 재생산율 R이라고 한다.","2007년 하버드 비즈니스 리뷰 글에서 와츠와 페레티는 / 빅시드 마케팅이 바이럴 마케팅과 전통 매체의 힘을 결합한다고 설명했다.","R이 1보다 크면 메시지를 받은 사람은 평균적으로 한 명 넘게 더 전하고 / 그들도 같은 행동을 반복해 / 수신자가 기하급수적으로 늘어나는 확산이 일어난다."],["빅시드 마케팅이 우연한 대규모 확산에 덜 의존하는 이유로 가장 적절한 것은?","처음부터 많은 일반 사람에게 메시지를 전해 큰 초기 집단을 확보하므로, 소수에게서 우연히 확산되거나 유명인이 추천하기를 기다릴 필요가 줄어든다.","처음에는 아주 적은 사람에게만 메시지를 전하고 유명인의 추천이 퍼지기를 기다리기 때문이다.","메시지를 전혀 퍼뜨리지 않고 전통 매체 광고만 사용하기 때문이다."]]],
  "advanced-12/5": [141,[["eye contact의 문맥상 뜻은?","눈맞춤","직관","시선"],["다음 문장의 뜻으로 가장 적절한 것은? You now know, through this rapid and nonconscious simulation, more about what it feels like to have smiled like that.","이렇게 빠르고 의식하지 않는 모사를 통해 / 그런 미소를 짓는 느낌이 무엇인지 더 알게 된다.","눈맞춤은 직관의 지혜를 여는 열쇠다 / 웃는 동료와 눈이 마주치면 그 미소가 뇌 회로의 활동을 일으켜 / 그녀 에게서 드러나는 감정을 자신의 뇌와 얼굴, 몸 안에서 모사하게 하기 때문이다.","이렇게 몸으로 느끼는 감각 / 내면에서 생겨나는 정보에 접근하면 / 더 현명해진다."],["눈맞춤이 상대의 진짜 의도를 파악하는 데 도움이 되는 방식으로 가장 적절한 것은?","상대 감정을 몸으로 모사해 얻은 정보를 통해 미소의 의미를 더 정확히 읽고 진실한 관계 의도와 부정직한 의도를 구분하도록 돕는다.","눈을 마주치면 상대가 긴장해 거짓말을 할 수 없게 되므로 의도를 바로 알 수 있다.","눈맞춤은 상대의 감정을 숨기게 만들어 미소의 의미를 읽기 더 어렵게 한다."]]],
  "advanced-12/6": [142,[["multiculturalism의 문맥상 뜻은?","다문화주의","전제하다, 주장하다","민족 집단"],["다음 문장의 뜻으로 가장 적절한 것은? In practice, however, multiculturalism and multicultural urban planning are far from being fully realized.","그러나 실제로 다문화주의와 다문화 도시계획은 / 완전히 실현되기에는 멀었다.","일반적으로 이해되는 다문화주의는 / 모든 민족 집단이 자기 문화와 종교, 언어를 포기하지 않고 / 동등한 권리를 행사할 수 있어야 한다고 본다.","다문화주의의 담론과 제도화는 지배적인 동화 관행을 되돌리는 데 중요했지만 / 다양성과 정체성, 문화 차이를 수용한 실제 성과는 여전히 논쟁적이다."],["글이 지적하는 다문화 도시계획의 문제로 가장 적절한 것은?","동등한 권리와 문화 다양성을 보장한다는 이상이 제도화되었어도, 실제로는 다양성이 위협으로 간주되고 규제되는 일이 있어 완전한 실현에 이르지 못했다.","다문화 도시계획의 이상은 제도로 만들어진 적이 없어 논의조차 이루어지지 않았다.","다문화 도시계획은 이상을 완벽하게 실현해 다양성이 규제되는 일이 전혀 없다."]]],
  "advanced-12/7": [143,[["focused attention의 문맥상 뜻은?","집중된 주의","자유롭게 떠다니는 주의","전적으로"],["다음 문장의 뜻으로 가장 적절한 것은? We know today that we need both kinds of attention for art and science.","오늘날에는 예술과 과학 모두에 / 두 종류의 주의가 필요함을 안다.","심리학자들은 과학 작업을 오직 집중된 주의와 연결하곤 했다 / 반면 자유롭게 떠다니는 주의는 예술 같은 창작 활동과만 연결했다.","따라서 거의 모든 뛰어난 과학자에게 / 이런 유연성이 나타나는 것은 놀랍지 않다."],["성공적인 과학적 문제 해결에 필요한 태도로 가장 적절한 것은?","하나의 집중 방식만 고수하지 않고 과제의 요구에 맞추어 집중과 자유로운 탐색을 유연하게 바꾸어 적용해야 한다.","어떤 과제든 한 가지 문제에만 강하게 집중하는 방식을 끝까지 유지해야 한다.","집중은 창의성을 방해하므로 항상 자유로운 탐색만 해야 한다."]]],
  "advanced-12/8": [144,[["most-visited의 문맥상 뜻은?","방문객이 가장 많은","나타내다","백분율 변화"],["다음 문장의 뜻으로 가장 적절한 것은? The Louvre recorded the highest number of visitors in 2022, exceeding 7 million despite a decrease of 19.5% from 2019.","루브르는 2019년보다 19.5% 줄었음에도 / 2022년 700만 명 넘게 기록해 방문객이 가장 많았다.","위 그래프는 2022년 세계에서 가장 많이 방문한 박물관을 보여 준다 / 방문객 수는 백만 명 단위로 제시하고 / 2019년 대비 백분율 변화도 나타낸다.","바티칸 박물관의 방문객은 2019년보다 4분의 1 넘게 줄었지만 / 감소율은 대영박물관과 테이트 모던보다 작 았다."],["그래프가 보여 주는 전반적 특징으로 가장 적절한 것은?","대부분의 박물관이 2019년보다 방문객이 줄었지만, 감소율이 더 크다고 2022년 실제 방문객 수도 반드시 더 적은 것은 아니다.","모든 박물관의 방문객이 2019년보다 늘었고, 증가율이 가장 큰 박물관의 방문객 수가 가장 많다.","감소율이 큰 박물관일수록 2022년 실제 방문객 수도 반드시 더 적다."]]],
  "advanced-12/9": [145,[["doctorate의 문맥상 뜻은?","박사 학위","이민자","장벽"],["다음 문장의 뜻으로 가장 적절한 것은? She loved nothing more than to read about scientists from books in her grandfather’s impressive library.","그녀는 할아버지의 인상적인 서재에서 / 과학자에 관한 책 읽기를 무엇보다 좋아했다.","화학 박사 학위를 받은 최초의 미국 흑인 여성 마리 데일리는 / 영국령 서인도제도 출신 이민자의 딸이었다.","아버지는 돈이 부족해 화학 학위를 마치지 못했지만 / 마리는 아버지가 중단한 지점에서 이어 가기로 결심했다."],["마리 데일리의 삶을 요약한 것으로 가장 적절한 것은?","마리는 성별과 인종의 장벽을 넘어 화학 박사 학위를 취득하고 여러 기관에서 활동했으며, 장학금으로 다음 세대의 과학 교육도 지원했다.","마리는 화학 학위를 끝내지 못했지만 할아버지의 서재를 도서관으로 만들어 지역 교육을 도왔다.","마리는 박사 학위를 받은 뒤 연구를 그만두고 사업가로 성공해 학교를 세웠다."]]],
  "advanced-12/10": [146,[["feeder의 문맥상 뜻은?","먹이를 주는 기기","먹이","개폐 버튼"],["다음 문장의 뜻으로 가장 적절한 것은? 1) Press once quickly for a share of feed to be released.","한 번 짧게 누르면 / 한 번 먹일 분량이 나옵 니다.","스마트 반려동물 급식기 / 사용자 안내.","1. 개폐 버튼 / 뚜껑을 열려면 부드럽게 누 르세요."],["안내문이 안전한 사용을 위해 금지하는 상황으로 가장 적절한 것은?","모터가 회전할 때 설정 버튼을 누르거나, 네트워크 표시등이 빠르게 깜빡일 때 전원을 끄거나 연결을 끊는 것이다.","모터가 멈춘 뒤 설정 버튼을 누르거나, 네트워크 표시등이 꺼진 뒤 전원을 끄는 것이다.","처음 설치할 때 앱을 내려받거나, 사용 후 기기를 깨끗이 닦는 것이다."]]],
  "advanced-12/11": [147,[["sleepover의 문맥상 뜻은?","하룻밤 묵는 체험","밤을 보내는","모험 체험"],["다음 문장의 뜻으로 가장 적절한 것은? Experience the zoo like never before with an unforgettable overnight adventure! A wild and exciting experience awaits. Are you ready?","잊지 못할 밤의 모험으로 동물원을 새롭게 경험하세요 / 야생의 신나는 체험이 기다립니다 / 준 비되셨나요?","야생의 밤 / 동물원 하룻밤 체험.","날짜 / 10월 16~17일과 12월 6~7일."],["25명을 넘는 단체가 이 체험에 참여하려면 해야 할 일로 가장 적절한 것은?","education@zoomiami.org로 이메일을 보내 더 큰 단체를 수용할 수 있는지 요청해야 한다.","별도 요청 없이 당일 현장에 와서 입장권을 추가로 사면 된다.","단체를 25명 이하로 나누어 같은 시간에 따로 신청하면 된다."]]],
  "advanced-12/12": [148,[["cataloguing의 문맥상 뜻은?","목록 작성","그 자체로서의 목적","지적 관리"],["다음 문장의 뜻으로 가장 적절한 것은? The creation of a catalogue is not an end in itself, but part of intellectual control, which involves tools such as finding aids, indexes, or other guides that help researchers to identify and locate pertinent archived material.","목록을 만드는 것은 그 자체가 목적이 아니라 지적 관리의 일부다 / 검색 도구와 색인, 안내문 등이 연구자가 관련 자료를 식별하고 찾도록 돕는다.","자료 자체의 성격이 무엇이든 / 목록 작성은 매우 당연한 작업이다.","목록 작성은 과거·현재·미래를 고려하는 다층적 활동이다 / 시간이 지나도 자료에 쉽게 접근하게 하는 탄탄한 자원을 만들기 위해서다."],["목록 작성의 목적으로 가장 적절한 것은?","과거 기록의 맥락과 현재의 기준을 반영하면서 미래에도 효율적으로 자료에 접근할 수 있는 검색 자원을 만드는 것이다.","과거 기록은 모두 버리고 현재 필요한 자료만 남겨 보관 공간을 줄이는 것이다.","미래의 이용자는 고려하지 않고 과거에 만들어진 순서 그대로 자료를 나열하는 것이다."]]],
  "advanced-12/13": [149,[["life history의 문맥상 뜻은?","생활사","선택 압력","서식지"],["다음 문장의 뜻으로 가장 적절한 것은? Field and laboratory studies by Reznick and Endler have shown that guppies tend to mature and breed earlier in habitats where predators of the adult fish are common and the prospect of long-term survival slim.","현장과 실험실 연구는 거피가 더 일찍 성숙하고 번식하는 경향을 보여 주었다 / 성체를 잡아먹는 포식자가 흔 하고 장기 생존 가능성이 낮은 서식지에서다.","환경의 선택 압력에 생활사가 반응하는 좋은 예는 / 트리니다드의 거피에서 찾을 수 있다.","따라서 위험한 서식지의 거피는 / 장기 생존보다 성장과 번식에 유리하게 생활사 전략을 조정한다."],["두 물고기의 사례가 보여 주는 생활사 전략의 공통 원리로 가장 적절한 것은?","동물은 포식 위험에 따라 번식 시기나 번식에 들이는 자원을 바꾸어 생존과 번식 사이의 균형을 조정한다.","동물은 포식 위험과 관계없이 항상 같은 시기에 같은 양의 자원을 번식에 들인다.","포식 위험이 커지면 동물은 번식을 완전히 포기하고 생존에만 모든 자원을 쓴다."]]],
  "advanced-12/14": [150,[["source credibility의 문맥상 뜻은?","정보 출처의 신뢰도","실험에서 조작하다","잘못된 정보"],["다음 문장의 뜻으로 가장 적절한 것은? Participants (young adults) viewed a slide show depicting a theft and were then presented with a narrative summarizing the incident.","젊은 성인 참가자는 절도를 묘사한 슬라이드를 본 뒤 / 사건을 요약한 서술문을 받았다.","연구자들은 정보 출처의 신뢰도를 조작해 기억 동조를 살폈다 / 신뢰도가 다르게 인식되는 두 사람 중 한 명 에게서 잘못된 정보를 받은 참가자들이 대상이었다.","실험 조건에 따라 이 글은 / 28세 또는 82세 목격자가 기억한 사건 설명으로 소개되었다."],["출처에 대한 인식과 기억 동조의 관계로 가장 적절한 것은?","목격자가 유능하다고 인식될수록 잘못된 설명에 기억이 더 동조하고, 능력을 낮게 볼수록 동조에 더 저항하는 경향이 나타났다.","목격자가 유능하다고 인식될수록 잘못된 설명에 더 저항하고, 능력을 낮게 볼수록 더 동조했다.","목격자의 나이나 능력에 대한 인식은 기억 동조에 아무런 영향을 주지 않았다."]]],
  "advanced-12/15": [151,[["social learning의 문맥상 뜻은?","사회적 학습","전달하다","집단"],["다음 문장의 뜻으로 가장 적절한 것은? In one example, colonies of four rats were induced to prefer either Japanese horseradish or cayenne pepper flavored food by making them ill after they ate the alternative diet.","한 사례에서는 쥐 네 마리 집단이 고추냉이 또는 고춧가루 맛 음식을 선호하게 했다 / 반대 식단을 먹은 뒤 병이 나게 하는 방식이었다.","성체가 이용하는 사회적 학습 기제만으로도 / 집단 구성원이 얻은 음식 선호를 다음 세대에 전할 수 있다.","이 최초 집단의 쥐를 경험 없는 쥐로 점차 바꾸었다 / 두 식단 어느 쪽을 먹고도 중독된 적 없는 쥐로만 이루어 질 때까지다."],["식사 사이 상호 작용만으로 선호가 이어진 결과가 보여 주는 사회적 학습의 역할로 가장 적절한 것은?","동물은 직접 나쁜 먹이를 경험하거나 함께 먹지 않아도 다른 구성원과의 상호 작용을 통해 집단의 음식 선호를 다음 세대에 전할 수 있다.","동물은 나쁜 먹이를 직접 먹어 보아야만 그 먹이를 피하는 법을 배울 수 있다.","음식 선호는 유전으로만 전해지며 다른 구성원과의 상호 작용은 영향을 주지 않는다."]]],
  "advanced-12/16": [152,[["curiosity의 문맥상 뜻은?","호기심","쓰레기","속성"],["다음 문장의 뜻으로 가장 적절한 것은? Just as you pick up a half-eaten bar of chocolate, your mom yells, “No, don’t eat that!","먹다 남은 초콜릿을 집는 순간 / 엄마가 “안 돼, 먹지 마!”라고 외친다.","세 살 아이가 되어 보라 / 호기심 때문에 쓰레기에서 무엇인가를 꺼내 먹고 싶어진다.","“역겨워!”"],["글이 예시를 통해 말하는 언어의 힘으로 가장 적절한 것은?","말은 직접 나쁜 경험이나 강화를 받지 않아도 감정과 평가를 다른 대상이나 자신에게 옮겨 새로운 행동을 일으킬 수 있다.","말은 직접 경험한 일에 대해서만 감정을 불러일으키므로 행동을 바꾸지 못한다.","말은 감정과 관계없이 정보를 전달하는 기능만 가지고 있다."]]],
  "advanced-12/17": [153,[["peer-based의 문맥상 뜻은?","또래에 기반한","부모의 지도","유형"],["다음 문장의 뜻으로 가장 적절한 것은? The description of friendship-driven learning describes a familiar genre of peer-based learning, in which online networks are supporting those sometimes painful but important lessons in growing up, giving kids an environment to explore romance, friendship, and status just as their predecessors did.","친구 관계 중심 학습은 친숙한 또래 학습 유형을 말한다 / 온라인망은 성장 과정의 때로 힘들지만 중요한 배 움을 돕고 / 이전 세대처럼 사랑과 우정, 지위를 탐색할 환경을 준다.","친구 관계 중심 참여는 또래 학습의 역학에 의존한다 / 정규 수업이나 부모의 지도와는 구조가 다르다.","아이들이 공공장소에서 편하게 어울릴 공간이 점점 줄어드는 상황에서 / 온라인 친구 관계망은 이런 배움과 사교의 중요한 맥락이다."],["온라인 친구 관계를 성장과 학습의 맥락으로 볼 수 있는 이유로 가장 적절한 것은?","청소년이 온라인에서 관계와 지위를 탐색하고 또래와 상호 평가를 주고받으면서 사회적 정체성을 기를 수 있기 때문이다.","온라인 친구 관계는 실제 관계와 완전히 단절되어 청소년의 정체성에 아무 영향을 주지 않기 때문이다.","청소년은 온라인에서 어른의 지시만 따르므로 또래와 교류할 기회가 없기 때문이다."]]],
  "advanced-12/18": [154,[["playful state의 문맥상 뜻은?","장난스럽고 즐거운 상태","유도하다","특유의"],["다음 문장의 뜻으로 가장 적절한 것은? According to this view, the peculiar sounds of laughter have a direct effect on the listener, inducing positive emotional arousal that mirrors the emotional state of the laugher, perhaps by activating certain specialized brain circuits.","이 관점에서 웃음 특유의 소리는 듣는 사람에게 직접 작용한다 / 특화된 뇌 회로를 활성화해 웃는 사람의 감정과 닮은 긍정적 각성을 일으킬 수 있다.","최근 연구자들은 웃음의 목적이 / 자신이 즐거운 상태임을 알릴 뿐 아니라 / 다른 사람에게도 그 상태를 실제로 일으키는 것이라고 제안했다.","이렇게 웃음은 집단 구성원의 긍정적 감정을 연결하고 / 그들의 활동을 조율하는 중요한 생물·사회적 기능을 할 수 있다."],["웃음의 사회적 역할로 가장 적절한 것은?","웃음은 집단의 긍정적 감정을 서로 맞추고, 강화나 처벌을 통해 사람들이 행동하는 방식에도 영향을 준다.","웃음은 개인의 감정을 드러낼 뿐 집단의 감정이나 행동에는 영향을 주지 않는다.","웃음은 집단의 감정을 서로 어긋나게 하여 사람들을 멀어지게 만든다."]]],
  "advanced-12/19": [155,[["interference의 문맥상 뜻은?","간섭, 방해","신호","전송"],["다음 문장의 뜻으로 가장 적절한 것은? In addition to the signal (i.e., the message), the transmission process may contain additional elements.","전달 과정에는 신호, 곧 메시지 외에도 / 추가 요소가 포함될 수 있다.","잡음 같은 방해는 / 신호 전송 과정을 어지럽힐 수 있다.","이런 일은 보내는 사람의 의도와 관계없이 일어나 / 잡음을 만들 수 있다."],["강의실 사례로 본 글의 주제로 가장 적절한 것은?","의사소통의 전달 통로에 잡음이 섞이면 의도한 메시지를 온전히 전달하거나 이해하기 어려워질 수 있다.","잡음은 듣는 사람의 집중력을 높여 메시지를 더 잘 이해하도록 돕는다.","메시지 전달은 말하는 사람의 목소리 크기로만 결정되며 잡음과는 관계없다."]]],
  "advanced-12/20": [156,[["multiple selves의 문맥상 뜻은?","여러 자아","관계망","특성"],["다음 문장의 뜻으로 가장 적절한 것은? And each of these selves is defined in a web of relationships and has particular attributes.","각각의 자아는 관계망 속에서 정의되고 / 특정 한 특성을 지닌다.","우리는 모두 여러 자아를 지닌다 / 부모, 자녀, 직원 등의 모습이다.","어떤 상황에서 어떤 자아가 되는지는 / 무엇이 정하는가?"],["여러 자아와 상황의 관계로 가장 적절한 것은?","한 사람 안에는 관계와 역할에 따라 정의되는 여러 자아가 있으며, 상황에 따라 서로 다른 자아가 드러날 수 있다.","한 사람에게는 하나의 자아만 있어 어떤 상황에서도 똑같은 모습만 드러난다.","자아는 상황이 아니라 타고난 유전자에 의해서만 결정된다."]]],
  "advanced-12/21": [157,[["representational의 문맥상 뜻은?","세계를 나타내는","현실을 구성하는","정체성"],["다음 문장의 뜻으로 가장 적절한 것은? Saying, “You are so smart” is very different from saying, “You are so thoughtful.”","“너는 정말 똑똑하구나”라는 말과 / “너는 참 사려 깊구나”라는 말은 아주 다르다.","언어는 세상을 나타낼 뿐 아니라 / 현실을 구성하기도 한다.","언어는 실제로 현실을 만들고 / 정체성을 형성하도록 이끈다."],["교사의 말이 교실의 관계를 구성한다는 주장으로 가장 적절한 것은?","교사는 말과 상호 작용 방식을 통해 학생을 경쟁자나 협력자로, 자신을 심판이나 자원으로 자리매김하며 교실의 정체성과 관계를 만든다.","교사의 말은 지식을 전달할 뿐 학생들 사이의 관계나 교실의 분위기에는 영향을 주지 않는다.","교실의 관계는 학생들끼리 정하므로 교사의 말은 관계 형성과 무관하다."]]],
  "advanced-12/22": [158,[["ongoing의 문맥상 뜻은?","계속되는","진리","문명"],["다음 문장의 뜻으로 가장 적절한 것은? Driven by human curiosity, it has relied on reasoning, observation, and experiment.","인간의 호기심에 이끌려 / 과학은 추론과 관찰, 실험에 의존해 왔다.","과학은 진리를 끊임없이 찾는 과정이다 / 우주가 어떻게 작동하는지 발견하려는 노력은 초기 문명까지 거슬러 올라간다.","아리스토텔레스는 자연철학에 관해 폭넓게 쓰고 / 뒤따른 많은 연구의 토대를 놓았다 / 자연철학은 오늘날 과 학이라 부르는 것의 전신이다."],["이 사례를 통해 글이 강조하는 과학적 탐구의 원칙으로 가장 적절한 것은?","관찰과 추론만으로 옳다고 믿기보다 실험에서 얻은 경험적 증거로 설명을 검증해야 한다.","권위 있는 학자의 설명이라면 실험 없이도 옳다고 받아들여야 한다.","실험은 시간이 많이 들기 때문에 관찰과 추론만으로 결론을 내려야 한다."]]],
  "advanced-12/23": [159,[["energy transition의 문맥상 뜻은?","에너지 전환","필요한 일","전례 없는"],["다음 문장의 뜻으로 가장 적절한 것은? However, this transition requires unprecedented efforts with massive installations, infrastructure changes, and integrations never seen before.","그러나 전환에는 전례 없는 노력이 필요하다 / 거대한 설비와 기반 시설 변화, 이전에 없던 통합이 요구된다.","세계적 에너지 전환은 필요하며 / 시급히 이루어져야 한다는 데 널리 동의한다.","세계 에너지 분야의 변혁은 / 생명공학이나 정보통신기술 분야의 최근 발전과 같지 않을 것이다."],["에너지 전환이 정보통신기술의 변화보다 점진적일 수밖에 없는 이유로 가장 적절한 것은?","에너지 전환은 기존 시설을 연결하는 데 그치지 않고 대규모 물리적 설비와 기반 시설을 새로 짓거나 바꾸어야 해 시간이 오래 걸리기 때문이다.","에너지 전환은 소프트웨어만 바꾸면 되므로 오히려 정보통신기술보다 빠르기 때문이다.","사람들이 새로운 에너지에 관심이 없어 투자가 전혀 이루어지지 않기 때문이다."]]],
  "advanced-12/24": [160,[["starch의 문맥상 뜻은?","녹말","침","아미노산"],["다음 문장의 뜻으로 가장 적절한 것은? Even starchy foods such as potatoes and grains yield a hint of sweetness as we chew, because enzymes in our saliva break down the starches into sweet-tasting sugars.","감자와 곡물 같은 녹말 음식도 씹으면 약한 단맛이 난다 / 침의 효소가 녹말을 단맛 나는 당으로 분해하기 때문이다.","단맛은 가장 분명하게 / 중요한 열량 공급원인 당의 존재를 나타낸다.","감칠맛은 아미노산에서 온다 / 특히 글루탐산염이지만 다른 성분도 기여한다 / 이들은 또 다른 주요 영양소인 단백질의 존재를 알려 준다."],["미각의 선천적 기능과 경험의 영향으로 가장 적절한 것은?","미각은 영양소가 있는 음식에 끌리고 위험한 음식을 피하도록 돕지만, 경험을 통해 일부 쓴맛이나 신맛을 받아들이도록 바뀔 수 있다.","미각은 태어날 때 완전히 정해져 있어 경험으로 바뀌지 않는다.","미각은 오로지 경험으로만 만들어지며 영양소를 찾는 선천적 기능은 없다."]]],
  "advanced-12/25": [161,[["absorbed in의 문맥상 뜻은?","~에 몰두한","관점","비판"],["다음 문장의 뜻으로 가장 적절한 것은? I was upset, initially, because he had clearly forgotten our family’s rule about completing homework before playing.","놀이 전에 숙제를 끝낸다는 약속을 잊어 / 처음에는 속상했다.","(A) 목요일 오후 거실에 갔더니 / 여덟 살 아들이 숙제 대신 모형 비행기를 만들고 있었다.","곧바로 비판하기 전에 / 아이 관점부터 이해하기로 하고 멈췄다."],["이 이야기에서 효과적인 가르침이 시작되는 지점으로 가장 적절한 것은?","아이의 관심을 이해하고 함께 열정을 나누면 관계를 지키며 약속과 과제 수행으로 이끌 수 있다.","아이의 관심은 무시하고 정해진 규칙을 엄격하게 지키게 할 때 가르침이 시작된다.","아이가 스스로 과제를 끝낼 때까지 아무 도움도 주지 않을 때 가르침이 시작된다."]]],
  "advanced-13/1": [162,[["ensemble의 문맥상 뜻은?","합주단","공연하다","기악"],["다음 문장의 뜻으로 가장 적절한 것은? I was impressed to hear that out of a school population of 640, you have 580 students in your instrumental music program.","전체 학생 640명 중 580명이 기악 프로그램에 참여한다는 말을 듣고 / 깊은 인상을 받았습니다.","베일리 선생님께 / 음악교육자 회의에서 선생님의 초등학교 재즈 합주단이 공연할 때 참석했습니다.","선생님도 아시겠지만 / 이는 흔치 않은 일입니다."],["이 편지의 목적으로 가장 적절한 것은?","베일리를 4월 15일 음악 교사 연수회의 강연자로 초청하고 참석 가능 여부와 강연 주제를 알려 달라고 요청하는 편지다.","베일리에게 4월 15일 음악 교사 연수회가 취소되었다고 알리고 사과하는 편지다.","베일리에게 음악 교사 연수회에 참가자로 등록하고 참가비를 내 달라고 요청하는 편지다."]]],
  "advanced-13/2": [163,[["resume의 문맥상 뜻은?","재개되다","투구 준비 동작을 하다","방망이를 휘두르다"],["다음 문장의 뜻으로 가장 적절한 것은? His palms were sweaty as he gripped the bat and stepped toward home plate.","방망이를 쥐고 타석 쪽으로 갈 때 / 손바닥에 땀이 났다.","경기가 / 다시 시작되었다.","벤의 가슴에서 / 심장이 세게 뛰었다."],["벤의 감정 변화로 가장 적절한 것은?","타석에 설 때는 긴장했지만 홈런을 친 뒤 활짝 웃으며 동료들과 기쁨을 나누었다.","타석에 설 때는 자신만만했지만 삼진을 당한 뒤 실망해 고개를 숙였다.","경기 내내 지루해하다가 경기가 끝나자 안도했다."]]],
  "advanced-13/3": [164,[["statistical illiteracy의 문맥상 뜻은?","통계 이해 부족","치료","정성적인, 숫자를 쓰지 않는"],["다음 문장의 뜻으로 가장 적절한 것은? Patients have a right to learn how big the benefits and harms of a treatment are.","환자는 치료의 이익과 해가 얼마나 큰지 / 알 권리가 있다.","통계 이해 부족에 대응하는 중요한 방법은 / 대중에게 더 많은 수치를 제공하는 것이다.","말로만 표현한 위험 용어는 / 불명확하기로 악명 높다."],["위험 정보를 수치로 제시해야 한다는 결론의 근거로 가장 적절한 것은?","말로 표현한 위험은 맥락에 따라 다르게 해석되고 과대평가될 수 있지만, 수치로 주면 환자가 더 정확히 판단할 수 있다.","수치로 제시한 위험은 환자가 이해하기 어렵기 때문에 말로 표현할 때보다 판단이 부정확해진다.","말로 표현한 위험은 누구에게나 똑같이 해석되므로 수치로 바꿀 필요가 없다."]]],
  "advanced-13/4": [165,[["assign a value의 문맥상 뜻은?","가치를 매기다","목적의식","더 높은 수준으로 올리다"],["다음 문장의 뜻으로 가장 적절한 것은? In my nineteen years of studying American, Japanese, and German businesses — eleven of them on the staff of the Wall Street Journal — I can say clearly that I have yet to see an instance where that wasn’t the case.","미국·일본·독일 기업을 19년간 연구했고 그중 11년은 월스트리트 저널에 있었다 / 그동안 그 결론에 어긋나는 사례는 아직 보지 못했다고 분명히 말할 수 있다.","월스트리트는 가치를 매기기 어려운 정신적 문제를 편하게 다루지 못한다 / 하지만 포러스와 콜린스는 위대한 기업이 목적과 존재의식, 곧 정신을 지닌다고 결론지었다 / 그것이 기업의 활동을 단지 돈을 버는 평범한 목표 위로 끌어올린다.","나는 전적으로 / 동의한다."],["글이 기업의 존재 이유를 순이익보다 넓게 보는 이유로 가장 적절한 것은?","위대한 기업은 수익을 내는 일과 함께 사람을 키우고 일에 의미를 주는 목적과 핵심 이념을 지키기 때문이다.","위대한 기업은 수익을 포기하고 오직 사회 봉사 활동에만 집중하기 때문이다.","기업의 순이익은 측정할 수 없으므로 다른 기준을 찾아야 하기 때문이다."]]],
  "advanced-13/5": [166,[["astronomy의 문맥상 뜻은?","천문학","개념","계획된 교수 개입"],["다음 문장의 뜻으로 가장 적절한 것은? This intervention, taking a social constructivist approach, presented the concept of the sphericity of the Earth and the causes of the day/night cycle, using conceptual tools including globes and instructional videos.","사회 구성주의 접근을 취한 수업은 지구가 둥글다는 개념과 낮밤 주기의 원인을 제시했다 / 지구본과 수업 영 상 등의 개념 도구를 사용했다.","마리아 캘러리 박사의 연구는 / 네 살부터 여섯 살까지의 어린이 104명을 대상으로 잘 설계한 수업을 실시해 / 천문 개념 이해를 시험했다.","영상과 후속 활동의 설계는 앞선 연구 결과를 고려했다 / 예를 들어 움직이는 태양은 이 나이 아이들에게 불 필요한 어려움을 줄 수 있다."],["이 연구가 어린아이에게 어려운 개념을 가르칠 때 주는 시사점으로 가장 적절한 것은?","어리다고 이해할 수 없다고 단정하기보다, 개념을 자기 것으로 익힐 수 있는 알맞은 도구를 제시하면 어려운 개념도 배울 수 있다.","어린아이는 어려운 개념을 이해할 수 없으므로 나이가 들 때까지 가르치지 않아야 한다.","어려운 개념은 도구 없이 반복해서 외우게 할 때 가장 잘 배운다."]]],
  "advanced-13/6": [167,[["foster의 문맥상 뜻은?","성장을 돕다","성격과 능력이 형성되는 시기","전략적인"],["다음 문장의 뜻으로 가장 적절한 것은? Hence, understanding the critical aspects of early childhood language teaching-learning can assist educators in creating effective learning environments through strategic management techniques; hence, adopting and familiarizing themselves (teachers) with digital devices for the academic arena can positively affect children’s lives.","유아 언어 교수·학습의 핵심을 이해하면 전략적 운영으로 효과적인 환경을 만들 수 있다 / 따라서 교사가 수 업용 디지털 기기를 받아들이고 익숙해지면 아이들에게 긍정적 영향을 줄 수 있다.","교사는 언어 발달을 돕는 중추적 역할을 한다 / 특히 아이들의 능력이 형성되는 시기에 그렇다.","학습자는 일상에서 붙어 있다시피 하는 / 현대 기술 기기에 흥미를 느끼므로 디지털 학습에도 관심을 보인다."],["디지털 교수법에서 교사의 역할로 가장 적절한 것은?","교사는 디지털 기술을 받아들이고 학습을 돕는 방식을 이해해, 어린 학습자의 언어 숙련도를 높이는 흥미로운 수업으로 활용해야 한다.","교사는 디지털 기술이 언어 발달을 방해하므로 수업에서 디지털 기기를 금지해야 한다.","교사는 디지털 기술에 수업을 모두 맡기고 학습 과정에 관여하지 않아야 한다."]]],
  "advanced-13/7": [168,[["digital transformation의 문맥상 뜻은?","디지털 전환","크게 바꾸어 새롭게 만들다","가능성을 열다"],["다음 문장의 뜻으로 가장 적절한 것은? On the one hand, advances in digital technologies promise exciting opportunities to dramatically reinvent your business, unlocking opportunities for increasing productivity, optimizing processes, and creating value.","한편 디지털 기술의 발전은 기업을 크게 바꿀 기회를 약속한다 / 생산성을 높이고 절차를 최적화하며 가치를 만들 가능성을 연다.","모든 디지털 전환에는 / 두 측면이 있다.","다른 한편으로 기업의 핵심 정체성, 고객에 대한 책임, 직원 복지에 대한 관심 등은 유지해야 한다 / 그래야 기업을 독특하게 만드는 본질을 잃지 않는다."],["디지털 전환에서 ‘아슬아슬한 경계’를 지킨다는 뜻으로 가장 적절한 것은?","기술로 기업의 생산성과 가치를 높이는 동시에, 고객과 직원에 대한 책임과 기업을 고유하게 만드는 핵심 정체성을 지키는 것이다.","생산성을 높이기 위해 기업의 핵심 정체성과 직원에 대한 책임을 과감히 포기하는 것이다.","기업의 정체성을 지키기 위해 새로운 기술 도입을 모두 거부하는 것이다."]]],
  "advanced-13/8": [169,[["selected country의 문맥상 뜻은?","선정된 국가","응답자","소유하다"],["다음 문장의 뜻으로 가장 적절한 것은? In 2020, Argentina was the only country in the table with a double-digit percentage of respondents who either owned or used cryptocurrencies.","2020년에 암호화폐를 소유하거나 이용한 응답자가 두 자릿수 비율이었던 / 표 속 유일한 나라는 아르헨티나 였다.","위 표는 선정된 일곱 나라 응답자 중 / 2020년, 2022년, 2024년에 암호화폐를 소유하거나 이용한 사람의 비율을 보여 준다.","2022년에는 모든 선정 국가에서 응답자의 10% 넘게 암호화폐를 소유하거나 이용했다 / 미국이 15%로 가장 낮았다."],["표에 나타난 2020년과 2022년의 변화로 가장 적절한 것은?","모든 선정 국가의 비율이 증가했고, 2020년에는 아르헨티나만 두 자릿수였지만 2022년에는 일곱 나라 모두 10%를 넘었다.","모든 선정 국가의 비율이 감소했고, 2022년에는 아르헨티나만 10%를 넘었다.","일부 국가는 증가하고 일부는 감소했으며, 2022년에도 10%를 넘은 나라는 절반이 되지 않았다."]]],
  "advanced-13/9": [170,[["balloonist의 문맥상 뜻은?","기구 비행사","군사학교","취득하다"],["다음 문장의 뜻으로 가장 적절한 것은? Anderson entered the Missouri Military Academy at the age of eight and worked with his father during the summers.","여덟 살에 미주리 군사학교에 들어갔고 / 여름에는 아버지와 일했다.","미국 기구 비행사 맥스 리로이 앤더슨은 / 1934년 9월 10일 오클라호마주 세이어에서 태어났다.","그는 나이를 사실과 다르게 말해 / 열다섯 살에 조종사 면허를 땄다."],["앤더슨의 비행 여정을 요약한 것으로 가장 적절한 것은?","앤더슨은 첫 대서양 횡단에 실패했지만 재도전해 성공했고, 이어 아들과 북아메리카 무착륙 횡단 기록을 세웠다.","앤더슨은 첫 시도에서 대서양 횡단에 성공한 뒤 더 이상 비행에 도전하지 않았다.","앤더슨은 여러 번 도전했지만 대서양 횡단에 끝내 성공하지 못하고 비행을 그만두었다."]]],
  "advanced-13/10": [171,[["refuge의 문맥상 뜻은?","보호소","멸종 위기에 처한","구조하다"],["다음 문장의 뜻으로 가장 적절한 것은? Join us in caring for 24 endangered Asian elephants rescued from the logging and tourism industries in Thailand. You can take part in feeding, cleaning, and enrichment activities to make a real difference in the lives of these elephants.","태국의 벌목·관광 산업에서 구조된 멸종 위 기 아시아코끼리 24마리를 돌보는 데 함께해 주세요 / 먹이 주기와 청소, 풍부화 활동으로 코끼리의 삶을 실제로 바꿀 수 있습니다.","윤리적 코끼리 보호소 / 자원봉사 프로그램.","매일 하는 / 자원봉사 활동."],["이 안내문의 목적으로 가장 적절한 것은?","구조된 아시아코끼리를 돌보기 위해 먹이 주기, 청소, 자연 행동 지원 등 일상 활동에 참여할 자원봉사자를 모집한다.","아시아코끼리를 직접 타 볼 수 있는 관광 상품을 홍보하고 예약을 받는다.","코끼리 보호 시설의 문을 닫는다고 알리고 그동안의 후원에 감사를 전한다."]]],
  "advanced-13/11": [172,[["terrarium의 문맥상 뜻은?","유리 용기 속 작은 정원","층","균형 잡힌 생태계"],["다음 문장의 뜻으로 가장 적절한 것은? 2. Spread about one inch of sand at the bottom for drainage.","배수를 위해 / 바닥에 모래를 약 1인치 펴세요.","나만의 테라리움을 / 만드세요.","집에서 균형 잡힌 생태계를 만들도록 / 여러 층을 쌓으세요."],["이 안내문이 재료의 순서를 강조하는 이유로 가장 적절한 것은?","배수와 흙 유실 방지 등 층마다 다른 역할을 하게 해 식물이 자랄 균형 잡힌 환경을 만들기 위해서다.","재료를 쌓는 순서에 따라 화분의 색깔이 달라져 보기 좋게 꾸밀 수 있기 때문이다.","재료의 순서는 중요하지 않지만 재료를 아끼기 위해 정해 둔 것이다."]]],
  "advanced-13/12": [173,[["display의 문맥상 뜻은?","보여 주다","특징","이점"],["다음 문장의 뜻으로 가장 적절한 것은? In essence, what they are doing is creating an association that “this brand” of “this product” will yield or get you closer to “this result.”","본질적으로 이들은 연관성을 만든다 / 특정 브랜드의 특정 제품이 원하는 결과를 내거나 그 결과에 더 가까워지게 한다는 연관성이다.","광고주는 광고에 제품 특징을 보여 주려 한다 / 소비자가 브랜드와 제품, 이점을 연결하도록 돕기 위해서다.","이 개념을 자신을 소개하거나 소개받는 방식에 적용하면 / 같은 연결을 만드는 것이 효과적이다."],["‘연관 가치’가 자기소개에 주는 효과로 가장 적절한 것은?","자신이 누구와 연결되어 있는지와 그 관계가 상대에게 가져올 이점을 함께 보여 주어 자신의 인지도를 높일 수 있다.","자신의 인맥을 숨기고 개인의 능력만 강조해 상대에게 겸손한 인상을 줄 수 있다.","유명한 사람의 이름을 많이 말할수록 상대의 이익과 관계없이 신뢰를 얻을 수 있다."]]],
  "advanced-13/13": [174,[["superficially의 문맥상 뜻은?","피상적으로","짐작하다","극히 제한된"],["다음 문장의 뜻으로 가장 적절한 것은? One hears people with only the most marginal information confidently claiming certainty about things of which they know very little.","극히 제한된 정보만 가진 사람들이 / 거의 모르는 일에 대해서도 확신을 자신 있게 주장하는 것을 듣는다.","피상적으로 배운 사람은 / 그 주제에 대해 모든 것을 안다고 쉽게 생각한다.","더 많은 지식을 얻고 진정한 전문성을 쌓기 시작하면 / 우리 지식이 얼마나 불확실하며 거의 모든 것에 대해 실제로 얼마나 적게 이해하는지 알게 된다."],["지식의 한계를 깨닫는 것이 깊이 배움의 선물인 이유로 가장 적절한 것은?","모르는 부분을 인정하면 겸손해지고 앞으로 알아갈 지식의 가능성과 배움의 기쁨을 느낄 수 있기 때문이다.","지식의 한계를 깨달으면 더 배울 것이 없다는 것을 알게 되어 학습을 마칠 수 있기 때문이다.","모르는 부분을 숨기는 법을 익혀 다른 사람 앞에서 자신감을 가질 수 있기 때문이다."]]],
  "advanced-13/14": [175,[["allegedly의 문맥상 뜻은?","그렇다고 여겨지는","비합리적으로","선호"],["다음 문장의 뜻으로 가장 적절한 것은? For instance, our preferences are sometimes inconsistent (we may want to lose weight and also eat heaping piles of nachos).","예를 들어 선호가 서로 모순될 때가 있다 / 살을 빼고 싶으면서 나초를 수북이 먹고 싶을 수 있다.","심리학 연구는 / 우리가 비합리적으로 행동한다고 여겨지는 여러 방식을 밝혀냈다.","순간의 감정에 휩쓸려 결정을 내린다 / 더 나은 판단을 할 때라면 내리지 않았기를 바랄 결정이다."],["글에 나온 비합리적 행동의 공통점으로 가장 적절한 것은?","충동적 소비, 낙관 편향, 흡연 피해의 누적을 무시하는 태도는 모두 장기적인 결과나 자신의 위험을 놓치게 한다.","충동적 소비, 낙관 편향, 흡연은 모두 장기적인 결과를 신중하게 계산한 끝에 나온 행동이다.","비합리적 행동은 모두 다른 사람의 강요 때문에 일어나며 개인의 판단과는 관계가 없다."]]],
  "advanced-13/15": [176,[["duty의 문맥상 뜻은?","의무","정당한 이유를 제시하다","보유하거나 누리는 몫"],["다음 문장의 뜻으로 가장 적절한 것은? A state of affairs that lacks justification, either for its being brought into being, or for the failure to rectify it, is morally suspect.","어떤 상황을 만들었거나 바로잡지 않은 데에 / 정당한 이유가 없다면 도덕적으로 의심스럽다.","우리는 남보다 유리한 개인적 몫에 대해 / 정당한 이유를 제시할 의무가 있다.","짐이 왜 자신의 사무실이 커피 기계에 더 가까워야 하냐는 질의 질문에 / ‘그냥’ 또는 ‘운이 나빴네’라고 답하면 / 정당화 의무를 다하지 못한 것이다."],["이유를 제시할 의무와 그 이유의 최종적인 타당성의 관계로 가장 적절한 것은?","유리한 몫을 가진 사람은 상대에게 진정성 있는 이유를 제시해야 하며, 그 의무를 이행했더라도 이유가 최종적으로 받아들여지는지는 별개의 판단이다.","이유를 제시하기만 하면 그 이유는 자동으로 타당한 것으로 받아들여진다.","유리한 몫을 가진 사람은 이유를 제시할 의무가 없으며 상대가 이유를 찾아야 한다."]]],
  "advanced-13/16": [177,[["traditional media의 문맥상 뜻은?","기존 대중 매체","영향","놀라울 정도로 큰"],["다음 문장의 뜻으로 가장 적절한 것은? However, traditional media is generally capital intensive and often subject to strict governmental control.","하지만 기존 매체는 대체로 자본이 많이 들고 / 엄격한 정부 통제를 받는 일이 많다.","텔레비전을 비롯한 기존 매체가 문화에 미친 영향은 / 놀라울 정도로 컸다.","그래서 권위주의 정부 아래에서는 / 권력자가 매체를 엄격히 감시하거나 통제한다."],["인터넷과 소셜 미디어가 기존 매체를 보완하는 방식으로 가장 적절한 것은?","기존 매체가 다루지 않는 다양한 사람의 삶과 이야기도 인터넷 공간에서 전해질 수 있다.","인터넷은 기존 매체의 기사를 그대로 옮겨 실어 같은 내용만 전한다.","소셜 미디어는 유명인의 이야기만 다루어 기존 매체보다 다룰 수 있는 범위가 좁다."]]],
  "advanced-13/17": [178,[["instinct의 문맥상 뜻은?","본능","짝짓기","도피"],["다음 문장의 뜻으로 가장 적절한 것은? But this is an assumption, and it seems not to be borne out by actual observations of instinctive behavior, since, along with the definitely useful reactions, others occur that would seem to have no survival value.","하지만 이는 가정이며 실제 관찰로 뒷받침되지 않는 듯하다 / 유용한 반응과 함께 생존 가치가 없어 보이는 행동도 나타나기 때문이다.","먹기, 짝짓기, 사냥, 위험 회피, 개구리의 동면 같은 잘 알려진 본능은 / 개체 생존이나 다음 세대 번식에 매우 중요하다 / 그래서 모든 본능이 개체나 종의 생존에 가치가 있다고 가정하기 쉽다.","새벽 수탉의 울음이나 / 어떤 새가 보이는 정교한 절 동작이 그런 예일 수 있다."],["글쓴이가 모든 본능에 생존 가치가 있다고 단정하지 않는 이유로 가장 적절한 것은?","어떤 본능은 생존에 중요하지만 실제 관찰에서 생존에 어떻게 기여하는지 분명하지 않은 행동도 나타나므로, 몇몇 사례만으로 전체를 일반화할 수 없다.","모든 본능은 생존에 해롭다는 것이 관찰을 통해 증명되었기 때문이다.","본능은 관찰할 수 없으므로 생존 가치에 대해 어떤 말도 할 수 없기 때문이다."]]],
  "advanced-13/18": [179,[["synchronous의 문맥상 뜻은?","동시에 이루어지는","동시의","함께 있는 상태"],["다음 문장의 뜻으로 가장 적절한 것은? A completely synchronous online course, therefore, would operate similarly to a traditional class in that students would be expected to “attend” class at regularly scheduled times and interact with their peers at that time.","따라서 완전히 동기식인 온라인 강좌는 전통 수업과 비슷하게 운영된다 / 학생이 정해진 시간에 참석해 같은 시간에 동료와 소통하기 때문이다.","동기식 의사소통은 / 발신자와 수신자가 동시에 있어야 하는 방식으로 정의된다.","이 방식은 학생에게 더 익숙한 형식을 제공한다 / 온라인 학습이 처음인 학생에게 도움이 될 수 있다."],["실시간 토론이 공동 과제에 적합한 이유로 가장 적절한 것은?","학생들이 동시에 의견을 주고받아 결정을 내리거나 프로젝트를 계획하고 공동체를 만드는 데 유리하기 때문이다.","학생들이 각자 원하는 시간에 천천히 글을 남길 수 있어 깊이 생각하는 데 유리하기 때문이다.","실시간 토론은 교사 혼자 말하는 방식이라 학생들이 집중하기 쉽기 때문이다."]]],
  "advanced-13/19": [180,[["adolescence의 문맥상 뜻은?","청소년기","동반하다","신체 이미지"],["다음 문장의 뜻으로 가장 적절한 것은? Also, key passages in life such as getting married or divorced, having children, being promoted, living through a critical illness, and so on, regularly bring about alterations or adjustments in the self.","결혼·이혼, 자녀 출산, 승진, 중병을 겪는 일 같은 삶의 전환점도 / 자아의 변화나 조정을 일으킨다.","어린 시절과 청소년기, 성인기 같은 삶의 발달 단계에 이르면 / 신체 이미지와 자아 개념의 큰 변화가 흔히 뒤 따른다.","삶이 펼쳐지면서 자신에 관해 들려주고 싶은 이야기에 맞춰 / 이성적으로만 변화하는 과정으로 설명하기는 어렵다."],["자아의 변화를 단순히 이성적이고 매끄러운 과정으로 보기 어려운 이유로 가장 적절한 것은?","삶의 전환에는 기존 태도와 맞서는 감정·가치의 변화가 수반되므로, 작은 위기를 겪으며 쌓인 감정의 영향을 받아 변화하기 때문이다.","자아는 한번 형성되면 평생 변하지 않으므로 변화 과정 자체가 존재하지 않기 때문이다.","자아의 변화는 오직 논리적 판단에 따라 계획대로 이루어지기 때문이다."]]],
  "advanced-13/20": [181,[["stable의 문맥상 뜻은?","안정적인","행동이 일어나는 맥락","습관 연구 문헌"],["다음 문장의 뜻으로 가장 적절한 것은? Within the habit literature, contexts are most commonly treated as particular locations, situational elements, and preceding actions.","습관 연구에서는 특정 장소, 상황 요소, 앞서 한 행동을 / 흔히 맥락으로 본다.","습관은 안정적인 맥락에서 일어나는 것으로 정의된다 / 그런데 맥락이란 무엇일까?","그러나 기술 습관은 / 언제 어디서나 나타나는 성격 때문에 주목할 만하다."],["기술 사용 습관이 어디서든 나타날 수 있어도 맥락을 가질 수 있는 이유로 가장 적절한 것은?","기기와 가상 환경을 함께 가지고 다닐 수 있고 마음 상태도 행동을 유발하므로, 물리적 장소가 바뀌어도 습관의 맥락이 생긴다.","기술 사용 습관은 집이라는 한 장소에서만 생기므로 다른 곳에서는 나타나지 않는다.","습관은 맥락과 관계없이 무작위로 나타나므로 원인을 찾을 수 없다."]]],
  "advanced-13/21": [182,[["indebtedness의 문맥상 뜻은?","부채가 쌓인 상태","불안정","돈을 빌림"],["다음 문장의 뜻으로 가장 적절한 것은? Farm debt can come from borrowing to provide the tools necessary to run the farm or because farm income fails to meet the needs of the farmer’s family.","농장 부채는 농장에 필요한 도구를 마련하려 돈을 빌리거나 / 농장 소득이 가족의 필요를 충족하지 못해 생길 수 있다.","일부 역사가는 로마 농부의 부채 증가가 / 제국 내부의 불안정에 기여했다고 본다.","로마 농업에 자본이 적게 들었다는 사실은 / 공화정의 전통적 소농이 생계를 잇기 어려웠음을 시사한다."],["소농의 어려움이 장기적인 사회 관계 변화로 이어진 흐름으로 가장 적절한 것은?","부채와 생계 곤란 속에 토지가 대농장주에게 집중되고, 농민이 땅과 지주에 종속되는 관계가 법으로 굳어져 제국 붕괴 뒤에도 남았다.","부채가 탕감되면서 소농이 토지를 되찾았고, 제국 붕괴와 함께 지주 제도도 사라졌다.","소농의 어려움은 일시적이었으며 사회 관계에는 어떤 장기적인 변화도 남기지 않았다."]]],
  "advanced-13/22": [183,[["association의 문맥상 뜻은?","연상","의식적인","추론"],["다음 문장의 뜻으로 가장 적절한 것은? For example, in Tolstoy’s Anna Karenina, Anna’s husband is unimpressed with the lawyer who had been recommended to him until the lawyer, without looking up from his desk, suddenly snatches a housefly in midair and crushes it in his hand.","톨스토이의 소설에서 안나의 남편은 추천받은 변호사에게 별 인상을 받지 못한다 / 변호사가 책상에서 눈도 들지 않고 공중의 파리를 낚아채 / 손으로 으깰 때까지는 그렇다.","인간은 사물에 온갖 연상을 형성한다 / 일부는 의식적이고 일부는 무의식적이다.","사람에 대한 추론도 / 이런 방식으로 형성된다."],["두 사례가 보여 주는 인간의 연상과 추론의 특징으로 가장 적절한 것은?","사람은 작은 행동이나 과일처럼 다양한 대상에서 즉각적으로 특성을 연상하며, 이런 추론은 의식적 숙고 없이도 일어날 수 있다.","사람은 충분히 시간을 들여 의식적으로 숙고할 때만 대상의 특성을 추론할 수 있다.","사람은 사람의 행동에서만 특성을 연상하고 과일 같은 사물에서는 연상하지 않는다."]]],
  "advanced-13/23": [184,[["withdrawal의 문맥상 뜻은?","투자 철수","사건 이후의 여파","변동성이 큰"],["다음 문장의 뜻으로 가장 적절한 것은? Other markets in the US and Europe might be volatile and go through periods of recession, but Western managers are well informed about these markets and their business cycles, and this knowledge gives them the faith to ride out the bad periods.","미국과 유럽 시장도 변동성이 크고 / 경기 침체기를 겪을 수 있다. / 그러나 서구 경영자들은 이 시장과 경기 순환을 잘 알고 / 이 지식 덕에 불황기를 버틸 수 있다는 확신을 갖는다.","많은 신규 투자자의 빠른 아시아 철수는 / 이 지역의 1997~98년 경제 위기와 그 여파 속에서 일어났으며 / 주 된 원인은 지역에 대한 무지였다.","아시아에 대해 같은 수준의 경험이나 지식이 부족했기에 / 대다수는 이 지역의 근본적인 강점과 / 심각하지만 일시적인 위기를 저울질하지 못했다."],["글쓴이가 설명하는 서구 투자자들의 과잉 반응의 원인으로 가장 적절한 것은?","아시아에 대한 지식과 경험이 부족해 지역의 근본적 강점을 일시적 위기와 함께 평가하지 못했고, 위기의 의미를 과도하게 해석해 성급하게 철수했다.","아시아에 대한 지식과 경험이 풍부해 위기가 장기화될 것을 정확히 예측하고 철수했다.","서구 투자자들은 위기에 전혀 반응하지 않고 오히려 투자를 크게 늘렸다."]]],
  "advanced-13/24": [185,[["negative-option marketing의 문맥상 뜻은?","거부 의사 없으면 가입시키는 마케팅","월 요금이 부과되다","명시적으로"],["다음 문장의 뜻으로 가장 적절한 것은? This practice occurs when people who accept a “free” product are automatically enrolled in a plan or program that carries a monthly fee (unless they explicitly opt out).","이런 관행은 다음 경우에 일어난다. / ‘무료’ 상품을 받은 사람들이 / 월 요금이 붙는 상품이나 프로그램에 자동으로 가입된다 / 명시적으로 거부하지 않는 한.","한번 생각해 보라 / ‘거부 의사 없으면 가입시키는 마케팅’이라는 관행을.","예를 들어 고객은 호텔 객실을 무료로 받을 수 있고 / 이는 반가운 일이다. / 그러나 그 결과 고객은 자신이 프로그램에 가입된 것을 알게 될 수 있다 / 매달 적지 않은 금액을 청구하는 프로그램에."],["글이 지적하는 마케팅의 문제와 명확한 고지의 효과로 가장 적절한 것은?","거부 의사를 밝혀야 하는 자동 가입 방식은 소비자의 관성을 이용해 의도하지 않은 비용을 발생시킬 수 있으며, 요금과 조건을 분명히 알리면 소비자가 알고 거부할 수 있다.","자동 가입 방식은 소비자에게 언제나 이익이 되며, 요금을 알리면 오히려 소비자가 혼란을 느낀다.","소비자는 가입 조건을 항상 꼼꼼히 읽으므로 고지 방식은 비용 발생과 관계가 없다."]]],
  "advanced-13/25": [186,[["pregnancy의 문맥상 뜻은?","임신","마음을 힘들게 하다","결국 ~에 달려 있다"],["다음 문장의 뜻으로 가장 적절한 것은? She was just one dressmaker sitting in a line — just one line among lines and lines of people working in cramped and suffocating conditions.","엄마는 한 줄에 앉은 재봉사 한 명이었다 / 비좁고 숨 막히는 환경에서 일하는 수많은 줄 중 한 줄에 앉아 있었다.","어느 날 임신 초기에 / 엄마는 재봉틀로 일하고 있었다.","처지에서 오는 스트레스가 엄마를 힘들게 했고 / 엄마는 바느 질하며 울었다."],["마지막 문장의 교훈과 실제로 일어난 변화로 가장 적절한 것은?","같은 상황도 보는 관점이 달라지면 삶이 달라질 수 있으며, 엄마가 막막하게 느낀 임신을 축복으로 받아들이자 아이는 사랑받으며 기다리던 아이로 태어났다.","상황이 바뀌지 않으면 관점도 바뀌지 않으며, 엄마는 끝내 임신을 막막하게만 느꼈다.","관점보다 경제적 여유가 삶을 바꾸며, 엄마는 형편이 나아진 뒤에야 아이를 반겼다."]]],
} : null;
// 고급 독해 주제문 영작: [한글 주제문, 영어 모범 답안]
const advancedTopics = readingLevel === 'advanced' ? {
  "advanced-1/1": ["전형성이 낮은 대상은 분류하기 어렵고, 이 어려움은 두려움과 관련될 수 있다.", "Atypical members are hard to classify, and this difficulty may be related to fear."],
  "advanced-1/2": ["뛰어난 리더는 전략이 아니라 자신의 가치에 따라 공감하며, 이것이 진정성을 보여 준다.", "Brilliant leaders show empathy based on their values, not strategy, and this reveals their authenticity."],
  "advanced-1/3": ["어떤 감정을 나타내는 단어가 없다고 해서 그 감정이 존재하지 않는 것은 아니다.", "The absence of an emotion word does not mean the absence of that emotion."],
  "advanced-1/4": ["환경을 돕기 위해 완벽할 필요는 없으며, 작은 변화도 정말로 중요하다.", "You don't have to be perfect to help the planet, and little changes truly count."],
  "advanced-1/5": ["스포츠 팬은 경기가 늘어나도 더 많은 경기를 원하며, 이는 한계 효용의 개념과 어긋난다.", "Sports fans want more games even as games increase, which goes against the idea of marginal utility."],
  "advanced-1/6": ["슬로 패션은 소비자들이 옷을 적게 사서 오래 입고 직접 만들고 수선하도록 권장한다.", "Slow fashion encourages consumers to buy fewer clothes, wear them longer, and make and repair them."],
  "advanced-1/7": ["자연적 의미는 누군가의 전달 의도 없이도 존재할 수 있다.", "Natural meaning can exist without anyone's communicative intention."],
  "advanced-1/8": ["자연에 대한 과학적 통제가 언제나 인간의 복지를 증진하는 것은 아니다.", "Scientific control over nature does not always add to human welfare."],
  "advanced-1/9": ["종의 자연 행동에 대한 지식은 동물이 원하는 것에 대해 검증할 가설을 제공한다.", "Knowledge of a species' natural behaviour provides hypotheses to test about what animals want."],
  "advanced-1/10": ["선거 제도는 표를 의석으로 바꾸는 결과가 비례적인지에 따라 분류될 수 있다.", "Electoral systems can be classified by whether their outcomes of translating votes into seats are proportional."],
  "advanced-1/11": ["멜로디는 음 사이의 상대적 간격이 유지되는 한 같은 것으로 인식된다.", "A melody is recognized as the same as long as the relative distances between its pitches remain."],
  "advanced-1/12": ["이 뉴스 사이트의 기자들은 독자를 취재 과정에 적극적으로 참여시킨다.", "The journalists at this news site actively involve readers in the process of reporting."],
  "advanced-2/1": ["새로운 연구는 돌고래가 정교한 인지 능력과 문화를 지니고 있음을 보여 준다.", "New research shows that dolphins have sophisticated cognitive abilities and culture."],
  "advanced-2/2": ["기술만으로는 생태 위기를 해결할 수 없으며, 우리는 소비도 줄여야 한다.", "Technology alone cannot solve the ecological crisis, so we must also reduce consumption."],
  "advanced-2/3": ["동물 복지는 동물의 고통을 줄이려 하지만, 동물 권리는 동물 이용 자체에 이의를 제기한다.", "Animal welfare tries to reduce animal suffering, but animal rights challenges the use of animals itself."],
  "advanced-2/4": ["고대 그리스의 교육은 교사와 학생 사이의 긴밀한 관계에 기초했다.", "Education in ancient Greece was based on a close relationship between teachers and students."],
  "advanced-2/5": ["어린 시절 충분한 인정을 받지 못한 사람은 성인이 되어 인정을 지나치게 구할 수 있다.", "People who did not get enough approval as children may seek too much approval as adults."],
  "advanced-2/6": ["목표에 가까워질수록 사람과 동물은 더 많은 노력을 기울인다.", "As people and animals get closer to a goal, they put in more effort."],
  "advanced-2/7": ["이성적인 사람도 알아차리지 못한 감정 때문에 충동적으로 행동할 수 있다.", "Even reasoned people can act on impulse because of emotions they do not recognize."],
  "advanced-2/8": ["반복으로 형성된 사고 패턴은 우리가 정보를 빠르게 처리하고 결정을 내리도록 돕는다.", "Thought patterns formed by repetition help us process information and make decisions quickly."],
  "advanced-2/9": ["디지털 미디어 시대에 청소년은 사회에 참여하고 변화를 이끄는 혁신가가 될 수 있다.", "In the digital media age, young people can be innovators who participate in society and lead change."],
  "advanced-2/10": ["나무의 예절은 오래 살 수 있는 나무의 이상적인 형태와 성장 방식을 가리킨다.", "Tree etiquette refers to the ideal shape and growth pattern of trees that can live long."],
  "advanced-2/11": ["기술은 우리가 세계를 아는 방식에 영향을 주므로 인식론과 관련된다.", "Technology is related to epistemology because it affects the way we know the world."],
  "advanced-2/12": ["팬 편집자들은 정보를 찾을 때 유료 장벽이나 언어 차이 같은 어려움을 겪는다.", "Fan editors face difficulties such as paywalls and language differences when they search for information."],
  "advanced-3/1": ["자존감이 낮은 사람은 자신을 덜 긍정적이고 덜 일관되게 평가한다.", "People with low self-esteem rate themselves less positively and less consistently."],
  "advanced-3/2": ["문해력은 사회의 삶의 질과 연결되며 개인에게 힘과 자유를 준다.", "Literacy is connected to a society's quality of life and gives individuals power and freedom."],
  "advanced-3/3": ["문화적 자아관은 사람들이 장면의 무엇에 주목하는지에 영향을 준다.", "Cultural views of the self affect what people pay attention to in a scene."],
  "advanced-3/4": ["가격이 충분히 떨어지면 더 많은 사람이 시장에 참여하게 된다.", "When prices fall enough, more people come to participate in the market."],
  "advanced-3/5": ["역사가는 증거를 선택하고 해석하여 이해할 수 있는 이야기를 만든다.", "Historians select and interpret evidence to create a story that people can understand."],
  "advanced-3/6": ["사람들은 명성 있는 사람에게서 배우고 그 사람의 다른 선택까지 따라 한다.", "People learn from prestigious people and even copy their other choices."],
  "advanced-3/7": ["인간은 자동적인 감정 반응에 스스로 의미를 부여할 수 있다.", "Humans can give their own meaning to automatic emotional responses."],
  "advanced-3/8": ["대규모 관개는 메소포타미아에서 도시 국가와 정치 권력의 발전을 이끌었다.", "Large-scale irrigation led to the development of city-states and political power in Mesopotamia."],
  "advanced-3/9": ["교류는 사람들에게 더 많은 선택권을 주지만 기존 문화를 약화시킬 수 있다.", "Exchange gives people more choices, but it can weaken existing cultures."],
  "advanced-3/10": ["과학과 민주주의는 대안에 열려 있기 때문에 스스로 개선될 수 있다.", "Science and democracy can improve themselves because they are open to alternatives."],
  "advanced-3/11": ["생태계의 생산력은 영양분을 보유하고 다시 순환시키는 데 달려 있다.", "The productivity of an ecosystem depends on holding and recycling nutrients."],
  "advanced-3/12": ["리더가 정보를 공유하면 팀의 신뢰가 강화된다.", "When leaders share information, trust on the team becomes stronger."],
  "advanced-4/1": ["무기 공급자는 무기가 결국 어떻게 사용될지 통제할 수 없다.", "Weapon suppliers cannot control how their weapons will eventually be used."],
  "advanced-4/2": ["도매상은 소매상이 한 곳에서 다양한 상품을 공급받도록 돕는다.", "Wholesalers help retailers get a variety of products from one place."],
  "advanced-4/3": ["현실 검증은 정서적 자아 감각에 기대며 논리적 사고의 토대가 된다.", "Reality testing depends on an emotional sense of self and is the basis of logical thinking."],
  "advanced-4/4": ["다른 개체로부터 배우는 것은 동물이 생존에 필요한 행동을 효율적으로 익히게 한다.", "Learning from others lets animals acquire behaviours needed for survival efficiently."],
  "advanced-4/5": ["스포츠 업체는 고객을 기쁘게 하는 요소가 비용만큼 가치가 있는지 따져야 한다.", "Sports businesses should consider whether elements that delight customers are worth the cost."],
  "advanced-4/6": ["반례는 정의가 너무 넓거나 너무 좁은지를 보여 준다.", "Counterexamples show whether a definition is too broad or too narrow."],
  "advanced-4/7": ["말벌도 일화 기억과 비슷한 기억을 보이지만, 인간만이 그것을 말로 전할 수 있다.", "Wasps also show memories like episodic memory, but only humans can tell them in words."],
  "advanced-4/8": ["고령층의 필요에 맞추는 스포츠 조직이 고령화 시대에 성공할 것이다.", "Sports organizations that meet the needs of older people will succeed in an aging society."],
  "advanced-4/9": ["익숙한 1인분에 의존하면 예상보다 많은 열량을 먹을 수 있다.", "Relying on a familiar portion size can make us eat more calories than we expect."],
  "advanced-4/10": ["수행 상황에서의 결정은 수행자의 기술과 시간 제약에 따라 달라진다.", "Decisions in performance situations depend on the performer's skills and time limits."],
  "advanced-4/11": ["전자 소통은 소수 의견이 들리게 하여 집단의 결정을 개선할 수 있다.", "Electronic communication can improve group decisions by letting minority opinions be heard."],
  "advanced-4/12": ["본질주의와 달리 비본질주의는 기능에 따라 대상을 분류할 수 있다고 본다.", "Unlike essentialism, non-essentialism believes that objects can be classified by their function."],
  "advanced-5/1": ["녹색 소비자는 구매력을 이용해 지속 가능성을 추구한다.", "Green consumers use their purchasing power to pursue sustainability."],
  "advanced-5/2": ["반복만으로는 대개 장기적인 학습이 이루어지지 않는다.", "Repetition alone usually does not lead to long-term learning."],
  "advanced-5/3": ["백인 학생의 관행을 정상으로 보는 가정은 학교의 인종 불평등을 지속시킨다.", "The assumption that white students' practices are normal keeps racial inequality in schools."],
  "advanced-5/4": ["우리는 생태계를 이해하고 그 지식에 근거해 빠르게 대응해야 한다.", "We need to understand ecosystems and respond quickly based on that knowledge."],
  "advanced-5/5": ["디지털 형식은 불법 이용을 더 쉽게 만들어 출판사에 손실을 준다.", "Digital formats make illegal use easier and cause losses to publishers."],
  "advanced-5/6": ["디지털 사진은 소프트웨어가 해석해야 이미지가 되기 때문에 현실에서 더 멀어진다.", "Digital photos are further from reality because software must interpret them to make images."],
  "advanced-5/7": ["게이트키핑은 편집자가 독자가 접할 뉴스를 선택하는 과정이다.", "Gatekeeping is the process in which editors choose the news that readers see."],
  "advanced-5/8": ["일이 전문화되면서 같은 직업의 사람들은 길드 같은 조직을 만들었다.", "As work became specialized, people in the same job formed organizations like guilds."],
  "advanced-5/9": ["동물 연구는 의식을 관찰하지 않고도 행동을 연구할 수 있음을 보여 주었다.", "Animal research showed that behavior could be studied without observing consciousness."],
  "advanced-5/10": ["식물원은 도시 농업 연구를 지역사회와 연결할 수 있다.", "Botanic gardens can connect urban agriculture research with local communities."],
  "advanced-5/11": ["저임금 노동의 이익은 소수에게 집중되어 불평등을 심화시켰다.", "The profits from low-wage labor were concentrated in a few hands and deepened inequality."],
  "advanced-5/12": ["쉬는 날에는 사람들이 원하는 때에 자기 때문에 수면 유형이 드러난다.", "On free days, people sleep when they want, so their sleep types are revealed."],
  "advanced-6/1": ["해양 산성화는 해양 생물과 바다의 탄소 저장 기능을 해칠 수 있다.", "Ocean acidification can harm sea life and the ocean's ability to store carbon."],
  "advanced-6/2": ["언어 모델은 많은 텍스트를 학습하면서 매개 변수를 조정한다.", "Language models adjust their parameters while learning from a large amount of text."],
  "advanced-6/3": ["빠른 답장을 기대하면 우리는 느린 대화를 즐기는 능력을 잃을 수 있다.", "Expecting quick replies may make us lose the ability to enjoy slow conversations."],
  "advanced-6/4": ["마지막 기회 관광은 이해 당사자들의 협력과 장기적인 관리가 필요하다.", "Last chance tourism needs cooperation among stakeholders and long-term management."],
  "advanced-6/5": ["과일 가공 폐기물을 활용하면 환경 부담을 줄이고 새로운 가치를 만들 수 있다.", "Using fruit processing waste can reduce environmental burdens and create new value."],
  "advanced-6/6": ["기업은 졸업생이 전문 지식과 대인 관계 능력을 모두 갖추기를 기대한다.", "Companies expect graduates to have both professional knowledge and people skills."],
  "advanced-6/7": ["무역은 초기의 교환에서 시작해 현대 상업의 토대를 형성했다.", "Trade started from early exchange and formed the foundation of modern commerce."],
  "advanced-6/8": ["직원의 창업 가능성은 회사의 성장, 자신의 성과, 저축에 따라 달라진다.", "An employee's chance of starting a business depends on company growth, performance, and savings."],
  "advanced-6/9": ["사람들은 자신의 체내 시계를 기준으로 삼기 때문에 일상의 속도를 알맞게 느낀다.", "People feel their daily pace is right because they use their own internal clocks."],
  "advanced-6/10": ["세대는 같은 시기에 태어나 공통된 역사적 경험을 공유한 사람들로 형성된다.", "A generation is formed by people born at the same time who share historical experiences."],
  "advanced-6/11": ["인간 의식에 대한 연구는 동물의 의식을 이해하는 데 도움을 줄 수 있다.", "Research on human consciousness can help us understand consciousness in animals."],
  "advanced-6/12": ["유기화학은 일상생활을 설명하고 새로운 약을 개발하는 데 기초가 된다.", "Organic chemistry explains daily life and is the basis for developing new medicines."],
  "advanced-7/1": ["열린 대화로 다양한 생각을 결합하면 아이디어가 더 나은 결과로 이어진다.", "Combining different ideas through open conversation leads ideas to better results."],
  "advanced-7/2": ["안정적인 집단생활과 어미의 경험은 돌고래의 번식 성공을 높인다.", "Stable group life and mothers' experience increase dolphins' reproductive success."],
  "advanced-7/3": ["아기는 어른의 반응을 이끌어 내어 무슨 일이 일어나는지 알아낸다.", "Babies find out what happens by drawing out reactions from adults."],
  "advanced-7/4": ["비경합 자원은 무료일 때 가장 가치 있지만 시장은 값을 받아야 공급한다.", "Non-rival resources are most valuable when free, but markets supply them only for a price."],
  "advanced-7/5": ["회복탄력성은 위협에 대처하고 일상의 어려움을 해결하도록 돕는다.", "Resilience helps us deal with threats and solve problems in daily life."],
  "advanced-7/6": ["기후 변화는 간접적으로 드러나기 때문에 알아차리기 어렵다.", "Climate change is hard to notice because it shows up indirectly."],
  "advanced-7/7": ["시민은 과학이 억압이 아니라 해방에 쓰이도록 이끌 수 있다.", "Citizens can lead science to be used for freedom rather than oppression."],
  "advanced-7/8": ["동물 이미지는 사람들이 동물을 대하는 태도와 소비 습관을 바꿀 수 있다.", "Images of animals can change people's attitudes toward animals and their buying habits."],
  "advanced-7/9": ["산업 자본주의는 과시 소비를 대중의 소비문화로 확대했다.", "Industrial capitalism expanded conspicuous consumption into a mass consumer culture."],
  "advanced-7/10": ["능숙한 교사는 학생이 스스로 답을 찾도록 하여 독립성을 길러 준다.", "Skilled teachers build independence by letting students find answers by themselves."],
  "advanced-8/1": ["사람들은 자신의 정체성에 맞게 같은 풍자를 다르게 해석한다.", "People interpret the same satire differently according to their own identities."],
  "advanced-8/2": ["새는 굶주릴 위험을 줄이는 먹이 장소를 고를 수 있다.", "Birds can choose feeding places that reduce the risk of starving."],
  "advanced-8/3": ["재현 예술은 원래 대상이 주는 느낌을 되살리는 것을 목표로 한다.", "Representational art aims to bring back the feeling that the original object gives."],
  "advanced-8/4": ["일부 사람의 정확한 기억이 작화 현상을 부정하지는 않는다.", "Some people's accurate memories do not disprove the phenomenon of confabulation."],
  "advanced-8/5": ["침팬지는 수량을 더하고 비교하여 더 많은 먹이를 고를 수 있다.", "Chimpanzees can add and compare amounts to choose more food."],
  "advanced-8/6": ["자원 소모는 자기조절을 어렵게 할 수도 있고 쉽게 할 수도 있다.", "Resource depletion can make self-control either harder or easier."],
  "advanced-8/7": ["기억은 고정된 책이 아니라 넓게 분포된 역동적인 뇌 활동이다.", "Memory is not a fixed book but a dynamic brain activity spread widely."],
  "advanced-8/8": ["인간은 수용 능력을 늘렸지만 다른 종은 그 대가를 치렀다.", "Humans increased their carrying capacity, but other species paid the price."],
  "advanced-8/9": ["미래를 생각하면 사람들은 평판에 더 신경을 쓰고 더 도덕적으로 판단한다.", "Thinking about the future makes people care more about reputation and judge more morally."],
  "advanced-8/10": ["시험과 지능 검사로는 새로운 것을 배울 잠재력을 측정하기 어렵다.", "It is hard to measure the potential to learn new things with tests and IQ tests."],
  "advanced-9/1": ["이론적 정의는 초점을 분명히 하지만 중요한 쟁점을 빠뜨릴 수 있다.", "Theoretical definitions make the focus clear, but they can leave out important issues."],
  "advanced-9/2": ["인간 활동은 심해까지 영향을 미치며 심해가 회복하는 데는 오랜 시간이 걸린다.", "Human activities affect even the deep sea, and it takes a long time to recover."],
  "advanced-9/3": ["동물 감정에 대한 인간의 생각은 동물 복지에 영향을 준다.", "Human ideas about animal emotions affect animal welfare."],
  "advanced-9/4": ["사회과학에서는 다른 요인을 통제하기 어려워 실험이 제한된다.", "Experiments are limited in social science because it is hard to control other factors."],
  "advanced-9/5": ["항공사는 직원을 가장 큰 자산이라 하면서도 침체기에 감원한다.", "Airlines call employees their greatest asset but cut jobs during downturns."],
  "advanced-9/6": ["범죄 예측 치안은 과거 기록의 편향을 반복할 수 있어 신중하게 검증해야 한다.", "Predictive policing can repeat biases in past records, so it must be tested carefully."],
  "advanced-9/7": ["바다는 한계가 있으므로 우리는 바다가 작동하는 방식을 연구해야 한다.", "The ocean has limits, so we need to study how the ocean works."],
  "advanced-9/8": ["밈은 숙주에게 분명한 이익이 없어도 모방을 통해 퍼질 수 있다.", "Memes can spread through imitation even without a clear benefit to their hosts."],
  "advanced-9/9": ["고대 그리스의 검열은 공동선을 명분으로 반대자를 억누르는 수단이 되었다.", "Censorship in ancient Greece became a way to silence opponents in the name of the common good."],
  "advanced-9/10": ["과학적 이해는 교양의 중요한 일부이며 실제 문제 해결을 돕는다.", "Scientific understanding is an important part of being educated and helps solve real problems."],
  "advanced-10/1": ["성과 일지는 기억을 돕지만 호감에 따른 편향을 줄이지는 못한다.", "Performance diaries help memory, but they do not reduce bias from liking."],
  "advanced-10/2": ["창업가의 심리적 안녕은 정체성 사이의 경계가 강할 때 높아진다.", "Entrepreneurs' well-being is higher when the boundaries between their identities are strong."],
  "advanced-10/3": ["나이 든 뇌는 핵심을 기억하기 때문에 지혜를 얻을 수 있다.", "Older brains can gain wisdom because they remember the gist."],
  "advanced-10/4": ["양쪽 모두 이익을 얻는 해결책을 찾는 협상은 관계를 지켜 준다.", "Negotiation that finds solutions benefiting both sides protects relationships."],
  "advanced-10/5": ["매장 길 찾기 기술은 고객을 상품으로 안내해 구매를 유도할 수 있다.", "In-store navigation technology can guide customers to products and encourage purchases."],
  "advanced-10/6": ["공통 통화는 중앙은행이 모든 회원국에 책임을 질 때 효과적이다.", "A common currency works well when the central bank is responsible to all member countries."],
  "advanced-10/7": ["이누이트는 별과 함께 바람과 동물 같은 여러 단서를 이용해 길을 찾았다.", "The Inuit found their way by using stars together with other clues such as wind and animals."],
  "advanced-10/8": ["집단을 떠나는 것은 충돌을 피하고 더 높은 지위를 얻는 방법이 될 수 있다.", "Leaving a group can be a way to avoid conflict and gain higher status."],
  "advanced-10/9": ["기억은 떠올릴 때마다 재구성되기 때문에 왜곡될 수 있다.", "Memories can be distorted because they are reconstructed each time we recall them."],
  "advanced-10/10": ["유머와 웃음은 사회적 유대를 강화하기 때문에 발달했다.", "Humor and laughter developed because they strengthen social bonds."],
  "advanced-11/1": ["이 편지는 연구 출처를 밝히지 않은 것을 사과하고 해결책을 알리기 위해 쓰였다.", "This letter was written to apologize for not citing the research source and to explain the solution."],
  "advanced-11/2": ["엠마는 맥스를 잃을까 두려웠지만 맥스가 돌아오자 안도했다.", "Emma was afraid of losing Max, but she was relieved when he came back."],
  "advanced-11/3": ["좋은 과학 글은 필요한 전문 용어를 쓰되 쉬운 말로 설명한다.", "Good science writing uses necessary technical terms but explains them in simple words."],
  "advanced-11/4": ["고등 동물은 고정된 반응을 넘어 새로운 방식으로 대응할 수 있다.", "Higher animals can respond in new ways beyond fixed reactions."],
  "advanced-11/5": ["대학의 문화는 사회로 퍼지기 때문에 대학을 잘 운영하는 것이 중요하다.", "It is important to run universities well because their culture spreads to society."],
  "advanced-11/6": ["철학은 다른 학문이 답하지 못하는 근본적인 질문을 던진다.", "Philosophy asks the basic questions that other fields of knowledge cannot answer."],
  "advanced-11/7": ["관객이 어떤 배우를 따라갈지 고르기 때문에 저마다 다른 공연을 경험한다.", "Each audience member experiences a different show because they choose which actor to follow."],
  "advanced-11/8": ["Z세대는 베이비붐 세대보다 채식을 하는 비율이 더 높다.", "Generation Z has a higher rate of vegetarians than baby boomers."],
  "advanced-11/9": ["깁슨은 어려운 환경에서 시작했지만 윔블던에서 우승하고 명예의 전당에 올랐다.", "Gibson started in a difficult environment but won Wimbledon and entered the Hall of Fame."],
  "advanced-11/10": ["이 행사는 참가자들이 염색 작품을 만들며 어린이병원에 기부하도록 초대한다.", "This event invites participants to make dyed works while donating to a children's hospital."],
  "advanced-11/11": ["이 활동들은 좁은 공간에서도 식물을 기르는 방법을 가르친다.", "These activities teach ways to grow plants even in small spaces."],
  "advanced-11/12": ["아버지는 일을 통해 자녀의 생존에 간접적으로 기여할 수 있다.", "Fathers can contribute indirectly to their children's survival through their work."],
  "advanced-11/13": ["내면 연기는 실제 감정을 바꾸기 때문에 더 진실한 반응으로 이어진다.", "Deep acting leads to more honest reactions because it changes real feelings."],
  "advanced-11/14": ["실패는 우리가 잘못할 수 있음을 깨닫게 하여 선함에 기여한다.", "Failure contributes to goodness by making us realize that we can do wrong."],
  "advanced-11/15": ["보안은 사용자 교육보다 안전한 기본 설계에 의존해야 한다.", "Security should depend on safe default designs rather than user education."],
  "advanced-11/16": ["예술과 과학은 공통된 사고 과정을 공유한다.", "Art and science share common thinking processes."],
  "advanced-11/17": ["뉴턴은 천체의 움직임을 예측할 수 있다면 자신의 설명이 충분하다고 보았다.", "Newton thought his explanation was enough if it could predict the movements of planets."],
  "advanced-11/18": ["나쁜 세균은 면역 체계가 약해진 틈을 타 몸에 들어온다.", "Bad bacteria enter the body when the immune system becomes weak."],
  "advanced-11/19": ["풍미는 개인의 기억을 불러내고 민족 집단을 하나로 연결한다.", "Flavors bring back personal memories and connect ethnic groups together."],
  "advanced-11/20": ["고등교육이 확대되면서 어느 대학에 다니는지가 지위를 구별하게 되었다.", "As higher education expanded, which university people attend came to mark their status."],
  "advanced-11/21": ["우리는 하나의 지구를 공유하므로 서로 협력하고 평화롭게 살아야 한다.", "We share one Earth, so we should cooperate and live together in peace."],
  "advanced-11/22": ["MZ세대는 시험이 아닌 문화와 우정 때문에 언어를 배운다.", "The MZ generation learns languages because of culture and friendship, not tests."],
  "advanced-11/23": ["언어는 정보를 범주로 묶어 의사소통을 가능하게 한다.", "Language makes communication possible by grouping information into categories."],
  "advanced-11/24": ["과장된 신호는 도움이 될 수 있지만 능력에 대한 거짓 신호는 거의 성공하지 못한다.", "Exaggerated signals can help, but false signals about ability rarely succeed."],
  "advanced-11/25": ["이웃을 위한 작은 친절은 공동체 의식을 만든다.", "Small acts of kindness for neighbors create a sense of community."],
  "advanced-12/1": ["이 편지는 졸업식 장소를 제공할 수 없다고 알리면서 계속 협력하겠다고 약속한다.", "This letter says the place cannot host the graduation but promises to keep supporting the university."],
  "advanced-12/2": ["그는 자신의 복무를 인정해 준 진심 어린 친절에 깊이 감동했다.", "He was deeply moved by the sincere kindness that recognized his service."],
  "advanced-12/3": ["도움을 청할 때는 상대의 사정을 존중하고 거절할 여지를 남겨야 한다.", "When asking for help, respect the other person's situation and leave room to say no."],
  "advanced-12/4": ["빅시드 마케팅은 처음부터 많은 사람에게 메시지를 보낸다.", "Big-seed marketing sends a message to many people from the start."],
  "advanced-12/5": ["눈맞춤은 미소가 진실한지 판단하는 데 도움을 준다.", "Eye contact helps us judge whether a smile is sincere."],
  "advanced-12/6": ["다문화 도시계획의 이상은 현실에서 완전히 실현되지 못했다.", "The ideals of multicultural planning have not been fully realized in reality."],
  "advanced-12/7": ["과학자는 과제에 따라 집중과 자유로운 탐색을 유연하게 바꾸어야 한다.", "Scientists should flexibly switch between focus and free exploration depending on the task."],
  "advanced-12/8": ["대부분의 박물관은 2019년보다 방문객이 줄었다.", "Most museums had fewer visitors than in 2019."],
  "advanced-12/9": ["마리 데일리는 장벽을 넘어 박사 학위를 받고 다음 세대의 교육을 도왔다.", "Marie Daly overcame barriers to earn a doctorate and helped educate the next generation."],
  "advanced-12/10": ["모터가 돌 때 설정 버튼을 누르거나 표시등이 깜빡일 때 전원을 끄면 안 된다.", "Do not press the setting button while the motor turns or turn off the power while the light blinks."],
  "advanced-12/11": ["25명이 넘는 단체는 이메일로 참여 가능 여부를 문의해야 한다.", "Groups of more than 25 people should send an email to ask if they can join."],
  "advanced-12/12": ["목록 작성은 미래에도 자료를 쉽게 찾을 수 있게 하기 위한 것이다.", "Making a catalog is meant to make materials easy to find in the future."],
  "advanced-12/13": ["동물은 포식 위험에 따라 번식 방식을 바꾼다.", "Animals change the way they reproduce depending on the risk of predators."],
  "advanced-12/14": ["사람들은 유능해 보이는 출처의 잘못된 정보에 더 쉽게 동조한다.", "People more easily conform to false information from sources that seem competent."],
  "advanced-12/15": ["동물은 사회적 상호 작용을 통해 음식 선호를 다음 세대에 전할 수 있다.", "Animals can pass food preferences to the next generation through social interaction."],
  "advanced-12/16": ["말은 직접 경험하지 않아도 우리의 감정과 행동을 바꿀 수 있다.", "Words can change our feelings and behavior even without direct experience."],
  "advanced-12/17": ["온라인 친구 관계는 청소년이 사회적 정체성을 기르도록 돕는다.", "Online friendships help teenagers develop their social identities."],
  "advanced-12/18": ["웃음은 집단의 감정을 맞추고 사람들의 행동에 영향을 준다.", "Laughter matches the feelings of a group and influences how people behave."],
  "advanced-12/19": ["잡음은 메시지를 온전히 전달하기 어렵게 만든다.", "Noise makes it hard to deliver a message completely."],
  "advanced-12/20": ["한 사람 안에는 여러 자아가 있으며 상황에 따라 다른 자아가 드러난다.", "There are many selves in one person, and different selves appear in different situations."],
  "advanced-12/21": ["교사의 말은 교실 안의 관계와 정체성을 만든다.", "Teachers' words create relationships and identities in the classroom."],
  "advanced-12/22": ["과학적 설명은 실험에서 얻은 증거로 검증해야 한다.", "Scientific explanations should be tested with evidence from experiments."],
  "advanced-12/23": ["에너지 전환은 새로운 물리적 설비가 필요해 천천히 일어난다.", "Energy transitions happen slowly because they need new physical facilities."],
  "advanced-12/24": ["미각은 타고나지만 경험을 통해 바뀔 수 있다.", "Our sense of taste is inborn, but it can change through experience."],
  "advanced-12/25": ["효과적인 가르침은 아이의 관심을 이해하는 데서 시작된다.", "Effective teaching starts with understanding a child's interests."],
  "advanced-13/1": ["이 편지는 베일리에게 음악 교사 연수회에서 강연해 달라고 초청한다.", "This letter invites Bailey to give a talk at the music teachers' workshop."],
  "advanced-13/2": ["벤은 긴장했지만 홈런을 친 뒤 기쁨을 느꼈다.", "Ben was nervous, but he felt joy after he hit a home run."],
  "advanced-13/3": ["위험 정보는 숫자로 주어야 환자가 정확히 판단할 수 있다.", "Risk information should be given in numbers so that patients can judge correctly."],
  "advanced-13/4": ["위대한 기업은 이익을 넘어서는 목적과 핵심 가치를 지닌다.", "Great companies have a purpose and core values beyond profit."],
  "advanced-13/5": ["알맞은 도구가 있으면 어린아이도 어려운 개념을 배울 수 있다.", "Young children can learn difficult concepts if they have the right tools."],
  "advanced-13/6": ["교사는 디지털 기술을 활용해 학생의 언어 능력을 높여야 한다.", "Teachers should use digital technology to improve students' language skills."],
  "advanced-13/7": ["기업은 기술을 도입하면서도 핵심 정체성을 지켜야 한다.", "Companies should keep their core identity while adopting technology."],
  "advanced-13/8": ["2022년에는 일곱 나라 모두 비율이 10%를 넘었다.", "In 2022, the rates of all seven countries were over 10 percent."],
  "advanced-13/9": ["앤더슨은 첫 시도에 실패했지만 다시 도전해 대서양 횡단에 성공했다.", "Anderson failed on his first try, but he tried again and crossed the Atlantic."],
  "advanced-13/10": ["이 안내문은 구조된 코끼리를 돌볼 자원봉사자를 모집한다.", "This notice is looking for volunteers to care for rescued elephants."],
  "advanced-13/11": ["각 층이 다른 역할을 하기 때문에 재료의 순서가 중요하다.", "The order of the materials is important because each layer has a different role."],
  "advanced-13/12": ["연관 가치는 자기소개에서 자신의 인지도를 높여 준다.", "Associated value raises your profile when you introduce yourself."],
  "advanced-13/13": ["지식의 한계를 깨달으면 겸손해지고 배움의 기쁨을 느낄 수 있다.", "Realizing the limits of our knowledge makes us humble and lets us feel the joy of learning."],
  "advanced-13/14": ["비합리적인 행동은 장기적인 결과를 무시하게 만든다.", "Irrational behavior makes us ignore long-term results."],
  "advanced-13/15": ["이유를 제시할 의무와 그 이유가 받아들여지는지는 별개의 문제다.", "The duty to give reasons is separate from whether those reasons are accepted."],
  "advanced-13/16": ["인터넷은 기존 매체가 다루지 않는 사람들의 이야기를 전한다.", "The internet shares the stories of people that traditional media do not cover."],
  "advanced-13/17": ["모든 본능에 생존 가치가 있다고 일반화할 수는 없다.", "We cannot generalize that every instinct has survival value."],
  "advanced-13/18": ["실시간 토론은 학생들이 함께 결정을 내리는 데 유리하다.", "Real-time discussion is useful for students to make decisions together."],
  "advanced-13/19": ["자아의 변화는 감정의 영향을 받기 때문에 매끄럽지 않다.", "Changes in the self are not smooth because they are affected by emotions."],
  "advanced-13/20": ["기기를 가지고 다니기 때문에 기술 사용 습관은 어디서든 맥락을 가진다.", "Technology habits have a context anywhere because we carry our devices with us."],
  "advanced-13/21": ["소농의 빚은 농민이 지주에게 종속되는 관계로 이어졌다.", "Small farmers' debts led to a relationship in which farmers depended on landlords."],
  "advanced-13/22": ["사람들은 의식적으로 생각하지 않고도 즉시 특성을 추론한다.", "People infer traits immediately without thinking consciously."],
  "advanced-13/23": ["서구 투자자들은 아시아에 대한 지식이 부족해 위기에 과잉 반응했다.", "Western investors overreacted to the crisis because they lacked knowledge about Asia."],
  "advanced-13/24": ["명확한 고지는 소비자가 원하지 않는 비용을 피하도록 돕는다.", "Clear notice helps consumers avoid costs that they do not want."],
  "advanced-13/25": ["관점을 바꾸면 같은 상황에서도 삶이 달라질 수 있다.", "Changing your point of view can change your life even in the same situation."]
} : null;


function questionsFor(passage,key) {
  if (advancedQuizzes) {
    const [originalIndex, questions] = advancedQuizzes[key];
    const sentencePrompt = '다음 문장의 뜻으로 가장 적절한 것은? ';
    return questions.map(([question,...choices],number) => {
      const quoted = question.startsWith(sentencePrompt);
      return {
        prompt: (number + 1) + '. ' + ['어휘','문장 이해','주제 파악'][number] + ' · ' + (quoted ? sentencePrompt.trim() : question),
        quote: quoted ? question.slice(sentencePrompt.length) : undefined,
        choices,
        originalOffset: originalIndex + number
      };
    });
  }
  const authored = readingLevel === 'beginner' && authoredReadingQuestions.get(key);
  if (authored) return authored;
  const {rows,overlap} = passageQuestionRows(passage);
  const ranked = [...rows].sort((a,b) => b.topicScore - a.topicScore);
  const topic = ranked[0];
  const details = rows.filter(row => row.korean !== topic.korean && !row.central)
    .sort((a,b) => overlap(b,topic) - overlap(a,topic)
      || Math.abs(a.korean.length - topic.korean.length) - Math.abs(b.korean.length - topic.korean.length));
  const options = [...new Set([...details,...ranked.filter(row => row.korean !== topic.korean)].map(row => row.korean))].slice(0,4);
  const topicQuestion = {
    choices:[topic.korean,...options],
    explanation:'이 선택지는 글에서 되풀이되는 핵심을 아우릅니다. 다른 보기가 글 전체의 요점인지, 이를 풀어 설명한 사례나 세부 사항인지 구별하세요.'
  };

  const pairs = [];
  for (const quote of rows) {
    if (quote.index === topic.index || quote.index === 0 || quote.korean.length < 17) continue;
    for (const claim of rows) {
      const distance = Math.abs(claim.index - quote.index);
      if (!distance || distance > 4 || claim.korean === quote.korean || claim.korean === topic.korean
          || claim.dependent || claim.korean.length < 20) continue;
      const shared = overlap(quote,claim);
      const explicitExample = /^(?:for example|for instance|imagine|think of|suppose|picture)\b/i.test(quote.english);
      const explainedAfter = /^(?:this|that|these (?:examples?|results?|cases?)|the example)\s+(?:shows?|means?|suggests?|helps? explain|illustrates?)\b/i.test(claim.english);
      const clarifiesClaim = explicitExample && claim.index < quote.index && distance <= 2 && !claim.scene;
      const explainsExample = explainedAfter && claim.index > quote.index && distance === 1;
      if (!(clarifiesClaim || explainsExample) || shared < 1) continue;
      pairs.push({quote,claim,score:shared * 4 + (distance === 1 ? 4 : 2)
        + (quote.example || quote.scene ? 5 : 0) + (claim.central ? 5 : 0)
        + Math.min(4,overlap(claim,topic) * 2) + (claim.index < quote.index ? 1 : 0)
        - (claim.scene ? 4 : 0) - (quote.central ? 4 : 0)});
    }
  }
  const pair = pairs.sort((a,b) => b.score - a.score)[0];
  if (pair) {
    const {quote,claim} = pair;
    const nearby = rows.filter(row => row.korean !== quote.korean && row.korean !== claim.korean
      && row.korean !== topic.korean && overlap(quote,row) < Math.max(2,overlap(quote,claim)))
      .sort((a,b) => overlap(claim,b) - overlap(claim,a) || Math.abs(b.index - quote.index) - Math.abs(a.index - quote.index));
    const alternatives = [...new Set([...nearby,...details].filter(row =>
      row.korean !== quote.korean && row.korean !== claim.korean && row.korean !== topic.korean)
      .map(row => row.korean))].slice(0,4);
    if (alternatives.length === 4) {
      return [topicQuestion,{
        quote:quote.english,
        prompt:'2. 다음 문장이 앞뒤 내용과 연결될 때 가장 직접적으로 보여 주는 것은?',
        choices:[claim.korean,...alternatives],
        explanation:'인용문이 나오는 부분을 앞뒤와 함께 읽으면 다음 내용과 연결돼요. ' + claim.korean
      }];
    }
  }

  for (const rule of inferencePatterns) {
    const quote = rows.find(row => row.index > 0 && row.index !== topic.index && rule.pattern.test(row.english));
    if (quote) return [topicQuestion,{quote:quote.english,choices:rule.choices,explanation:rule.explanation}];
  }

  const quote = rows.filter(row => row.index > 0 && row.index < rows.length - 1 && row.index !== topic.index)
    .sort((a,b) => overlap(b,topic) - overlap(a,topic))[0] || rows[0];
  return [topicQuestion,{
    quote:quote.english,
    choices:[
      '이 문장은 글의 중심 생각이 구체적인 상황에서 어떻게 나타나는지 이해하는 단서를 준다.',
      '이 문장은 글의 중심 생각이 성립하지 않는 예외를 제시해 그 생각을 반박한다.',
      '이 문장은 앞에 나온 설명의 정확한 수치나 빈도를 계산하여 비교한다.',
      '이 문장은 앞에 나온 상황이 우연이었으므로 다른 경우에는 적용할 수 없다고 결론짓는다.',
      '이 문장은 글쓴이의 생각을 잠시 유보하고 독자가 별개의 문제를 생각하게 한다.'
    ],
    explanation:'인용문을 글의 앞뒤와 함께 읽으면 중심 내용을 구체적으로 이해할 수 있어요. 인용한 문장의 상황이 글 전체와 어떻게 연결되는지 살펴보세요.'
  }];
}

const writingGrammar = [
  {name:'관계대명사 who', pattern:/\b(?:person|people|student|students|friend|friends|child|children|reader|readers|someone|anyone|worker|workers|parent|teacher|writer|artist|scientist)s?\s+who\b/i,
    tip:'사람을 꾸미는 who절을 명사 바로 뒤에 두고, who 뒤 동사의 수를 앞 명사에 맞추세요.'},
  {name:'관계대명사 that 또는 which', pattern:/\b(?:thing|things|book|books|way|ways|work|task|job|idea|ideas|word|words|story|stories|tool|tools|place|rule|rules|change|changes|device|form|forms|examples?|plants?|objects?|information|a machine|the machine|something)\s+(?:that|which)\b/i,
    tip:'사물을 꾸미는 that·which절을 명사 바로 뒤에 두세요.'},
  {name:'수동태 be + 과거분사', pattern:/\b(?:be|am|is|are|was|were|been|being)\s+(?:cleaned|made|used|built|written|called|seen|given|found|checked|designed|shared|taken|shown|chosen|allowed|removed|accepted|created|taught|changed|sold|saved|cut|read|replaced|put|needed|sent|protected)\b/i,
    tip:'동작을 받는 대상을 주어로 쓰고 be동사 + 과거분사로 표현하세요.'},
  {name:'전치사 뒤의 동명사', pattern:/\b(?:about|after|by|for|from|of|without|instead of|before|in)\s+(?!(?:some|any|no|every)thing\b|thing\b|morning\b|evening\b|spring\b|king\b|ceiling\b|during\b)[a-z]{2,}ing\b/i,
    tip:'전치사 뒤에 동사가 올 때는 -ing 형태(동명사)로 바꾸세요.'},
  {name:'목적을 나타내는 to부정사', pattern:/\b(?:in order to|(?:use|uses|used|using|help|helps|share|shares|shared|need|needs|save|saves|saved|start|starts|started)\b[^,.!?;]{3,58}\bto)\s+[a-z]+/i,
    tip:'"~하기 위해"는 to + 동사원형으로 표현하세요.'},
  {name:'동사의 목적어로 쓰는 to부정사', pattern:/\b(?:want|wants|wanted|hope|hopes|decide|decides|decided|plan|plans|planned|try|tries|tried|learn|learns|learned|offer|offers|offered)\s+to\s+[a-z]+/i,
    tip:'want·decide·try 같은 동사 뒤에는 to + 동사원형을 목적어로 쓰세요.'},
  {name:'의무를 나타내는 have to', pattern:/\b(?:have|has|had)\s+to\s+[a-z]+/i,
    tip:'"~해야 한다"는 have to·has to + 동사원형으로 쓰고, 주어에 맞게 have/has를 고르세요.'},
  {name:'조건을 나타내는 if절', pattern:/(?:^|[,;]\s*|\s)(?:if)\s+(?:a|an|the|we|you|they|it|people|someone|students|that|this)\b/i,
    tip:'조건은 if + 주어 + 동사로 쓰고, 미래 의미라도 if절에는 현재시제를 쓰세요.'},
  {name:'시간을 나타내는 when·before·after절', pattern:/\b(?:when|before|after|once|whenever|while)\s+(?:a|the|i|you|he|she|we|they|it|people|someone|students)\b/i,
    tip:'시간을 나타내는 접속사 뒤에 주어와 동사를 갖춘 절을 쓰세요.'},
  {name:'비교급 + than', pattern:/\b(?:more|less|fewer|better|worse|easier|harder|larger|smaller|longer|shorter|faster|slower)\b[^,.!?;]{0,36}\bthan\b/i,
    tip:'비교급(-er 또는 more ~) 뒤에 than으로 비교 대상을 쓰세요.'},
  {name:'양보를 나타내는 although·even though', pattern:/\b(?:although|even though|though|even if)\b/i,
    tip:'"~이지만, ~이더라도"는 although·even though·even if절로 쓰세요.'},
  {name:'이유를 나타내는 because절', pattern:/\bbecause\s+(?!of\b)[a-z]+/i,
    tip:'because 뒤에는 주어와 동사를 갖춘 절을 쓰세요.'},
  {name:'의문사가 이끄는 간접의문문', pattern:/\b(?:know|knows|knew|learn|learns|understand|understands|see|ask|asks|asked|notice|notices|decide|decides|wonder|wonders|show|shows|explain|explains)\b[^,.!?;]{0,18}\b(?:how|why|what|when|where|whether|which)\s+(?:the|a|it|he|she|i|we|you|they|people|a student)\b/i,
    tip:'간접의문문은 의문사 + 주어 + 동사 순서예요. 의문문 어순으로 쓰지 않도록 주의하세요.'},
  {name:'현재완료 have·has + 과거분사', pattern:/\b(?:have|has)\s+(?:(?:already|just|never|often|recently|long)\s+)?(?:been|changed|made|seen|found|learned|learnt|used|finished|done|become|given|shown|taken|heard|grown|improved|developed)\b/i,
    tip:'과거부터 지금까지 이어지는 일은 have·has + 과거분사로 쓰세요.'},
  {name:'동명사를 문장의 주어로 쓰기', pattern:/^(?:Learning|Reading|Watching|Thinking|Knowing|Writing|Making|Doing|Living|Looking|Trying|Working|Using|Sharing|Listening|Being|Taking|Understanding|Choosing|Seeing|Finding|Moving|Giving|Spending|Walking|Studying|Playing|Practicing|Accepting)\s+[^,]+/i,
    tip:'-ing로 시작하는 동명사구 전체가 주어예요. 동명사 주어는 단수로 취급하세요.'},
  {name:'조동사 can 또는 could + 동사원형', pattern:/\b(?:can|could)\s+(?:(?:also|still|sometimes|often|even|not)\s+)?[a-z]+/i,
    tip:'can·could 뒤에는 항상 동사원형을 쓰세요.'},
  {name:'that절을 목적어로 쓰기', pattern:/\b(?:think|thinks|thought|say|says|said|believe|believes|believed|notice|notices|show|shows|suggest|suggests|find|finds|found|learn|learns|learned|see|sees|saw|know|knows)\s+that\s+[a-z]+/i,
    tip:'think·know·show 등의 목적어로 that + 주어 + 동사 절을 쓰세요.'},
  {name:'등위접속사 but으로 두 생각 연결하기', pattern:/,\s+but\s+[a-z]+/i,
    tip:'but 앞뒤에 각각 주어와 동사를 갖춘 두 절을 쓰세요.'},
  {name:'There is·are로 존재 표현하기', pattern:/\bthere\s+(?:is|are|was|were)\b/i,
    tip:'"~이 있다"는 There is·are로 쓰고, 뒤에 오는 명사의 수에 be동사를 맞추세요.'},
  {name:'be동사 뒤의 형용사', pattern:/\b(?:am|is|are|was|were|be)\s+(?:(?:very|quite|often|still|not)\s+)?(?:important|helpful|useful|different|difficult|easy|hard|simple|clear|ready|possible|necessary|special|better|similar|common|close|open|safe|strong|happy|good|bad|small)\b/i,
    tip:'주어의 상태는 be동사 + 형용사로 표현하세요.'},
  {name:'부정문 do·does·did + not', pattern:/\b(?:do not|does not|did not|don't|doesn't|didn't)\b/i,
    tip:'일반동사 부정문은 do·does·did + not + 동사원형으로 쓰세요.'},
  {name:'시간을 더하는 전치사구', pattern:/\b(?:at night|in the morning|after school|in the past|over time|at first|for a long time|during [a-z ]+)\b/i,
    tip:'시간을 나타내는 전치사구는 보통 문장 끝이나 맨 앞에 두세요.'},
  {name:'and로 두 동작 연결하기', pattern:/\band\s+(?:then\s+)?(?:make|makes|move|moves|help|helps|save|saves|follow|follows|return|returns|share|shares|build|builds|learn|learns|use|uses|give|gives|take|takes|form|forms|protect|protects|read|reads|write|writes|pull|pulls|push|pushes)\b/i,
    tip:'and로 연결한 두 동사의 시제와 형태를 같은 주어에 맞추세요.'}
];
const basicWritingRule = {name:'주어와 동사로 문장 만들기', tip:'우리말에서 주어와 동사를 먼저 찾아 영어 어순(주어 + 동사 + 나머지)으로 배열하세요.'};

function writingFor(passage) {
  const family = rule => rule.name.startsWith('관계대명사') ? '관계대명사' : rule.name;
  const rows = passage.sentences.map(([english,korean],index) => {
    const words = english.split(/\s+/).length;
    return {english,korean,index,words,matches:writingGrammar.filter(rule => rule.pattern.test(english))};
  }).filter(row => row.korean && row.korean.trim() && row.words >= 4);
  // Beginners: favour sentences of 7-18 words; a sentence that shows several grammar points ranks a little higher.
  const fit = row => Math.abs(Math.min(Math.max(row.words,7),18) - row.words) * 2 + (row.words > 25 ? 40 : 0) - Math.min(row.matches.length,3);
  const chosen = [];
  const usedSentences = new Set();
  const usedFamilies = new Set();
  const take = (row,rule) => {
    usedSentences.add(row.index);
    usedFamilies.add(family(rule));
    chosen.push({row,rule});
  };
  // 1) one sentence per grammar point, each grammar point and each sentence used once
  for (const allowRepeatFamily of [false,true]) {
    for (const rule of writingGrammar) {
      if (chosen.length >= 3) break;
      if (!allowRepeatFamily && usedFamilies.has(family(rule))) continue;
      const best = rows.filter(row => !usedSentences.has(row.index) && row.matches.includes(rule))
        .sort((a,b) => fit(a) - fit(b) || a.index - b.index)[0];
      if (best && fit(best) < 40) take(best,rule);
    }
  }
  // 2) passages with few grammar points: use the remaining best-sized sentences
  rows.filter(row => !usedSentences.has(row.index)).sort((a,b) => fit(a) - fit(b) || a.index - b.index)
    .slice(0,Math.max(0,3 - chosen.length)).forEach(row => take(row,row.matches[0] || basicWritingRule));
  return chosen.sort((a,b) => a.row.index - b.row.index).map(({row,rule}) => {
    const focus = rule.pattern ? (row.english.match(rule.pattern)?.[0] || '').trim().replace(/^[,;]\s*/,'') : '';
    return {
      name:rule.name,
      prompt:row.korean,
      words:row.english.split(/\s+/).map(word => word.replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g,'')).filter(Boolean),
      answer:row.english,
      check:(focus ? '핵심 표현 · ' + focus + ' — ' : '') + rule.tip,
      sentenceNumber:row.index + 1,
      draftKey:'s' + (row.index + 1)
    };
  });
}

function renderQuiz(passage,key) {
  const form = byId('quiz');
  form.previousElementSibling.textContent = advancedQuizzes ? '객관식 3문제 · 3지선다' : '객관식 2문제 · 5지선다';
  const questions = questionsFor(passage,key);
  const indexInLibrary = Math.max(0,passages.indexOf(key));
  const questionLabels = [
    '1. 이 글의 주제로 가장 알맞은 것은?',
    '2. 다음 문장이 글에서 전달하는 의미로 가장 알맞은 것은?'
  ];
  const prompts = questions.map(({quote,choices,prompt,originalOffset},index) => {
    const field = element('fieldset','question');
    field.append(element('legend','',prompt || questionLabels[index]));
    if (quote) {
      const reference = element('blockquote','hint',quote);
      reference.lang = 'en';
      field.append(reference);
    }
    const correctPosition = (indexInLibrary + index * 2) % choices.length;
    const order = choices.map((_,offset) => (offset + (originalOffset ?? (choices.length - correctPosition))) % choices.length);
    order.forEach((choice,offset) => {
      const label = element('label','choice');
      label.dataset.choice = String(choice);
      label.dataset.number = String(offset + 1);
      const input = element('input');
      input.type = 'radio';
      input.name = 'answer-' + index;
      input.value = String(choice);
      input.required = true;
      label.append(input,element('span','',String(offset + 1) + '. ' + choices[choice]));
      field.append(label);
    });
    return field;
  });
  const submit = element('button','primary','객관식 채점');
  const result = element('div','result');
  result.setAttribute('aria-live','polite');
  replace(form,...prompts,submit,result);
  form.onsubmit = event => {
    event.preventDefault();
    const answers = new FormData(form);
    if (questions.some((_,index) => !answers.has('answer-' + index))) return;
    const correct = questions.map((_,index) => answers.get('answer-' + index) === '0');
    const entry = record(key);
    (entry.comprehension ||= []).push({correct,at:new Date().toISOString()});
    updateRecord(key,entry);
    const retry = element('button','','다시 풀기');
    retry.type = 'button';
    retry.onclick = () => {
      renderQuiz(passage,key);
      form.querySelector('input').focus();
    };
    // 채점 후 각 문제에서 정답 보기를 초록색으로, 고른 오답을 빨간색으로 표시해요.
    const feedback = questions.flatMap(({choices,explanation},index) => {
      let answerNumber = '';
      prompts[index].querySelectorAll('label.choice').forEach(label => {
        const isAnswer = label.dataset.choice === '0';
        const picked = label.querySelector('input').checked;
        if (isAnswer) {
          answerNumber = label.dataset.number;
          label.style.cssText = 'background:#e3f4e8;border-radius:8px;font-weight:700;color:#14532d';
          label.append(element('span','',' ✓ 정답'));
        } else if (picked) {
          label.style.cssText = 'background:#fde8e8;border-radius:8px;color:#9b1c1c;text-decoration:line-through';
          label.append(element('span','',' ✗ 내가 고른 답'));
        }
      });
      return [
        element('p','',String(index + 1) + '번 ' + (correct[index] ? '✓ 정답' : '✗ 오답 · 정답은 ' + answerNumber + '번 「' + choices[0] + '」')),
        ...(explanation ? [element('p','hint',explanation)] : [])
      ];
    });
    replace(result,element('strong','',formatScore({correct})),...feedback,retry);
    prompts.forEach(field => { field.disabled = true; });
    submit.disabled = true;
  };
}

function renderWritten(passage,key) {
  const entries = writingFor(passage);
  const topic = advancedTopics && advancedTopics[key];
  const firstNumber = advancedQuizzes ? 4 : 3;
  const total = entries.length + (topic ? 1 : 0);
  const tasks = entries.map((task,index) => {
    const {name,prompt,words,answer,check,sentenceNumber} = task;
    const number = index + firstNumber;
    const wrapper = element('div','question written-question');
    const label = element('p','',number + '. ' + prompt);
    label.style.fontWeight = '700';
    const grammar = element('p','hint','사용할 문법 · ' + name);
    const wordBank = element('p','hint','본문 ' + sentenceNumber + '번째 문장 · 쓸 단어 · ' + [...words].sort((a,b) => a.localeCompare(b,'en')).join(' · '));
    wrapper.append(label,grammar,wordBank,...answerBlanks(answer,passage,check));
    return wrapper;
  });
  if (topic) {
    const [korean,english] = topic;
    const wrapper = element('div','question written-question');
    const label = element('p','',(firstNumber + entries.length) + '. 이 글의 주제를 영어로 쓰세요. ' + korean);
    label.style.fontWeight = '700';
    const kind = element('p','hint','주제문 영작');
    const words = english.match(/[A-Za-z0-9]+(?:['’\-][A-Za-z0-9]+)*/g);
    const wordBank = element('p','hint','쓸 단어 · ' + [...words].sort((a,b) => a.localeCompare(b,'en')).join(' · '));
    wrapper.append(label,kind,wordBank,...answerBlanks(english,passage,'글 전체의 중심 내용을 한 문장으로 정리한 문장이에요.'));
    tasks.push(wrapper);
  }
  replace(byId('written'),element('h2','','주관식 ' + total + '문제 · 영작'),...tasks);
}

// One underline per word of the model answer; punctuation is printed. Tapping a blank shows and pronounces that word.
function answerBlanks(answer,passage,check) {
  const local = new Map(passage.words.map(word => [vocabularyKey(word[0]),word]));
  const line = element('div','answer-line');
  line.lang = 'en';
  const blanks = [];
  for (const [token] of answer.matchAll(/[A-Za-z0-9]+(?:['’\-][A-Za-z0-9]+)*|[^\sA-Za-z0-9]+/g)) {
    if (!/[A-Za-z0-9]/.test(token)) {
      line.append(element('span','punct',token));
      continue;
    }
    const blank = element('button','blank',token);
    blank.type = 'button';
    blank.style.minWidth = Math.max(3,token.length + 1) + 'ch';
    blank.setAttribute('aria-label',(blanks.length + 1) + '번째 단어 보기');
    blank.onclick = () => {
      if (!blank.classList.contains('shown')) {
        blank.classList.add('shown');
        blank.removeAttribute('aria-label');
      }
      speak(lookupWord(token,local)[2],token);
    };
    blanks.push(blank);
    line.append(blank);
  }
  const count = element('p','hint','정답 ' + blanks.length + '단어 · 밑줄을 누르면 단어가 하나씩 나와요.');
  const all = element('button','','정답 모두 보기');
  all.type = 'button';
  all.onclick = () => blanks.forEach(blank => { blank.classList.add('shown'); blank.removeAttribute('aria-label'); });
  const hide = element('button','','다시 가리기');
  hide.type = 'button';
  hide.onclick = () => blanks.forEach((blank,index) => {
    blank.classList.remove('shown');
    blank.setAttribute('aria-label',(index + 1) + '번째 단어 보기');
  });
  const actions = element('div','answer-actions');
  actions.append(all,hide);
  return [count,line,actions,element('p','hint',check)];
}

// 단어장은 이 기기(localStorage)에 저장하고, 로그인한 학생은 account.js 가 서버와 동기화해요.
// 화면 위 '내 단어장'이나 '단어 저장'에서 바꾸면 여기서도 새로 읽어요.
window.addEventListener('storage',event => {
  if (event.key !== keys.books || guestMode) return;
  books = read(keys.books,[{name:'기본 단어장',words:[]}]);
  selectedBook = Math.min(selectedBook,books.length - 1);
  renderBooks();
});
function renderBooks() {
  options('book',books.map(({name},i) => [name,i]),selectedBook);
  options('destination',books.map(({name},i) => [name,i]));
  const rows = books[selectedBook].words.map(([english,korean,audio],index) => {
    const row = element('div','saved-row');
    const listen = element('button','word',english);
    listen.type = 'button';
    listen.lang = 'en';
    listen.onclick = () => {
      speak(audio,english,0.6);
      const englishVisible = listen.lang === 'en';
      listen.textContent = englishVisible ? korean : english;
      listen.lang = englishVisible ? 'ko' : 'en';
    };
    const remove = element('button','','삭제');
    remove.type = 'button';
    remove.setAttribute('aria-label',english + ' 삭제');
    remove.onclick = async () => {
      books[selectedBook].words.splice(index,1);
      if (store(keys.books,books)) notify('단어장에서 삭제했어요.');
      renderBooks();
    };
    row.append(listen,remove);
    return row;
  });
  replace(byId('saved'),...(rows.length ? rows : [element('p','hint','아직 저장한 단어가 없어요.')]));
}

function formatScore(attempt) {
  if (!attempt) return '—';
  const count = attempt.correct.filter(Boolean).length;
  const total = attempt.correct.length;
  return Math.round(100 * count / total) + '점 (' + count + '/' + total + ')';
}

function formatTime(seconds) {
  return Math.floor(seconds / 60) + '분 ' + Math.floor(seconds % 60) + '초';
}

function renderDashboard() {
  const records = [];
  const latest = [];
  let finished = 0;
  let seconds = 0;
  let total = 0;
  readingIndex.forEach(group => group.items.forEach(([number,count]) => {
    const entry = record(group.id + '/' + number);
    const attempts = entry.comprehension?.length ? entry.comprehension : entry.attempts;
    const current = attempts[attempts.length - 1];
    total += count;
    finished += entry.done.length;
    seconds += entry.seconds;
    if (entry.comprehension?.length) latest.push(current);
    if (entry.done.length || entry.seconds || current) {
      const row = element('tr');
      row.append(element('th','',passageLabels.get(group.id + '/' + number)),
        ...[entry.done.length + '/' + count,formatTime(entry.seconds),formatScore(attempts[0]),formatScore(current),
          String(attempts.length)].map(value => element('td','',value)));
      records.push(row);
    }
  }));
  const metrics = [['문장 진도',finished + ' / ' + total],['활동 시간',formatTime(seconds)],['응시 지문',latest.length + ' / 731']];
  replace(byId('metrics'),...metrics.map(([label,value]) => {
    const box = element('div','metric');
    box.append(element('span','hint',label),element('strong','',value));
    return box;
  }));
  replace(byId('skills'),...skillNames.map((name,index) => {
    const correct = latest.filter(attempt => attempt.correct[index]).length;
    return element('li','',name + ' · ' + (latest.length ? Math.round(100 * correct / latest.length) + '%' : '응시 기록 없음'));
  }));
  const noRecord = element('tr');
  const note = element('td','','아직 학습 기록이 없어요.');
  note.colSpan = 6;
  noRecord.append(note);
  replace(byId('reportRows'),...(records.length ? records : [noRecord]));
}

function captureTime() {
  const now = performance.now();
  if (activeKey && level === readingLevel && !byId('study').hidden && !document.hidden && activeUntil > lastTick) {
    const seconds = Math.max(0,Math.min(now,activeUntil) - lastTick) / 1000;
    if (seconds) {
      const entry = record(activeKey);
      entry.seconds += seconds;
      updateRecord(activeKey,entry);
    }
  }
  lastTick = now;
}

function touchActivity(event) {
  if (event && event.target && !byId('reading').contains(event.target)) return;
  captureTime();
  if (activeKey && level === readingLevel && !byId('study').hidden && !document.hidden) {
    activeUntil = lastTick + 60000;
    const saved = read(keys.resume,null);
    if (!saved) {
      const [group,number] = activeKey.split('/');
      store(keys.resume,{group,number:Number(number)});
      bookmark();
    }
  }
}

byId('passage').onchange = () => openPassage();
byId('retry').onclick = () => openPassage();
byId('resume').onclick = () => {
  const mark = read(keys.resume,null);
  const group = mark && sets.get(mark.group);
  if (!group) return;
  const key = group.id + '/' + mark.number;
  const rangeIndex = passageRanges.findIndex(range => range.keys.includes(key));
  if (rangeIndex < 0) return;
  selectPassageRange(rangeIndex,key);
  openPassage();
};
byId('levels').onclick = event => {
  const button = event.target.closest('button');
  if (button) showLevel(button.dataset.level);
};
byId('studyTab').onclick = () => showSection('study');
byId('bookTab').onclick = () => showSection('books');
byId('reportTab').onclick = () => showSection('report');
byId('book').onchange = () => { selectedBook = Number(byId('book').value); renderBooks(); };
byId('close').onclick = () => closeWord(true);
byId('selection').onkeydown = event => {
  if (event.key === 'Escape') {
    event.preventDefault();
    closeWord(true);
  }
};
byId('save').onclick = async () => {
  if (!selectedWord) return;
  const [english,korean,audio] = selectedWord;
  const meaning = korean || customMeaning.value.trim();
  if (!meaning) return;
  const book = books[Number(byId('destination').value)];
  if (book.words.some(word => vocabularyKey(word[0]) === vocabularyKey(english) && word[1] === meaning)) {
    notify('이미 단어장에 있는 표현이에요.');
    return;
  }
  book.words.push([english,meaning,audio]);
  if (!store(keys.books,books)) {
    book.words.pop();
    return;
  }
  notify('단어장에 추가했어요.');
  closeWord(true);
};
byId('create').onsubmit = async event => {
  event.preventDefault();
  const name = byId('name').value.trim();
  if (!name) return;
  if (books.some(book => book.name === name)) {
    notify('이미 같은 이름의 단어장이 있어요.');
    return;
  }
  books.push({name,words:[]});
  selectedBook = books.length - 1;
  if (store(keys.books,books)) notify('새 단어장을 만들었어요.');
  byId('name').value = '';
  renderBooks();
};
document.addEventListener('click',touchActivity,true);
document.addEventListener('keydown',touchActivity,true);
document.addEventListener('visibilitychange',() => { lastTick = performance.now(); activeUntil = 0; });
window.addEventListener('pagehide',captureTime);
window.addEventListener('scroll',() => touchActivity(),{passive:true});
setInterval(captureTime,5000);
for (const id of ['grade','year','exam']) byId(id).closest('div').remove();
if (new URLSearchParams(location.search).has('embedded')) {
  byId('study').querySelector('h1').hidden = true;
  byId('levels').style.display = 'none';
}
mountPassageRanges();
renderBooks();
bookmark();
openPassage(false);
