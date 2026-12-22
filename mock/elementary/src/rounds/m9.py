# -*- coding: utf-8 -*-
# 중급 모의고사 9회 — 원본: 중급 독해 2025-3-10 20~24·29~40번 지문 17개를 같은 유형으로 각색
import sys; sys.path.insert(0, '/home/user/work/rounds')
from lib import Round, add
R = Round(9, allow=('involving',), sid='2025-3-10')
p = R.ps
s = R.sent

add(R, 20, passage=p(20, [0, 1, 2, 3, "We should notice how earlier events enter our decisions.", 5, 6, 7, 8, 9, 10, 11, 13, 15]),
  choices=["과거에 상처를 준 사람과는 다시 관계를 맺지 말아야 한다.", "좋은 기억은 새 결정을 내릴 때 믿을 만한 길잡이가 된다.", "짧은 답장을 보내는 사람에게는 이유를 물어야 한다.", "불안한 감정은 생기는 즉시 없애도록 노력해야 한다.", "새로운 상황을 판단할 때 지금의 감정이 과거 경험에서 온 것은 아닌지 살펴보아야 한다."],
  answer=5,
  exp="지난 경험은 좋든 나쁘든 새로운 상황의 판단에 끼어들므로, 지금의 감정이 현재 사실에서 온 것인지 떠오른 기억에서 온 것인지 물어보라는 주장입니다. ②는 '좋은 기억도 지나친 확신을 줄 수 있다'는 내용과 반대이고, ④는 '감정이 사라질 필요는 없다'는 내용과 맞지 않습니다.")

add(R, 21, passage=p(21, [0, 1, 2, "Action can be organized at several levels.", 4, 5, 6, 8, 9, 10, 11, "A skilled pianist, in other words, can {_|leave the fingers to the fingers}."]),
  choices=["practice with each finger separately before playing", "trust well-practiced movements and focus on the musical effect", "play without thinking about the music at all", "let another pianist play the difficult parts", "stop practicing once a piece has been learned"],
  answer=2,
  exp="연주자는 '끝부분을 더 섬세하게' 같은 큰 계획에 집중하고, 손가락의 작은 움직임은 연습으로 익힌 대로 맡긴다는 뜻입니다. ③은 '원하는 효과에 주의를 기울인다'는 내용과 맞지 않고, ①은 오히려 주의를 빼앗는다고 한 방식입니다.")

add(R, 22, passage=p(22, [0, 1, "This kind of fitting in is different from a more secure sense of belonging.", 3, "Real belonging involves a willingness to let other people see something genuine.", 5, 6, 7, 8, 9, 11, "Belonging is an active practice rather than a reward for going along."]),
  choices=["모임에서는 다수의 의견을 따르는 것이 관계를 지키는 길이다.", "다른 의견을 말하면 모임에서 환영받지 못한다.", "소속감을 얻으려면 되도록 많은 모임에 참여해야 한다.", "진정한 소속감은 남에게 맞추는 것이 아니라 있는 그대로의 자신을 드러낼 때 생긴다.", "자신을 받아들이기보다 남의 인정을 먼저 얻어야 한다."],
  answer=4,
  exp="남이 듣고 싶은 말만 하며 끼어드는 것은 인정이 쉽게 사라지는 '맞추기'일 뿐이고, 진짜 소속감은 용기를 내 진실한 모습을 보여 줄 때 생긴다는 것이 요지입니다. ①은 글이 비판한 태도이고, ⑤는 '자기 수용과 소속이 연결된다'는 내용과 반대입니다.")

add(R, 23, passage=p(23, [0, "Places often use such changes to present themselves to visitors.", 2, 3, 4, "An identity can be called legible when people can recognize it through what they encounter.", 6, "This work of making a place readable is closely tied to the effort to attract visitors.", 8, 9, 10, 11, 12]),
  choices=["how a place makes its identity visible and readable to visitors", "why old buildings should be replaced with new ones", "the history of the public garden in small towns", "how to write clear road signs", "why visitors prefer art galleries to nature"],
  answer=1,
  exp="건물·길·간판·광장이 함께 작동해 방문객이 그 장소의 특징을 '읽을 수 있게' 만드는 방법을 다룬 글입니다. ②는 '건물을 복원한다'는 내용과 반대이고, ③·⑤는 예시만 빌린 함정입니다.")

add(R, 24, passage=p(24, [0, 1, 2, "Property rights involve agreements among people about things.", 4, 5, 6, 7, 9, 10, 11, 12, 15, "Respect for the claim is part of how ownership works."]),
  choices=["How to Buy Land Safely", "Why Paper Titles Are Useless", "Ownership Lives in How Others Respond", "The History of the Bicycle", "Sharing Is Better Than Owning"],
  answer=3,
  exp="소유권은 서류만으로 성립하는 것이 아니라, 다른 사람들이 그 주장을 인정하고 존중하는 행동 속에서 실제 힘을 갖는다는 글입니다. ②는 '문서도 중요하다'는 내용과 맞지 않는 지나친 주장입니다.")

add(R, 29, passage=p(29, [('r', 0, 'help a person feel', 'help a person {1|feel}'), 1, ('r', 2, 'the brain involved in', 'the brain {2|involving} in'), 3, ('r', 4, 'that can support', 'that can {3|support}'), ('r', 5, 'did not previously connect', 'did not previously {4|connect}'), "The brain's ability to reorganize its connections also matters here.", 7, ('r', 8, 'they may notice', 'they may {5|notice}'), 9, 10, 12]),
  answer=2,
  exp="② '학습과 기억에 관여하는' 뇌의 부분이므로 수동의 과거분사 involved가 되어야 합니다(be involved in). ① help + 목적어 + 동사원형 ③ can + 동사원형 ④ did not + 동사원형 ⑤ may + 동사원형이 맞습니다.")

add(R, 30, passage=p(30, [0, "Rules help determine which information is available.", ('r', 2, 'Some rules limit', 'Some rules {1|limit}'), ('r', 3, 'Others require', 'Others {2|require}'), 4, ('r', 5, 'can also be required', 'can also be {3|required}'), 6, ('r', 7, 'by publishing laws', 'by {4|publishing} laws'), 8, 9, 10, 11, ('r', 14, 'easier for the customer', '{5|harder} for the customer'), 18]),
  answer=5,
  exp="보험 가입자의 건강이나 상황 같은 사실은 회사가 알아내기보다 고객 자신이 알기 '더 쉬운(easier)' 정보입니다. 그래서 고객에게 정보를 요구한다는 앞 내용과 이어지므로 harder는 문맥에 맞지 않습니다.")

add(R, 31, passage=p(31, [0, 1, 2, 3, 4, 5, "How quickly can this kind of change happen?", 7, 8, 9, 10, 11, 12, "The <<>> of reproduction, then, helps decide how fast a population can adapt."]),
  choices=["cost", "purpose", "place", "pace", "history"],
  answer=4,
  exp="세대가 빨리 바뀌는 집단은 같은 기간에 유전적 차이가 다음 세대로 전해질 기회가 더 많습니다. 그래서 몇 년인지와 함께 몇 세대인지도 세야 한다는 글이므로, 빈칸은 번식의 '속도(pace)'입니다.")

add(R, 32, passage=p(32, [0, 1, 2, 3, 4, "People therefore need to <<>> when they write and read digital messages.", 6, 7, 8, 9, 10, 18]),
  choices=["pay close attention to emotion", "reply as quickly as possible", "use as few words as they can", "avoid sending messages to colleagues", "ignore the feelings behind words"],
  answer=1,
  exp="짧은 메시지는 목소리와 표정을 담지 못해 감정이 잘못 전달되기 쉽습니다. 그래서 쓰는 사람은 맥락을 더하고 읽는 사람은 여러 뜻을 고려하며 '감정에 세심히 주의해야' 합니다. ②·③은 오히려 오해를 키우는 방식이고, ⑤는 정반대입니다.")

add(R, 33, passage=p(33, [0, ('r', 1, 'practice by itself', 'practice by themselves'), "Are the belief and effort enough to make the person the kind of dancer they claim to be?", "Think of someone who wants to be recognized as a tango dancer but has learned movements that others cannot recognize as tango.", 4, 5, 7, 8, 9, "Commitment to an identity, in other words, is not the same as <<>>."]),
  choices=["having a plan for the future", "practicing alone every day", "meeting the conditions of a practice", "being recognized by one's family", "caring about the result"],
  answer=3,
  exp="탱고 춤꾼이 되고 싶어 계획을 세우고 연습해도, 다른 사람이 탱고로 알아볼 수 없는 동작이라면 그 춤의 기본 조건을 채우지 못한 것입니다. 따라서 정체성에 대한 헌신은 '그 활동의 조건을 충족하는 것'과 같지 않습니다. ①·②·⑤는 헌신 쪽에 해당합니다.")

add(R, 34, passage=p(34, [0, 1, 2, "This is the difference between knowing someone and directing social attention toward them.", 4, 5, 6, "Social attention reaches farther than actual relationships.", 8, 9, 10, "This shows why <<>> is not required for attention to be socially important."]),
  choices=["a strong feeling", "mutual recognition", "public news", "a large audience", "a shared interest"],
  answer=2,
  exp="팬은 운동선수를 매일 생각하지만 선수는 팬의 존재를 모릅니다. 그래도 그 관심은 팬의 대화와 감정에 영향을 주므로, 사회적 관심이 중요해지는 데 '서로 알아보는 관계'가 필요하지 않다는 결론입니다.")

add(R, 35, passage=p(35, [0, 1, "Describing wind in terms that can be measured is quite different.", ('u', 3), ('u', 4), ('u', 5), ('u', 6), ('u', "A strong winter wind can damage a roof and cause power lines to fall."), 8, 9, 10, 11, 17]),
  answer=5,
  exp="모든 것을 설명하는 듯한 이야기보다, 모르는 것을 인정하고 측정 가능한 질문을 던지는 쪽이 이해에 더 가깝다는 글입니다. ⑤는 겨울철 강풍의 피해에 관한 이야기로 흐름과 관계가 없습니다.")

add(R, 36, given=s(36, 0) + ' ' + s(36, 1),
  parts=[["A", s(36, 11) + ' ' + s(36, 12)],
         ["B", "Why is the high probability not enough? " + s(36, 3) + ' ' + s(36, 4) + ' ' + s(36, 5)],
         ["C", s(36, 6) + " The kind of evidence may matter. " + s(36, 8) + ' ' + s(36, 9) + ' ' + s(36, 10)]],
  answer=3,
  exp="(B) 높은 확률로도 부족한 이유를 묻고, 회의는 취소될 수 있어도 '안다'고 말함 → (C) 확률만으로는 설명이 안 되니 증거의 종류가 중요하다며 복권 결과를 보는 예 → (A) 확률에 근거한 확신과 그 사건에 대한 정보에 근거한 확신을 구별하는 정리 순서입니다.")

add(R, 37, given=s(37, 0) + ' ' + s(37, 1) + " But what happens when they do not buy anything at that moment?",
  parts=[["A", "Researchers should distinguish an action taken during exposure from a belief that develops through repeated exposure. " + s(37, 8)],
         ["B", "Consider such a slower effect. " + s(37, 9) + ' ' + s(37, 10) + ' ' + s(37, 11) + ' ' + s(37, 12)],
         ["C", s(37, 3) + ' ' + s(37, 4) + ' ' + s(37, 5)]],
  answer=4,
  exp="(C) 광고 하나는 차이가 적지만 반복되면 필요하다는 생각이 바뀜 → (A) 그러므로 즉각 구매만 보면 '더 느린 효과'를 놓침 → (B) 'such a slower effect'의 예로 몇 달 동안 주방 도구 광고를 본 사람이라는 순서입니다.")

add(R, 38, given=s(38, 1),
  passage=p(38, [0, 'M', 2, 'M', 3, 4, 'M', "Concern about accidents helped create an early interest in cars that could guide themselves.", 'M', 6, 7, 'M', 9, 10, 11, 12]),
  answer=1,
  exp="① 뒤의 'They could choose when to leave'에서 They가 가리키는 것이 주어진 문장의 '초기 운전자들'입니다. 운전이라는 일을 자유의 일부로 보았다는 내용이 언제·어디로 갈지 고르는 자유로 이어집니다.")

add(R, 39, given=s(39, 5),
  passage=p(39, [0, 1, 'M', "Grouping things makes this possible.", 3, 'M', 4, 'M', 6, 'M', 8, 9, 'M', 10, 12]),
  answer=3,
  exp="③ 뒤의 '개인에 대해 알기도 전에 공통된 특징을 기대하게 한다'는 사회 집단에 관한 내용이므로, 그 앞에 '같은 과정이 사회 집단에 대한 생각에도 영향을 준다'는 주어진 문장이 와야 합니다.")

add(R, 40, passage=p(40, [0, 1, 2, "These are two different ways of dealing with emotion.", 4, 5, 6, 7, 8, 9, 10, "Knowing a feeling and setting limits on action are different tasks."]),
  summary="Film and law both deal with human conflict, but film mainly helps people <<(A)>> feelings, while law mainly <<(B)>> what people may do.",
  ab=[["hide", "explains"], ["judge", "ignores"], ["hide", "limits"], ["understand", "limits"], ["understand", "ignores"]],
  answer=4,
  exp="영화는 관객이 인물의 감정을 마주하고 '이해하도록(understand)' 돕고, 법은 증거를 따져 사람이 할 수 있는 행동을 '제한한다(limits)'는 글입니다.")

R.finish(["hesitate", "justify", "resemblance", "independent", "impression", "responsibility", "intention", "grip", "pianist", "emphasis", "delicate", "consciously", "secure", "belonging", "approval", "genuine", "courage", "self-acceptance", "restore", "distinctive", "identity", "legible", "readable", "attract", "property", "permission", "physical", "title", "valid", "deed", "ownership", "hippocampus", "oxygen", "nutrient", "flexible", "reorganize", "publicly", "insurance", "insurer", "institution", "reproduce", "offspring", "inherited", "generation", "adapt", "sharply", "interpret", "annoyed", "commitment", "tango", "athlete", "affection", "criticism", "engagement", "mutual", "recognition", "ignorance", "investigation", "measurement", "lottery", "probability", "cancel", "evidence", "advertisement", "exposure", "steer", "independence", "accident", "category", "tendency", "conduct", "emotion"],
         mean={"delicate": "섬세한", "readable": "읽을 수 있는, 알아보기 쉬운", "tango": "탱고(춤)", "cancel": "취소하다"})
