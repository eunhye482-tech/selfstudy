# -*- coding: utf-8 -*-
# 초급 모의고사 11회 — 원본: 2023 고2 3월(2023-2-03) 20~24·29~40번 지문 17개를 같은 유형으로 각색
import sys; sys.path.insert(0, '/home/user/work/rounds')
from lib import Round, add
R = Round(11, sid='2023-2-03')
p = R.ps

add(R, 20, passage=p(20, [0, 1, 2, 3, 4, 5, 6, 7, 9, 8]),
  choices=["친구가 돕겠다고 하면 정중히 거절해야 한다.", "청소는 정해진 순서대로 해야 한다.", "하기 싫은 일도 받아들이면 더 나은 방법을 찾을 수 있다.", "화가 날 때는 일을 미루는 것이 좋다.", "힘든 일은 끝까지 혼자서 해내야 한다."],
  answer=3,
  exp="마지막 문장 'Accepting the task gives the student a chance to find a better way to finish it.'이 주장입니다. ⑤는 친구와 일을 나눌 수 있다는 내용과 반대이고, ②는 예시 속 방법일 뿐입니다.")

add(R, 21, passage=p(21, [0, 1, 2, 3, 4, 5, 6, ('r', 7, 'has made a change that matters to real people', '{_|has made a change that matters to real people}'), 8, 9]),
  choices=["has solved the water problem in every school", "has helped some children right away instead of waiting", "has found enough money to replace all the pipes", "has asked parents to pay for the repairs", "has decided to stop the plan until next year"],
  answer=2,
  exp="돈이 부족해 두 학교부터 수리했고, 그 학교 아이들은 이제 안전하게 물을 마실 수 있습니다. 즉 완벽한 계획을 기다리지 않고 일부 아이들을 바로 도운 것입니다. ①은 'The other schools still need help'와 맞지 않습니다.")

add(R, 22, passage=p(22, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]),
  choices=["과거의 성공에 머물지 말고 변화에 맞춰 계속 배워야 한다.", "컴퓨터는 언제나 일의 속도를 높여 준다.", "고객은 가격이 싼 물건을 먼저 고른다.", "관리자는 직원에게 새 기술을 가르쳐야 한다.", "오래 써 온 방식이 가장 안전하다."],
  answer=1,
  exp="마지막 문장 'Past success is helpful, but people and businesses need to keep learning as their work changes.'가 요지입니다. ⑤는 글과 반대이고, ②는 '언제나'라는 지나친 일반화입니다.")

add(R, 23, passage=p(23, [0, ('r', 1, 'The passage asks a narrower question', 'But there is a narrower question'), 2, 3, 4, 5, 6, 7, 8, 9]),
  choices=["ways to improve memory by eating fruit", "why fruit is the best food for older adults", "how to measure the size of the brain", "a question about eating large amounts of sweet fruit", "reasons older adults stop eating fruit"],
  answer=4,
  exp="과일은 건강에 좋지만, 단 과일을 많이 먹는 것에 대해서는 따져 볼 질문이 있다는 글입니다. ①·②는 글과 반대 방향이고, ③은 연구 방법에서 빌린 함정입니다.")

add(R, 24, passage=p(24, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]),
  choices=["How to Win More Fans", "Mistakes Make an Athlete Lose", "Why Coaches Should Listen to Fans", "Hide Your Weakness to Stay Strong", "When Attention Makes It Harder to Grow"],
  answer=5,
  exp="이긴 뒤 받는 관심 때문에 실수를 두려워해 오히려 발전하기 어려워질 수 있다는 글입니다. ④는 글이 문제라고 한 행동이고, ①은 글의 목적과 다릅니다.")

add(R, 29, passage=p(29, [('r', 0, 'finding', '{1|finding}'), ('r', 1, 'eating', '{2|eating}'), ('r', 2, 'makes', '{3|make}'), ('r', 3, 'to check', '{4|to check}'), 4, 5, ('r', 6, 'where', '{5|where}'), 7, 8]),
  answer=3,
  exp="③ 주어가 A berry(단수)이므로 makes가 되어야 합니다. ① imagine + 목적어 + -ing ② remember + 동명사(과거의 일) ④ time을 꾸미는 to부정사 ⑤ 간접의문문을 이끄는 where가 맞습니다.")

add(R, 30, passage=p(30, [0, 1, ('r', 2, 'so more people', 'so {1|fewer} people'), ('r', 3, 'record', '{2|record}'), 4, 5, ('r', 6, 'In the study described in the passage, store', 'In one study, store'), ('r', 7, 'better', '{3|better}'), ('r', 8, 'miss', '{4|miss}'), 9, ('r', 10, 'reflects', '{5|reflects}')]),
  answer=1,
  exp="근처 가게가 일주일 문을 닫으면 이 가게로 '더 많은(more)' 사람이 올 것입니다. 뒤의 'the chance of a busier week'가 단서입니다.")

add(R, 31, passage=p(31, [0, 1, 2, 3, 4, ('r', 5, 'a chance to practice making', 'a chance to <<>> making'), 6, 7, 8, 9]),
  choices=["avoid", "watch", "stop", "practice", "explain"],
  answer=4,
  exp="어른의 말보다 놀이를 통해 아이들이 직접 선택하는 것을 '연습할(practice)' 기회를 얻는다는 글입니다. ⑤는 어른이 하는 일(talk about rules)에 가깝습니다.")

add(R, 32, passage=p(32, [0, 1, 2, 3, 4, 5, 6, ('r', 7, 'may get the wrong idea about how the business is doing', 'may <<>>'), 8, 9, 10]),
  choices=["find more money to invest", "get the wrong idea about how the business is doing", "pay for more ads on the website", "see that no new cash comes in", "ask the companies to stop sharing space"],
  answer=2,
  exp="광고를 맞바꾸면 실제 돈은 들어오지 않는데 매출만 커 보이므로, 큰 매출 숫자만 보는 투자자는 회사 상황을 '잘못 이해할' 수 있습니다. ④는 투자자가 보지 못하는 사실입니다.")

add(R, 33, passage=p(33, [0, 1, 2, 3, 4, 5, 6, 7, ('r', 8, 'can give it a lasting place in social life', 'can <<>>'), 9, 10]),
  choices=["keep its rules a secret", "play it only on Saturday", "stop new people from joining", "change its rules every year", "give it a lasting place in social life"],
  answer=5,
  exp="여러 곳에서 하는 게임은 낯선 사람들을 이어 주므로, 큰 집단은 그 게임에 사회생활 속 '오래가는 자리'를 줍니다. ②는 작은 친구 모임의 예시에서 빌린 함정입니다.")

add(R, 34, passage=p(34, [0, 1, 2, ('r', 3, 'depend on whose life we are talking about', 'depend on <<>>'), 4, 5, 6, 7, 8]),
  choices=["how hot the desert is at noon", "what scientists measure first", "whose life we are talking about", "how many animals live there", "what people feel about the weather"],
  answer=3,
  exp="사람에게 너무 덥거나 추운 곳도 선인장이나 펭귄에게는 살 만한 곳이므로, '혹독하다'는 말은 '누구의 삶을 말하느냐'에 달려 있습니다. ①·⑤는 사람의 기준만 본 오답입니다.")

add(R, 35, passage=p(35, [0, 1, ('u', "Many cities are building wider roads so that people can drive faster."), ('u', 2), ('u', 3), ('u', 4), ('u', 6)]),
  answer=1,
  exp="글은 '규칙만 따르는 프로그램과 사람의 판단의 차이'에 관한 내용입니다. ①은 도로를 넓힌다는 이야기로 흐름에서 벗어납니다.")

add(R, 36, given=R.sent(36, 0) + ' ' + R.sent(36, 1),
  parts=[["A", R.sent(36, 5) + ' ' + R.sent(36, 6) + ' ' + R.sent(36, 7)],
         ["B", R.sent(36, 8) + ' ' + R.sent(36, 9)],
         ["C", R.sent(36, 2) + ' ' + R.sent(36, 3) + ' ' + R.sent(36, 4)]],
  answer=4,
  exp="약속만으로는 실패해(C 'The next evening ... the old pattern returns') 휴대폰을 옮기는 새 방법을 쓰고, (A) 'The new plan'이 여러 번 시도가 필요함을 말한 뒤, (B) 첫 주가 끝날 때 다시 점검하는 순서입니다.")

add(R, 37, given=R.sent(37, 0) + ' ' + R.sent(37, 1),
  parts=[["A", R.sent(37, 4) + ' ' + R.sent(37, 5) + ' ' + R.sent(37, 6) + ' ' + R.sent(37, 7)],
         ["B", R.sent(37, 2) + ' ' + R.sent(37, 3)],
         ["C", R.sent(37, 8) + ' ' + R.sent(37, 9) + ' ' + R.sent(37, 10)]],
  answer=2,
  exp="(B) 라벨을 비교하지만 먼저 '목표를 중요하게 여겨야' 한다, (A) 'Perhaps' 그 목표가 중요한 이유를 따라가면 가치와 감정에 닿는다, (C) 이성과 감정이 모두 작은 선택에 영향을 준다는 결론 순서입니다.")

add(R, 38, given=R.sent(38, 7),
  passage=p(38, [0, 'M', 1, 'M', 2, 'M', 3, 4, 'M', 5, 6, 'M', 8, 9, 10]),
  answer=5,
  exp="⑤ 앞에서 짧은 신호가 여러 종류의 물고기가 가까이 살 때 도움이 된다고 했고, 주어진 문장이 그 이유(멀리 있는 신호가 이웃의 메시지를 덮지 않음)를 설명합니다. 뒤의 'A short signal can work well in a crowded place'가 이를 정리합니다.")

add(R, 39, given=R.sent(39, 3),
  passage=p(39, [0, 'M', 1, 'M', 2, 'M', 4, 'M', 5, 'M', 6, 7, 8]),
  answer=3,
  exp="③ 뒤의 'Work that once took a week can then take a day'는 일을 더 적은 단계로 하는 방법을 찾은 두 번째 연구자의 결과이므로, 주어진 문장('Another researcher ...')이 ③에 와야 합니다.")

add(R, 40, passage=p(40, [0, 1, 2, 3, 4, 5, 6, 7, 9, 10, 11]),
  summary="We can tell up from down <<(A)>> because the body and nature give clear clues, but left and right are <<(B)>> to tell apart.",
  ab=[["easily", "harder"], ["slowly", "easier"], ["easily", "easier"], ["rarely", "harder"], ["slowly", "impossible"]],
  answer=1,
  exp="중력 덕분에 위아래는 '쉽게(easily)' 알지만, 자연에는 왼쪽·오른쪽을 알려 주는 단서가 적어 구별하기 '더 어렵다(harder)'는 글입니다.")

R.finish(["admit", "unwanted", "task", "accept", "replace", "pipe", "repair", "stage", "customer", "method", "skill", "success", "diet", "pattern", "memory", "attention", "weakness", "behave", "improve", "excuse", "berry", "unfamiliar", "predict", "tense", "harmless", "order", "average", "estimate", "combine", "brave", "revenue", "profit", "investor", "payment", "invent", "meaningful", "desert", "harsh", "condition", "measure", "lane", "promise", "habit", "battle", "goal", "value", "signal", "organ", "electric", "creative", "species", "gravity", "flip"],
         mean={})
