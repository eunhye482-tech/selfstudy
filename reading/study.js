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
const passageRangeSize = 50;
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
  const first = rangeIndex * passageRangeSize;
  const keysInRange = passages.slice(first,first + passageRangeSize);
  options('passage',keysInRange.map(key => [passageLabels.get(key),key]),pick || keysInRange[0]);
  passageRangeButtons.forEach((button,index) => {
    button.setAttribute('aria-pressed',String(index === rangeIndex));
  });
}

function mountPassageRanges() {
  const rangeNav = element('nav','passage-ranges');
  rangeNav.setAttribute('aria-label','지문 번호 범위');
  for (let first = 0; first < passages.length; first += passageRangeSize) {
    const rangeIndex = passageRangeButtons.length;
    const last = Math.min(first + passageRangeSize,passages.length);
    const button = element('button','',(first + 1) + '–' + last);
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
  if (section === 'books') { renderBooks(); if (syncedBooks) syncBooks(); }
  if (section === 'report') renderDashboard();
  window.scrollTo(0,0);
}

const player = byId('audioPlayer');

const speech = window.speechSynthesis;
let cancelVoiceWait;
speech?.getVoices();

function stopAudio() {
  playbackRequest++;
  player.pause();
  cancelVoiceWait?.();
  if (speech?.speaking || speech?.pending) speech.cancel();
  player.hidden = true;
}

function speakEnglish(text) {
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
    utterance.rate = 0.9;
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

function speak(id,text = '') {
  stopAudio();
  if (!id && text) {
    speakEnglish(text);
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
  const playback = player.play();
  if (playback) playback.catch(error => {
    if (error.name !== 'AbortError') offerPlayer();
  });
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
  passage.sentences.forEach(([sentence],index) => {
    if (index) paragraph.append(' ');
    const span = element('span');
    vocabularyText(span,sentence,vocabulary);
    paragraph.append(span);
  });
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

function questionsFor(passage,key) {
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
  form.previousElementSibling.textContent = '객관식 2문제 · 5지선다';
  const questions = questionsFor(passage,key);
  const indexInLibrary = Math.max(0,passages.indexOf(key));
  const questionLabels = [
    '1. 이 글의 주제로 가장 알맞은 것은?',
    '2. 다음 문장이 글에서 전달하는 의미로 가장 알맞은 것은?'
  ];
  const prompts = questions.map(({quote,choices,prompt},index) => {
    const field = element('fieldset','question');
    field.append(element('legend','',prompt || questionLabels[index]));
    if (quote) {
      const reference = element('blockquote','hint',quote);
      reference.lang = 'en';
      field.append(reference);
    }
    const correctPosition = (indexInLibrary + index * 2) % choices.length;
    const order = choices.map((_,offset) => (offset - correctPosition + choices.length) % choices.length);
    order.forEach((choice,offset) => {
      const label = element('label','choice');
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
    const feedback = questions.flatMap(({choices,explanation},index) => [
      element('p','',String(index + 1) + '번 ' + (correct[index] ? '정답' : '오답 · 정답 ' + choices[0])),
      element('p','hint',explanation)
    ]);
    replace(result,element('strong','',formatScore({correct})),...feedback,retry);
    prompts.forEach(field => { field.disabled = true; });
    submit.disabled = true;
  };
}

function renderWritten(passage,key) {
  const entries = writingFor(passage);
  replace(byId('written'),element('h2','','주관식 3문제 · 영작'),...entries.map((task,index) => {
    const {name,prompt,words,answer,check,sentenceNumber} = task;
    const number = index + 3;
    const wrapper = element('div','question written-question');
    const label = element('p','',number + '. ' + prompt);
    label.style.fontWeight = '700';
    const grammar = element('p','hint','사용할 문법 · ' + name);
    const wordBank = element('p','hint','본문 ' + sentenceNumber + '번째 문장 · 쓸 단어 · ' + [...words].sort((a,b) => a.localeCompare(b,'en')).join(' · '));
    wrapper.append(label,grammar,wordBank,...answerBlanks(answer,passage,check));
    return wrapper;
  }));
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

const syncedBooks = Boolean(accountScope) && !guestMode;
async function requestBooks(action) {
  const response = await fetch('/api/reading-books', action ? {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(action)} : {});
  if (!response.ok) throw new Error('단어장을 서버에서 저장하거나 불러오지 못했어요.');
  books = await response.json();
  selectedBook = Math.min(selectedBook,books.length - 1);
}
async function syncBooks(action) {
  try { await requestBooks(action); renderBooks(); if (action && typeof notifyBooksChanged === 'function') notifyBooksChanged(); return true; }
  catch (error) { notify(error.message); return false; }
}
function renderBooks() {
  options('book',books.map(({name},i) => [name,i]),selectedBook);
  options('destination',books.map(({name},i) => [name,i]));
  const rows = books[selectedBook].words.map(([english,korean,audio],index) => {
    const row = element('div','saved-row');
    const listen = element('button','word',english);
    listen.type = 'button';
    listen.lang = 'en';
    listen.onclick = () => {
      speak(audio,english);
      const englishVisible = listen.lang === 'en';
      listen.textContent = englishVisible ? korean : english;
      listen.lang = englishVisible ? 'ko' : 'en';
    };
    const remove = element('button','','삭제');
    remove.type = 'button';
    remove.setAttribute('aria-label',english + ' 삭제');
    remove.onclick = async () => {
      if (syncedBooks) {
        if (await syncBooks({type:'remove',name:books[selectedBook].name,word:[english,korean]})) notify('단어장에서 삭제했어요.');
        return;
      }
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
  const index = passages.indexOf(key);
  if (index < 0) return;
  selectPassageRange(Math.floor(index / passageRangeSize),key);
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
  if (syncedBooks) {
    if (await syncBooks({type:'add',name:book.name,word:[english,meaning,audio]})) { notify('단어장에 추가했어요.'); closeWord(true); }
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
  if (syncedBooks) {
    if (await syncBooks({type:'create',name})) { byId('name').value = ''; notify('새 단어장을 만들었어요.'); }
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
if (syncedBooks) syncBooks();
bookmark();
openPassage(false);
