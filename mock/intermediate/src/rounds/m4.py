# -*- coding: utf-8 -*-
# 중급 모의고사 4회 — 원본: 중급 독해 2026-3-07 20~24·29~40번 지문 17개를 같은 유형으로 각색
import sys; sys.path.insert(0, '/home/user/work/rounds')
from lib import Round, add
R = Round(4, sid='2026-3-07')
p = R.ps
s = R.sent

add(R, 20, passage=p(20, [0, 1, 2, 3, "We should distinguish a positive purpose from an attempt to avoid embarrassment.", 5, 6, 7, 8, 9, ('r', 10, 'In this respect, the worker', 'The worker'), 11, 12, 14]),
  choices=["동료의 무례한 말에는 그 자리에서 바로 맞서야 한다.", "건강을 위해 누구나 체중을 관리해야 한다.", "남의 영향을 받아 세운 목표는 모두 버려야 한다.", "직장 문제는 혼자 해결하려 하지 말고 상사에게 알려야 한다.", "목표를 세울 때는 남의 시선을 피하려는 것인지 스스로 원하는 것인지 따져 보아야 한다."],
  answer=5,
  exp="놀림을 피하려고 세운 목표는 정작 문제(무례한 행동)를 해결하지 못할 수 있으므로, 그 사람들이 없어도 여전히 원할 목표인지 따져 보라는 주장입니다. ③은 '사회적 영향을 받은 목표를 모두 버리라는 것은 아니다'라는 내용과 반대입니다.")

add(R, 21, passage=p(21, [0, 1, 2, 3, 4, 5, 6, 7, "It helps to distinguish admiration for a demonstrated skill from surrendering one's own judgment.", 9, 10, 11, 12, "Knowing more of the story can {_|bring a giant back down to human size}."]),
  choices=["show that successful people did not really earn their success", "make us trust their opinions on every topic", "make a successful person seem skilled but no longer mysterious or out of reach", "persuade investors to stop speaking in public", "prove that talent matters more than luck"],
  answer=3,
  exp="성공 뒤에 있던 실패·도움·좋은 환경까지 알게 되면, 그 사람의 실력은 인정하되 신비롭고 범접할 수 없는 존재로 보지 않게 된다는 뜻입니다. ①은 '실력을 깎아내리지 않는다'는 내용과 맞지 않고, ②는 글이 경계한 태도입니다.")

add(R, 22, passage=p(22, [0, 1, 2, 3, 4, 5, 6, 7, 8, "It is wise to pay attention to the next possible constraint instead of continuing to invest in something already abundant.", 11, 12, 14, 15]),
  choices=["작은 사업은 무엇보다 유통망부터 넓혀야 한다.", "생산 속도를 높이는 것이 성장의 가장 확실한 방법이다.", "식물에게는 한 가지 영양분만 충분히 주면 된다.", "성장하면 한계 요인이 바뀌므로 이미 충분한 것보다 다음 제약에 주목해야 한다.", "한번 효과를 본 개선책은 계속 되풀이해야 한다."],
  answer=4,
  exp="유통을 늘리면 생산이, 생산을 늘리면 보관이 새 한계가 되듯, 성장은 한계 요인을 바꿉니다. 그러므로 이미 넉넉한 것에 계속 투자하지 말고 다음 제약을 내다보라는 것이 요지입니다. ⑤는 글과 반대입니다.")

add(R, 23, passage=p(23, [0, 1, 2, 3, "We need to work carefully with a language shaped by human history.", 5, 6, 7, 9, 10, 11, 12, 13, 15]),
  choices=["how to use familiar comparisons carefully when describing animals", "why some birds stay still in the air like a kite", "the need to invent a new vocabulary for birds", "the history of flying a kite", "why literature describes animals better than science does"],
  answer=1,
  exp="'연처럼 떠 있다' 같은 비유는 그림을 떠올리게 하지만 잘못된 연상도 데려오므로, 여러 묘사를 함께 쓰며 신중하게 다뤄야 한다는 글입니다. ③은 '새 어휘 체계 없이도 나아갈 수 있다'는 내용과 반대이고, ②·④는 예시만 빌린 함정입니다.")

add(R, 24, passage=p(24, [0, 1, "This demand can be explained by contrasting the long history of human life in natural settings with the much more recent built environment.", 3, 4, 5, 6, 8, 9, 12]),
  choices=["How to Read Faster in a Noisy Place", "Old Minds in New Streets: Why Cities Demand So Much Attention", "Why Natural Light Is Bad for the Eyes", "The Rapid Growth of High-Rise Buildings", "Every Room Affects Us in the Same Way"],
  answer=2,
  exp="인간의 지각은 오랫동안 자연환경에 맞춰 발달했는데, 최근의 도시 환경은 날카로운 모서리와 빠른 움직임으로 주의력을 더 많이 쓰게 한다는 글입니다. ⑤는 '모든 방과 거리에 같은 예측을 하지 않는다'는 내용과 맞지 않습니다.")

add(R, 29, passage=p(29, [0, ('r', 1, 'can show how', 'can show {1|how}'), 2, ('r', 3, 'may be worth measuring', 'may be worth {2|measuring}'), "Hormone secretion offers an illustration.", ('r', 5, 'associated with a positive state', '{3|associated} with a positive state'), 6, 8, 9, 10, ('r', 11, 'In such circumstances, the other', 'The other', 'patterns are present', 'patterns {4|is} present'), ('r', 13, 'makes it possible', 'makes {5|it} possible')]),
  answer=4,
  exp="④ 의문사절의 주어 patterns가 복수이므로 are가 되어야 합니다. ① show의 목적어가 되는 의문사절 how ② be worth + 동명사 ③ a pattern을 꾸미는 과거분사(관련된) ⑤ 진목적어 to discover를 대신하는 가목적어 it이 맞습니다.")

add(R, 30, passage=p(30, [0, ('r', 1, 'as a criticism', 'as a {1|criticism}'), 2, ('r', 3, 'adults make many', '{2|children} make many'), ('r', 4, 'gain more control', 'gain more {3|control}'), "Some acts of rebellion can be understood in this context.", ('r', 6, 'of drawing a boundary', 'of {4|drawing} a boundary'), 8, 10, ('r', 11, 'was less clear', 'was less {5|clear}'), 14]),
  answer=2,
  exp="어린 시절에는 음식·옷·사는 곳 같은 일상적 결정을 '어른(adults)'이 대신 내립니다. 다음 문장의 '젊은이들이 그 결정에 대한 통제권을 더 얻게 되면서'가 단서이므로 children은 문맥에 맞지 않습니다.")

add(R, 31, passage=p(31, [0, 1, 2, 3, 4, 5, 6, 7, "A gap between the <<>> of costs and benefits can lead political and economic judgments in different directions.", 9, 10, ('r', 11, 'In such circumstances, a year', 'A year'), 13]),
  choices=["size", "fairness", "number", "source", "timing"],
  answer=5,
  exp="요금 인상의 부담은 승객이 바로 느끼지만, 버스 교체의 이익은 한참 뒤에야 드러납니다. 비용과 이익이 나타나는 '시점(timing)'이 달라 정치적 판단과 경제적 판단이 엇갈린다는 글입니다.")

add(R, 32, passage=p(32, [0, 1, 2, 3, 4, 5, ('r', 6, 'by asking whether it met ordinary expectations for a home', '<<>>'), 7, 8, 9, 10, 12]),
  choices=["by asking whether it met ordinary expectations for a home", "by comparing it with a visionary design", "by the money spent on building it", "by how many people have visited it", "by the fame of its architect"],
  answer=1,
  exp="집주인은 살기 불편한 점을 말하면서도 개념 속에서 사는 경험을 소중히 여겼습니다. 그러므로 이 집은 '보통의 집에 기대하는 것을 채웠는가'만으로 평가할 수 없다는 흐름입니다. ③~⑤는 글에서 다루지 않은 기준입니다.")

add(R, 33, passage=p(33, [0, 1, 2, 3, 4, 5, "Behavior and expectation thus support each other.", 7, 8, 10, ('r', 11, 'make a choice that the individual can predict', '<<>>'), 13]),
  choices=["choose the side that is safer in itself", "follow the rules written on road signs", "make a choice that the individual can predict", "drive more slowly than the individual", "change sides every few years"],
  answer=3,
  exp="어느 쪽으로 다니든 그 자체로 더 나은 것은 없고, 중요한 것은 다른 운전자들이 '예측할 수 있는 선택'을 하는 것입니다. ①은 바로 앞 문장(어느 쪽도 그 자체로 낫지 않다)과 반대이고, ②는 '표지판은 보조적 이유일 뿐'이라는 내용과 맞지 않습니다.")

add(R, 34, passage=p(34, [0, 1, 2, "This situation is different from an encounter in which one animal needs another as prey.", ('r', 4, 'when the competitors can agree, in effect, on how it would probably end', '<<>>'), 5, 6, 8, 9, 10, ('r', 11, 'In such circumstances, the weaker', 'The weaker'), 12]),
  choices=["when one animal needs the other as food", "when both rivals are equally hungry", "when the territory has little value", "when neither animal can see the other", "when the competitors can agree, in effect, on how it would probably end"],
  answer=5,
  exp="과시 행동은 싸움의 결과를 미리 가늠하게 해 주고, 두 경쟁자가 결과에 '사실상 동의할 때' 값비싼 싸움을 피할 수 있습니다. 실력이 비슷하거나 판단이 엇갈리면 싸움이 일어난다는 문장이 단서입니다. ①은 글이 구별한 포식 상황입니다.")

add(R, 35, passage=p(35, [0, 1, 2, ('u', 3), ('u', "Many shoppers today prefer to buy food online rather than at a local market."), ('u', 4), ('u', 5), ('u', 6), 7, 8, 14]),
  answer=2,
  exp="합리적 선택 이론은 이상적인 결정자가 만족을 비교해 일관되게 고른다고 가정해 수학적 예측을 가능하게 한다는 글입니다. ②는 요즘 사람들이 음식을 온라인으로 산다는 이야기로 흐름과 관계가 없습니다.")

add(R, 36, given=s(36, 0) + ' ' + s(36, 1),
  parts=[["A", s(36, 2) + ' ' + s(36, 3)],
         ["B", s(36, 8) + ' ' + s(36, 15)],
         ["C", "Waste processing illustrates the point. " + s(36, 5) + ' ' + s(36, 6) + ' ' + s(36, 7)]],
  answer=1,
  exp="(A) 공의 예로 작은 몸일수록 부피에 비해 겉넓이가 크다는 점 → (C) 그 예로 큰 몸의 코끼리가 물을 아끼는 방식 → (B) 반대로 작은 동물은 더 빠른 속도로 살며 다른 요구를 받는다는 정리 순서입니다.")

add(R, 37, given=s(37, 0) + ' ' + s(37, 1),
  parts=[["A", s(37, 8) + " Collecting images, in other words, does not protect a forest by itself."],
         ["B", s(37, 2) + ' ' + s(37, 3) + ' ' + s(37, 4)],
         ["C", s(37, 5) + ' ' + s(37, 6) + ' ' + s(37, 7)]],
  answer=3,
  exp="(B) 땅에서 감시하기 어려운 숲을 원격 탐사로 비교 → (C) 소프트웨어가 변화를 찾아 주어 관찰 범위가 넓어짐 → (A) 'Their value'는 그 도구로 무엇을 하느냐에 달렸다는 정리 순서입니다.")

add(R, 38, given=s(38, 4),
  passage=p(38, [0, 'M', 1, 'M', 2, 'M', 3, 'M', 5, 'M', 7, 8, 11, 12]),
  answer=4,
  exp="④ 앞 문장은 '지금 시점의 노동자와 부양 집단 비교'이고, 주어진 문장의 It은 그 비교를 가리켜 '아이들이 자라 노동 인구가 될 때의 변화는 보여 주지 못한다'고 말합니다. ④ 뒤의 낮은 출생률이 나중에 노동 인구를 줄인다는 내용으로 이어집니다.")

add(R, 39, given="One lake is known as Lake of the Pines, yet an Indigenous observer reports that birches now surround it.",
  passage=p(39, [0, 'M', 2, 3, 'M', "Cultural records that persist across generations are valuable for this reason.", 'M', 6, 7, 'M', 8, 'M', 9, 10, 11]),
  answer=1,
  exp="① 뒤의 'The difference'가 가리키는 것이 주어진 문장의 '소나무 호수라는 이름과 지금 둘러싼 자작나무'의 차이입니다. 옛 이름이 관찰을 보존한다는 첫 문장 다음에 구체적인 예로 들어가야 합니다.")

add(R, 40, passage=p(40, [0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 14]),
  summary="Unlike older forms of audience feedback, which came <<(A)>> and described many people at once, digital votes can be built into a program so that viewers help <<(B)>> its outcome.",
  ab=[["early", "predict"], ["late", "report"], ["early", "shape"], ["quickly", "report"], ["late", "shape"]],
  answer=5,
  exp="시청률·편지 같은 예전 반응은 방송이 끝난 '뒤에(late)' 많은 사람을 한꺼번에 요약했지만, 디지털 투표는 프로그램 안에서 결과를 '만드는(shape)' 데 시청자를 참여시킨다는 글입니다.")

R.finish(["insulting", "appearance", "disrespect", "embarrassment", "relief", "conduct", "unprofessionally", "investor", "profitable", "admiration", "surrender", "favorable", "achievement", "injury", "mysterious", "distribution", "exhaust", "nutrient", "constraint", "abundant", "storage", "obstacle", "comparison", "misleading", "association", "explicit", "persist", "origin", "unsuitable", "perception", "evolve", "stimulus", "fatigue", "concentration", "junction", "trauma", "thriving", "wellbeing", "hormone", "secretion", "illustration", "criticism", "preference", "rebellion", "boundary", "responsibility", "revenue", "fare", "election", "maintain", "visionary", "theoretical", "inhabit", "formal", "consistent", "collision", "territory", "withdrawal", "prey", "scarcity", "alternative", "utility", "radius", "volume", "metabolic", "filter", "deforestation", "vegetation", "monitor", "disturbance", "inspection", "conservation", "residential", "workforce", "generation", "birch", "ratings", "feedback", "participation"],
         mean={"evolve": "진화하다, 발달하다", "wellbeing": "행복, 안녕", "inhabit": "~에 살다", "residential": "주거의, 거주의", "ratings": "시청률"})
