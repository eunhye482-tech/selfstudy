# -*- coding: utf-8 -*-
# 중급 모의고사 5회 — 원본: 중급 독해 2026-3-06 20~24·29~40번 지문 17개를 같은 유형으로 각색
import sys; sys.path.insert(0, '/home/user/work/rounds')
from lib import Round, add
R = Round(5, sid='2026-3-06')
p = R.ps
s = R.sent

add(R, 20, passage=p(20, [0, 1, 2, 3, 4, 5, "An instructor should therefore direct attention to the participant as well as to the activity.", 7, 8, 9, 10, 12, 13, 15]),
  choices=["지도자는 동작만 시키지 말고 그 동작의 목적과 원리를 설명해 주어야 한다.", "준비 운동은 매번 같은 순서로 되풀이해야 한다.", "코치가 없을 때는 혼자 훈련하지 않는 것이 안전하다.", "설명은 시간이 오래 걸리므로 되도록 줄여야 한다.", "학습자는 코치의 지시를 정확히 외우는 데 집중해야 한다."],
  answer=1,
  exp="지시만 외운 학습자와 원리를 이해한 학습자는 혼자 훈련하거나 새 운동을 할 때 차이가 드러납니다. 그래서 지도자는 짧게라도 목적과 원리를 설명해 학습자가 스스로 계획하게 해야 한다는 주장입니다. ④는 '설명이 오래 걸릴 필요는 없다'는 내용을 비튼 함정이고, ⑤는 글이 한계를 지적한 방식입니다.")

add(R, 21, passage=p(21, [0, 1, 2, 3, 4, 5, 6, "In his 1976 book, Griffin argued that scientists should {_|keep the door open} on the question of animal awareness.", 8, 9, 10, 12, 13]),
  choices=["stop testing animals in closed rooms", "continue to study whether animals have conscious experience", "accept that animals think exactly as humans do", "let bats fly freely during experiments", "end the debate by proving that animals are aware"],
  answer=2,
  exp="그리핀은 동물의 유연한 행동이 관찰 가능한 증거가 되고, 의식이 인간만의 것이라고 볼 뇌의 근거도 없으므로 동물의 의식을 과학적으로 계속 탐구해야 한다고 보았습니다. ③·⑤는 '빠른 답이 아니라 연구 방식'이라는 내용과 맞지 않는 지나친 주장입니다.")

add(R, 22, passage=p(22, [0, 1, 2, 3, 4, 5, 6, 7, 8, 12]),
  choices=["자동차는 앞모습이 공격적일수록 실제로 더 안전하다.", "구매자는 디자인보다 가격을 먼저 따진다.", "자동차 앞모습의 인기는 확인되지만 그 인기의 이유는 아직 가설에 가깝다.", "자동차 디자이너는 반드시 심리학을 공부해야 한다.", "판매량을 보면 구매자의 동기를 정확히 알 수 있다."],
  answer=3,
  exp="조사로는 어떤 앞모습이 사람들의 눈길을 끄는지 알 수 있지만, 왜 끌리는지(안전·지위 등)는 판매량만으로 확인되지 않는 가설이라는 것이 요지입니다. ⑤는 '판매량이 동기를 알려 주지 않는다'는 내용과 반대이고, ①은 가설을 사실처럼 말한 함정입니다.")

add(R, 23, passage=p(23, [0, 1, "These constraints make automatic patterns useful.", 3, 4, 5, 6, "These are tendencies rather than descriptions of the behavior of every small or large species.", 10, 11, 12]),
  choices=["why small animals are more intelligent than large ones", "how animals find food in the dark", "the dangers of travel for young animals", "why every large species learns faster than small ones", "how an animal's life and movement affect the value of learning"],
  answer=5,
  exp="빠르게 움직이고 수명이 짧은 작은 동물에게는 즉시 쓸 수 있는 자동 반응이, 오래 사는 동물에게는 경험으로 배우는 것이 더 쓸모 있다는 글입니다. ④는 '모든 종을 설명하는 것이 아니라 경향'이라는 내용과 맞지 않습니다.")

add(R, 24, passage=p(24, [0, 1, 2, 3, 4, 5, 6, 7, "Firms had changed how they understood the product they offered.", 9, 10, 11, 12, 14]),
  choices=["Why Hotels Stopped Offering Shops", "How Airlines Cut Their Prices", "The Hidden Dangers of Traveling Alone", "From Selling Seats to Serving Journeys", "A Short History of the Hotel Room"],
  answer=4,
  exp="여행사가 성장하면서 기업들은 좌석이나 방 하나를 파는 데서 벗어나, 여행 전체에 필요한 것을 함께 제공하기 시작했다는 글입니다. ①은 '호텔이 상점을 더했다'는 내용과 반대입니다.")

add(R, 29, passage=p(29, ["European history {1|show} how changes in cloth making can widen the range of styles available.", ('r', 1, 'suited', '{2|suited}'), ('r', 2, 'more closely', 'more {3|closely}'), 3, ('r', 4, 'partly because', 'partly {4|because}'), ('r', 5, 'Laws reserving', 'Laws {5|reserving}'), 6, 7, 9, 12, 13]),
  answer=1,
  exp="① 주어 European history가 단수이므로 shows가 되어야 합니다. ② 과거 시제 동사 suited ③ 동사 fit을 꾸미는 부사 closely ④ 뒤에 절이 오므로 접속사 because ⑤ Laws를 꾸미는 현재분사(남겨 두는) reserving이 맞습니다.")

add(R, 30, passage=p(30, [('r', 0, 'can slow a reader down', 'can {1|slow} a reader down'), 1, ('r', 2, 'the form adds information', 'the form {2|adds} information'), 3, ('r', 4, 'may look slight', 'may look {3|rich}'), 5, ('r', 6, 'several minutes', 'several {4|minutes}'), 7, 8, ('r', 9, 'the story lacks detail', 'the story {5|lacks} detail'), 10, 11, 12, 13]),
  answer=3,
  exp="노래와 가사를 빼면 대사만 남은 대본은 종이 위에서 '빈약해(slight)' 보입니다. 바로 다음 문장이 '많은 행동이 움직임·음악·무대 시간으로 전달된다'고 하므로 rich는 문맥과 반대입니다.")

add(R, 31, passage=p(31, [0, 1, 2, 3, ('r', 4, 'can diverge', 'can <<>>'), 5, 6, 7, 8, 11, 13]),
  choices=["grow", "diverge", "disappear", "improve", "combine"],
  answer=2,
  exp="수리는 소리를 되살리지만 역사의 흔적을 지우고, 그대로 두면 흔적은 남지만 소리는 들을 수 없습니다. 두 접근이 지키려는 대상이 서로 '갈라진다(diverge)'는 뜻입니다. ⑤는 반대입니다.")

add(R, 32, passage=p(32, [0, 1, 2, 3, "The same point applies to facial expression, gestures, and changes in tone or volume.", 5, 6, 7, ('r', 8, 'starts a question rather than deciding its answer', '<<>>'), 11, ('r', 12, 'For example, a careful', 'A careful'), 15]),
  choices=["shows exactly what the speaker feels", "should be ignored in a group", "means the same thing in every room", "starts a question rather than deciding its answer", "replaces the need to listen"],
  answer=4,
  exp="고개 끄덕임이나 목소리 변화는 여러 뜻을 가질 수 있으므로, 단서는 판단을 내리는 근거가 아니라 확인 질문을 하는 출발점이어야 합니다. ①은 글이 경계한 태도이고, ②는 '주의 깊게 해석하라'는 내용과 반대입니다.")

add(R, 33, passage=p(33, [0, 1, 2, 3, 4, "Imagination does this work when perception is incomplete.", 6, 7, 8, 9, 10, 11, "These examples help explain why confidence is not always <<>>."]),
  choices=["a result of strong emotion", "something people feel in good light", "a sign that the person is frightened", "a reason to look more carefully", "a reliable measure of how carefully something was perceived"],
  answer=5,
  exp="두려움이나 바람이 강하면 약한 닮음만으로도 확신하게 됩니다. 따라서 확신이 크다고 해서 '얼마나 주의 깊게 보았는지를 믿을 만하게 보여 주는 것'은 아니라는 결론입니다. ①은 확신이 감정에서 올 수 있다는 글과 반대 방향의 답이 됩니다.")

add(R, 34, passage=p(34, [0, 1, 2, 3, 4, 5, ('r', 6, 'a commitment in the face of that uncertainty', '<<>>'), 7, "A souvenir, by contrast, is chosen for present enjoyment rather than as a wager on lasting historical significance.", 11, 13]),
  choices=["a commitment in the face of that uncertainty", "a simple wish to enjoy the work today", "trust in the opinion of the critics", "the end of all risk", "a way to make money quickly"],
  answer=1,
  exp="오늘의 평가는 바뀔 수 있고 미래의 판단은 아직 알 수 없으므로, 작품을 사는 것은 불확실성 속에서 '책임 있게 판단을 내리는 일'입니다. ②는 글이 기념품과 대비한 태도이고, ③은 '선택은 결국 수집가 자신의 것'이라는 내용과 맞지 않습니다.")

add(R, 35, passage=p(35, [0, 1, 2, ('u', 3), ('u', 4), ('u', "A toddler usually learns to walk at around the age of one."), ('u', 5), ('u', "Apparently minor falls can therefore have more serious consequences for larger people."), 8, 9, 15]),
  answer=3,
  exp="몸이 커질수록 뼈의 강도보다 질량과 충격이 더 빨리 커지므로, 키 큰 사람에게 가벼운 넘어짐이 더 위험할 수 있다는 글입니다. ③은 아기가 걷기 시작하는 나이에 관한 이야기로 흐름과 관계가 없습니다.")

add(R, 36, given=s(36, 0) + ' ' + s(36, 1) + ' ' + s(36, 2),
  parts=[["A", "This sequence explains why the relation is sometimes compared to a conversation. " + s(36, 9) + " The relation between plant and insect only looks steady, because both sides keep facing challenges that shift over time."],
         ["B", s(36, 5) + ' ' + s(36, 6) + ' ' + s(36, 7)],
         ["C", s(36, 3) + ' ' + s(36, 4)]],
  answer=5,
  exp="(C) 표면·물질에 이어 이웃 식물이나 다른 곤충을 끌어들이는 방어 → (B) 'Over many generations' 방어가 살아남는 곤충을 바꾸고 식물도 다시 대응 → (A) 'This sequence'를 대화에 비유하는 정리 순서입니다.")

add(R, 37, given=s(37, 0) + ' ' + s(37, 1) + ' ' + s(37, 2),
  parts=[["A", s(37, 6) + ' ' + s(37, 7)],
         ["B", s(37, 3) + " Writing in an established genre offers a useful comparison. " + s(37, 5)],
         ["C", s(37, 13) + ' ' + s(37, 14)]],
  answer=2,
  exp="(B) 익숙한 요소를 뜻밖에 엮는 방법과 장르 글쓰기 비유 → (A) 'also' 공연 역시 문화적 습관에 기대므로 관객에 따라 효과가 다름 → (C) 규모만 키운다고 되지 않고 알아볼 만하면서 놀라워야 기억에 남는다는 정리 순서입니다.")

add(R, 38, given=s(38, 7),
  passage=p(38, [0, 'M', 1, 2, 3, 'M', 4, 'M', 5, 6, 'M', 8, 9, 'M', 13]),
  answer=4,
  exp="④ 앞에서 모서리를 둥글게 하거나 발코니를 두는 방법을 말했고, 주어진 문장의 'These measures'가 바로 그 방법들을 가리킵니다. ④ 뒤에서 그네 비유로 규칙적인 힘의 위험을 설명합니다.")

add(R, 39, given=s(39, 13),
  passage=p(39, ["Red has had an exceptional place in the historical development of Western color systems.", 1, 'M', 2, 3, 'M', 4, 5, 'M', 6, 7, 'M', 8, 'M']),
  answer=5,
  exp="⑤ 앞에서 다른 색들이 옷·예술·관습에서 비슷한 지위를 얻으며 위계가 바뀌었다고 했고, 주어진 문장의 'That change'가 그 변화를 가리킵니다. 색의 역사가 눈에 보이는 색만으로 설명되지 않는다는 결론이 마지막에 옵니다.")

add(R, 40, passage=p(40, [0, 1, "The label rare can therefore hide a financial reason for limited research.", 3, 4, 5, 6, 8, 10, 12, 13]),
  summary="Some illnesses receive little research because treating them promises little <<(A)>>, but AI could lower research costs and so <<(B)>> the range of diseases that researchers are willing to study.",
  ab=[["pain", "limit"], ["profit", "widen"], ["profit", "limit"], ["success", "reduce"], ["data", "widen"]],
  answer=2,
  exp="가난한 지역의 병은 기대 '수익(profit)'이 적어 연구가 소홀했지만, AI가 비용을 낮추면 연구할 수 있는 질병의 범위를 '넓힐(widen)' 수 있다는 글입니다.")

R.finish(["routine", "attentive", "independently", "instruction", "participant", "principle", "accomplish", "informed", "echolocation", "flexible", "investigation", "awareness", "consciousness", "exclusively", "unresolved", "inquiry", "impression", "associate", "manufacturer", "specialist", "aggressive", "hypothesis", "status", "identity", "constraint", "automatic", "refine", "tendency", "transaction", "provider", "premises", "insurance", "accommodation", "garment", "textile", "decoration", "fabric", "reserve", "entitled", "infer", "script", "poetic", "lyric", "conservation", "preservation", "restore", "diverge", "intervention", "proposal", "approve", "verbal", "facial", "interpretation", "frightened", "resemblance", "identification", "deliberately", "collector", "consensus", "commitment", "souvenir", "wager", "toddler", "impact", "frequency", "barrier", "substance", "offspring", "resist", "spectator", "genre", "spectacle", "collective", "rectangular", "rotate", "sway", "pigment", "hierarchy", "pharmaceutical", "revenue", "neglected"],
         mean={"rectangular": "직사각형의", "rotate": "회전하다"})
