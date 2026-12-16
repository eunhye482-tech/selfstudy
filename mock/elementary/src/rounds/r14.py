# -*- coding: utf-8 -*-
# 초급 모의고사 14회 — 원본: 2023 고2 11월(2023-2-11) 20~24·29~40번 지문 17개를 같은 유형으로 각색
import sys; sys.path.insert(0, '/home/user/work/rounds')
from lib import Round, add
R = Round(14, sid='2023-2-11')
p = R.ps
s = R.sent

add(R, 20, passage=p(20, [0, 1, 3, 5, 6, 7, 8, 10, 11]),
  choices=["미래에 필요한 자원을 지키면서 식량을 생산할 방법을 찾아야 한다.", "농장은 동물보다 작물을 길러야 한다.", "비료를 더 많이 써서 생산량을 늘려야 한다.", "농촌을 떠나 도시에서 일자리를 찾아야 한다.", "날씨가 나빠지면 농사를 잠시 쉬어야 한다."],
  answer=1,
  exp="마지막 문장 'people must find ways to produce food while protecting the resources they will need in the future'가 주장입니다. ③은 땅을 해칠 수 있는 방법이고, ⑤는 'adapt its approaches'와 맞지 않습니다.")

add(R, 21, passage=p(21, [0, 1, 3, 4, 8, 9, ('r', 10, 'part of what makes the encounter matter', '{_|part of what makes the encounter matter}')]),
  choices=["a reason to stop looking at painful art", "the price people pay to see a famous painting", "the reason artists paint only happy scenes", "a way to forget hard experiences", "a reason why difficult art can change us"],
  answer=5,
  exp="고통을 보여 주는 작품을 끝까지 바라보는 어려움 자체가 우리를 바꾸고 오래 기억에 남게 한다는 뜻입니다. ①·④는 글과 반대이고, ③은 'others show pain'과 맞지 않습니다.")

add(R, 22, passage=p(22, [0, 1, 2, 3, 4, 5, 6, 8, 9, 10]),
  choices=["시장은 해가 뜰 때 문을 열어야 한다.", "물시계가 기계식 시계보다 더 정확했다.", "옛날 상인들은 손님과의 약속을 잘 지켰다.", "공공 시계는 사람들이 일과 생활의 시간을 함께 맞추게 해 주었다.", "시계가 발명되면서 사람들이 더 바빠졌다."],
  answer=4,
  exp="공공 시계가 울리면서 모두가 같은 신호로 시장을 열고 약속을 정할 수 있게 되었다는 것이 요지입니다. 마지막 문장 'a way to organize work, trade, and public life'가 핵심입니다.")

add(R, 23, passage=p(23, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]),
  choices=["why shopping carts were hard to make", "how seeing others use something new helps people accept it", "the history of baby carriages", "ways stores can save money on workers", "why older people enjoy shopping"],
  answer=2,
  exp="광고로는 바뀌지 않던 사람들이 자신과 비슷한 사람들이 카트를 쓰는 모습을 보고 받아들였다는 글입니다. ①은 'The cart had always worked'와 맞지 않습니다.")

add(R, 24, passage=p(24, [0, 1, 2, 3, 4, 6, 7, 9, 8, 10, 11]),
  choices=["Robots Will Replace Human Friends", "How to Build a Cartoon Robot", "A Helpful Robot Should Look Like a Machine", "Why Children Love Robots", "Care Robots Cost Too Much"],
  answer=3,
  exp="돌봄 로봇이 사람처럼 보이면 진짜 친구라고 착각하게 되므로, 기계임을 분명히 보여 주는 모습이어야 한다는 글입니다. ①은 글이 걱정하는 착각이고, ②는 예시에서 빌린 함정입니다.")

add(R, 29, passage=p(29, [('r', 0, 'found', '{1|finding}'), ('r', 1, 'defend', '{2|defend}'), ('r', 3, 'that pass', '{3|that} pass'), 4, ('r', 5, 'removed', '{4|removed}'), ('r', 7, 'ends', '{5|ends}'), 9, 10]),
  answer=1,
  exp="① 단백질이 식물에서 '발견되는' 것이므로 수동의 의미인 과거분사 found가 되어야 합니다. ② help + 목적어 + 동사원형 ③ 주격 관계대명사 that ④ 과거 removed ⑤ starts와 나란한 ends가 맞습니다.")

add(R, 30, passage=p(30, [('r', 0, 'hard', '{1|hard}'), 1, ('r', 2, 'settle', '{2|settle}'), ('r', 3, 'private', '{3|private}'), 4, 5, ('r', 6, 'harder', '{4|easier}'), ('r', 7, 'loss', '{5|loss}'), 8, 9]),
  answer=4,
  exp="공공장소의 감시 카메라는 오랫동안 계속 녹화하므로, 사진을 찍어도 되는지의 문제를 무시하기 '더 어렵게(harder)' 만들었습니다.")

add(R, 31, passage=p(31, [0, 1, 2, 3, 4, 6, 7, 8, ('r', 9, 'may reveal', 'may <<>>'), 10]),
  choices=["hide", "reveal", "create", "ignore", "forget"],
  answer=2,
  exp="기적이라고 이름 붙이지 않고 계속 살펴보면 처음에 숨어 있던 원인을 '드러낼(reveal)' 수 있습니다. ①은 'hidden at first'에서 빌린 반대말 함정입니다.")

add(R, 32, passage=p(32, [0, 1, 2, 3, 4, 5, 6, 7, 9, ('r', 10, 'where each part of it came from', '<<>>')]),
  choices=["how long ago the event happened", "who told the story first", "why the witness was there", "how many people saw the event", "where each part of it came from"],
  answer=5,
  exp="목격자의 기억에는 다른 사람에게 들은 내용(빨간 가방)이 섞일 수 있으므로, 기억의 '각 부분이 어디에서 왔는지' 물어야 합니다.")

add(R, 33, passage=p(33, [0, 1, 2, 3, 4, 5, 7, 8, 9, 10, ('r', 11, 'keeping the observed result separate', 'keeping <<>> separate')]),
  choices=["the color of the car", "what the dealer thinks", "the observed result", "the price of the car", "the number of accidents"],
  answer=3,
  exp="주황색 차에 결함이 적다는 '관찰된 결과'와, 그 이유를 설명하는 아직 시험되지 않은 이야기들을 따로 떼어 생각해야 한다는 글입니다. ①은 예시 속 낱말입니다.")

add(R, 34, passage=p(34, [0, 1, 2, 3, 4, 5, ('r', 7, 'has a chance to reach old age', '<<>>'), 8, 10, 11]),
  choices=["has a chance to reach old age", "has wings to fly away", "lives near other animals", "eats enough food every day", "has many young"],
  answer=1,
  exp="쥐는 늙기 전에 잡아먹히는 경우가 많아 노년의 건강을 돕는 변화가 쓸모없지만, 박쥐는 오래 살 수 있어 그 혜택을 받습니다. 즉 '늙을 때까지 살 기회'가 있어야 합니다. ②는 박쥐가 오래 사는 이유일 뿐입니다.")

add(R, 35, passage=p(35, [0, 1, ('u', 3), 4, ('u', 5), ('u', 7), ('u', "Teenagers usually need more sleep than adults do."), ('u', 8), 9]),
  answer=4,
  exp="글은 '성격과 습관을 바꿀 수 있는 시기가 생각보다 길다'는 내용입니다. ④는 십 대의 잠에 관한 이야기로 흐름에서 벗어납니다.")

add(R, 36, given=s(36, 1) + ' ' + s(36, 2),
  parts=[["A", s(36, 6) + ' ' + s(36, 7) + ' ' + s(36, 8)],
         ["B", s(36, 3) + ' ' + s(36, 4) + ' ' + s(36, 5)],
         ["C", s(36, 9) + ' ' + s(36, 10)]],
  answer=2,
  exp="(B) 'Yet' 작아지는 동물도 있고 원인은 열, 알프스의 기온 상승, (A) 샤무아가 더위를 피해 쉬느라 먹이 찾을 시간이 줄어 작아짐, (C) 'The case'로 정리하는 순서입니다.")

add(R, 37, given=s(37, 0) + ' ' + s(37, 1),
  parts=[["A", s(37, 9) + ' ' + s(37, 10)],
         ["B", s(37, 5) + ' ' + s(37, 6) + ' ' + s(37, 7)],
         ["C", s(37, 2) + ' ' + s(37, 3) + ' ' + s(37, 4)]],
  answer=5,
  exp="(C) 더 많이 모을 때의 예로 특별한 카메라 소개, (B) 'The file'이 나중에 초점을 고를 수 있게 함, (A) 'In much the same way' 데이터도 많이 모으면 나중의 질문에 답할 수 있다는 순서입니다.")

add(R, 38, given=s(38, 4),
  passage=p(38, [0, 'M', 2, 'M', 3, 'M', 5, 'M', 6, 'M', 7, 8]),
  answer=3,
  exp="③ 앞에서 남을 돕고 성장시키려는 마음이 리더십을 돕는다고 했고, 주어진 문장의 'This idea'가 이를 받습니다. ③ 뒤 'A manager who follows it'의 it이 servant leadership입니다.")

add(R, 39, given=s(39, 5),
  passage=p(39, [0, 1, 2, 3, ('r', 4, 'The passage argues that there', 'There'), 'M', 6, 'M', 7, 'M', 8, 'M', 9, 'M', 10]),
  answer=1,
  exp="① 앞은 오차를 조금 받아들일 만한 경우가 있다는 말이고, 주어진 문장은 그 이유(아주 엄격하면 많이 재기 어렵다)입니다. ① 뒤 'A less exact method'가 그 대안으로 이어집니다.")

add(R, 40, passage=p(40, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]),
  summary="People who <<(A)>> to a group tend to gain a good reputation, so they are more likely to be <<(B)>> by others later.",
  ab=[["refuse", "trusted"], ["contribute", "blamed"], ["refuse", "chosen"], ["contribute", "trusted"], ["listen", "ignored"]],
  answer=4,
  exp="모두를 위해 더 많이 낸 사람이 나중에 더 많은 돈을 맡고 동료나 리더로 뽑혔으므로, 집단에 '기여하는(contribute)' 사람은 '신뢰받습니다(trusted)'.")

R.finish(["harvest", "rural", "material", "scarce", "damage", "adapt", "population", "resource", "injustice", "uncomfortable", "suffering", "grief", "mechanical", "signal", "schedule", "invention", "organize", "entrance", "advertise", "habit", "device", "familiar", "doubt", "acceptable", "robot", "appearance", "harm", "trust", "protein", "defend", "symptom", "evidence", "permission", "border", "private", "privacy", "safety", "miracle", "reveal", "witness", "detail", "fade", "pattern", "accident", "predator", "disease", "survive", "character", "personality", "trend", "degree", "random", "sample", "focus", "leader", "humility", "precision", "measurement", "reputation", "contribution", "punishment"],
         mean={"mechanical": "기계식의"})
