# -*- coding: utf-8 -*-
# 초급 모의고사 19회 — 원본: 2023 고3 6월(2023-3-06) 20~24·29~40번 지문 17개를 같은 유형으로 각색
import sys; sys.path.insert(0, '/home/user/work/rounds')
from lib import Round, add
R = Round(19, sid='2023-3-06')
p = R.ps
s = R.sent

add(R, 20, passage=p(20, [0, 1, 2, 4, 5, 6, 7, 8, 9, 10]),
  choices=["한 가지 기술에만 집중해야 전문가가 된다.", "여러 분야를 조금씩 경험하는 것이 가장 좋다.", "음악과 수학은 따로 배워야 한다.", "한 분야를 깊이 익히면서 다른 분야의 생각도 넘나들어야 한다.", "어른은 아이에게 쉬운 과제만 주어야 한다."],
  answer=4,
  exp="한 분야만 파거나 이것저것 조금씩만 하는 것 모두 문제이므로, 깊이 있는 연습과 분야 사이의 이동을 함께 해야 한다는 글입니다. ①·②는 글이 각각 문제로 지적한 두 극단입니다.")

add(R, 21, passage=p(21, [0, ('r', 1, 'a bundle of sticks', '{_|a bundle of sticks}'), 2, 3, 4, 5, 6, 7, 9, 11, 12, 13]),
  choices=["a pile of wood on the land", "a tool for building a fence", "a single right that belongs to one person", "the price of the land", "many separate rights that can belong to different people"],
  answer=5,
  exp="막대 하나하나가 팔 권리, 빌려줄 권리, 들어갈 권리 같은 서로 다른 권리를 뜻하고, 이것들은 나뉘어 여러 사람에게 속할 수 있습니다. ③은 글이 바로잡으려는 생각입니다.")

add(R, 22, passage=p(22, [0, 1, 2, 4, 5, 6, 7, 8, 9, 10, 11]),
  choices=["인터넷에서는 낯선 사람과 대화하지 말아야 한다.", "온라인 정보도 출처를 확인하며 신중하게 판단해야 한다.", "아는 척하는 낯선 사람은 바로 피해야 한다.", "친숙하게 느껴지는 메시지는 믿어도 된다.", "인터넷 정보는 모두 거짓이다."],
  answer=2,
  exp="길에서 낯선 사람에게 하듯, 온라인에서도 출처를 확인하고 잠시 멈춰 판단해야 한다는 것이 요지입니다. ④는 'can sound familiar without having the connection'과 반대이고, ⑤는 지나친 일반화입니다.")

add(R, 23, passage=p(23, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]),
  choices=["how a museum chooses objects to show", "why visitors enjoy museum shops", "why a museum tends to spend less on unseen storage", "ways to make an exhibition more popular", "the history of a famous museum"],
  answer=3,
  exp="박물관은 손님을 끄는 전시에 돈을 쓰기 쉬워, 보이지 않는 수장고 관리에는 자원이 덜 간다는 글입니다. ②·④는 예시에서 빌린 함정입니다.")

add(R, 24, passage=p(24, [0, 2, 3, 4, 5, 6, 7, 9, 10, 11]),
  choices=["More Travel Does Not Mean Better Access", "Build More Roads for a Stronger Economy", "Why People Love Long Trips", "How to Save Time in Traffic", "A Fast Way to the Clinic"],
  answer=1,
  exp="이동이 많아도 사람들이 필요한 곳에 쉽게 갈 수 있다는 뜻은 아니라는 글입니다. ②는 글이 의문을 제기하는 생각이고, ⑤는 예시에서 빌린 함정입니다.")

add(R, 29, passage=p(29, [('r', 0, 'they lack', 'they {1|lack}'), ('r', 1, 'going', '{2|going}'), ('r', 2, 'shown', '{3|shown}'), ('r', 3, 'Tin Man has shown', 'Tin Man has {4|show}'), 4, 6, ('r', 7, 'are visible', '{5|are} visible'), 8, 10]),
  answer=4,
  exp="④ 현재완료(has + 과거분사)이므로 shown이 되어야 합니다. ① 관계절의 동사 lack ② keep + 동명사 ③ have already shown ⑤ 복수 주어 The qualities에 맞춘 are가 맞습니다.")

add(R, 30, passage=p(30, [0, ('r', 1, 'very little', 'very {1|little}'), ('r', 2, 'collect', '{2|collect}'), 3, ('r', 5, 'has less autonomy', 'has {3|more} autonomy'), ('r', 6, 'useful', '{4|useful}'), 7, ('r', 8, 'survive', '{5|survive}'), 9, 11]),
  answer=3,
  exp="설계자가 넣어 준 것에 크게 의존하는 시스템은 주변에서 배우는 시스템보다 스스로 움직이는 힘(autonomy)이 '더 적습니다(less)'. 앞에서 로봇이 관찰로 경로를 바꾼다는 내용이 단서입니다.")

add(R, 31, passage=p(31, [0, 2, 3, 4, 5, 6, 8, 9, 10, ('r', 11, 'gain importance', 'gain <<>>')]),
  choices=["prices", "problems", "rules", "speed", "importance"],
  answer=5,
  exp="음식이나 돈 같은 현실적 필요는 그대로지만, 경험과 가치, 개인의 선택이 '중요성(importance)'을 얻는다는 글입니다.")

add(R, 32, passage=p(32, [0, 1, 2, 3, ('r', 4, 'trust built through repeated work and sharing', '<<>>'), 6, 7, 8, 9, 11, 12]),
  choices=["a written record of every gift", "trust built through repeated work and sharing", "money paid by the bank", "rules made by the town", "the help of strangers"],
  answer=2,
  exp="누가 얼마나 도왔는지 적지 않으므로, 구성원들은 '반복된 일과 나눔으로 쌓인 신뢰'에 기댑니다. ①은 바로 앞 문장과 반대입니다.")

add(R, 33, passage=p(33, [0, 1, 2, 3, 4, 5, 6, ('r', 7, 'the participation of an audience', '<<>>'), 8, 10]),
  choices=["the participation of an audience", "a careful measurement", "the same method for everyone", "a famous artist", "a large museum"],
  answer=1,
  exp="독자가 가져오는 것이 경험을 함께 만들므로, 예술 작품은 '감상자의 참여'가 필요합니다. ②·③은 과학이 추구하는 쪽의 내용입니다.")

add(R, 34, passage=p(34, [0, 1, 2, 4, 5, 6, 7, ('r', 8, 'the image does not give by itself', '<<>>'), 9]),
  choices=["our eyes always give us", "the person tells us", "everyone already has", "the image does not give by itself", "comes only from sight"],
  answer=4,
  exp="멀리 있는 사람이 작아 보여도 실제 크기는 거리와 원근에 대한 지식으로 판단하므로, 올바른 판단은 '눈에 보이는 모습만으로는 주어지지 않는' 정보에 달려 있습니다. ⑤는 반대입니다.")

add(R, 35, passage=p(35, [0, 1, 2, 3, ('u', 6), ('u', "Many music teachers give lessons at home after school."), ('u', 7), ('u', 8), ('u', 9), 10]),
  answer=2,
  exp="글은 '연습으로 동작이 익숙해지면 주의를 덜 써서 여러 기술을 함께 할 수 있다'는 내용입니다. ②는 방과 후 음악 수업 이야기로 흐름에서 벗어납니다.")

add(R, 36, given=s(36, 0) + ' ' + s(36, 1),
  parts=[["A", s(36, 7) + ' ' + s(36, 8) + ' ' + s(36, 9)],
         ["B", s(36, 5) + ' ' + s(36, 6)],
         ["C", s(36, 2) + ' ' + s(36, 4)]],
  answer=5,
  exp="(C) 기능이 늘수록 확인할 조건이 많고 예상치 못한 결과가 생김, (B) 'Either way' 그 영향은 차나 환자에게까지 미침, (A) 그래서 시험과 오류 수정이 더 중요해진다는 순서입니다.")

add(R, 37, given=s(37, 0) + ' ' + s(37, 1),
  parts=[["A", s(37, 7) + ' ' + s(37, 8)],
         ["B", s(37, 2) + ' ' + s(37, 3).replace('The passage notes that a blush', 'A blush')],
         ["C", s(37, 4) + ' ' + s(37, 5) + ' ' + s(37, 6)]],
  answer=3,
  exp="(B) 얼굴이 붉어지는 것은 당사자에게는 문제처럼 보임, (C) 'Other people'은 오히려 사과처럼 좋게 받아들임, (A) 그래서 부끄럽지만 실수를 쉽게 용서받게 된다는 순서입니다.")

add(R, 38, given=s(38, 2),
  passage=p(38, [0, 1, 'M', ('r', 3, 'The passage says that people', 'People'), 'M', 6, 'M', 7, 'M', 8, 'M', 9]),
  answer=1,
  exp="① 앞에서 규칙을 적고 역할을 정해 지키게 하는 집단을 말했고, 주어진 문장은 'this way'로 그 예(법원 같은 기관)를 듭니다. ① 뒤 'People can also learn ... without a formal set of lessons'가 대조됩니다.")

add(R, 39, given=s(39, 4),
  passage=p(39, [0, 'M', ('r', 1, 'The passage describes water and nutrients as', 'Water and nutrients are'), 'M', 2, 'M', 3, 'M', 5, 'M', 7, 11, 9]),
  answer=4,
  exp="④ 앞에서 어떤 나무는 빨리 자란다고 했고, 주어진 문장은 'Others' 다른 나무는 도움을 잃고 약해진다는 대조입니다. ④ 뒤 'Even some fast-growing trees ...'로 이어집니다.")

add(R, 40, passage=p(40, [0, 1, 2, 3, 4, 5, 6, 7, 9, 10]),
  summary="Living things have <<(A)>> features from the past, so a feature that helps them now can become a <<(B)>> when conditions change.",
  ab=[["lost", "gift"], ["inherited", "limit"], ["inherited", "strength"], ["designed", "limit"], ["chosen", "reward"]],
  answer=2,
  exp="동물은 이전 환경에서 생긴 특징을 '물려받았으며(inherited)', 코알라의 먹이처럼 지금은 도움이 되는 특징도 환경이 바뀌면 '한계(limit)'가 될 수 있다는 글입니다.")

R.finish(["skill", "opposite", "vague", "rhythm", "challenge", "productive", "flexible", "ownership", "complicated", "separate", "permission", "property", "stranger", "harmless", "source", "reliable", "pause", "collection", "storage", "exhibition", "equipment", "budget", "visible", "economy", "distance", "pollution", "convenient", "access", "courage", "reveal", "quality", "route", "entrance", "autonomy", "random", "survive", "unfamiliar", "ethical", "environment", "salary", "purchase", "practical", "harvest", "household", "trust", "cooperation", "relationship", "measure", "participation", "audience", "distance", "perspective", "appearance", "judgment", "attention", "experienced", "combine", "feature", "failure", "embarrassing", "blush", "apology", "forgive", "institution", "standard", "nutrient", "insect", "inherited", "reliable", "scarce"],
         mean={"productive": "생산적인", "blush": "얼굴이 붉어지다", "forgive": "용서하다", "inherited": "물려받은"})
