# -*- coding: utf-8 -*-
# 초급 모의고사 13회 — 원본: 2023 고2 9월(2023-2-09) 20~24·29~40번 지문 17개를 같은 유형으로 각색
import sys; sys.path.insert(0, '/home/user/work/rounds')
from lib import Round, add
R = Round(13, sid='2023-2-09')
p = R.ps
s = R.sent

add(R, 20, passage=p(20, [0, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13, 11]),
  choices=["지각하는 직원에게는 엄격한 벌을 주어야 한다.", "직원은 늦을 때 반드시 미리 연락해야 한다.", "관리자는 직원의 성격을 정확히 파악해야 한다.", "회의는 짧게 자주 하는 것이 좋다.", "관리자는 사람의 성격이 아니라 바꿀 수 있는 행동에 대해 말해야 한다."],
  answer=5,
  exp="마지막 문장 'A meeting about actions can be more helpful than a meeting about what kind of person someone is.'가 주장입니다. ③은 글이 피하라고 한 태도이고, ②는 예시 속 해결책 하나일 뿐입니다.")

add(R, 21, passage=p(21, [0, 1, 3, 4, 5, 6, 7, 8, ('r', 10, 'only part of what makes a forest strong', '{_|only part of what makes a forest strong}'), 11, 12]),
  choices=["the reason beech trees grow faster than other trees", "a sign that the forest needs more beech trees", "something that matters only to old trees", "not enough, because a mix of trees helps the forest recover", "the main cause of illness in trees"],
  answer=4,
  exp="한 종류의 나무만 잘 자라면 병이 돌 때 숲 전체가 위험해지고, 다른 나무들이 남아 있어야 숲이 회복됩니다. 즉 한 종류의 번성만으로는 '충분하지 않다'는 뜻입니다. ②는 글과 반대입니다.")

add(R, 22, passage=p(22, [0, 1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]),
  choices=["시험 결과를 미리 상상하면 성적이 오른다.", "공부를 시작하기 전에 충분히 쉬어야 한다.", "즐거운 미래를 상상하는 것만으로는 부족하고 실제로 행동해야 한다.", "꿈은 크게 꿀수록 좋다.", "어려운 문제는 건너뛰고 쉬운 문제부터 풀어야 한다."],
  answer=3,
  exp="미래를 즐겁게 상상하는 것과 그 목표에 다가가는 것은 다른 활동이며, 꿈을 이루려면 실제로 할 수 있는 한 걸음이 필요하다는 것이 요지입니다. ①은 글과 반대입니다.")

add(R, 23, passage=p(23, [0, 1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]),
  choices=["benefits of buying food that is already prepared", "why families should cook every meal at home", "how to cook a full meal quickly", "the history of women's paid work", "the dangers of eating fast food"],
  answer=1,
  exp="이미 준비된 음식을 사면 시간이 생기고, 다툼이 줄고, 새로운 음식도 먹어 볼 수 있다는 장점을 다룬 글입니다. ②는 글과 반대이고, ④는 예시 일부만 넓힌 오답입니다.")

add(R, 24, passage=p(24, [0, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13]),
  choices=["Cheap Products Are Always Better", "Your Purchase Is Also a Choice to Support", "How to Save Paper at Home", "Why Companies Build Toilets", "Never Buy Plastic Again"],
  answer=2,
  exp="물건을 사는 것은 그 회사에 돈을 주는 일이므로, 무엇을 지지할지 고르는 선택이기도 하다는 글입니다. ①은 '항상'이라는 지나친 일반화이고, ③·⑤는 예시에서 빌린 함정입니다.")

add(R, 29, passage=p(29, [('r', 0, 'whether', '{1|whether}'), 2, ('r', 3, 'buying', '{2|buying}'), 4, ('r', 5, 'goes bad', '{3|goes} bad'), ('r', 6, 'be made', 'be {4|made}'), ('r', 7, 'can add', 'can {5|adds}'), 10, 12]),
  answer=5,
  exp="⑤ 조동사 can 뒤에는 동사원형이 와야 하므로 add가 되어야 합니다. ① '~인지'를 뜻하는 whether ② imagine + 동명사 ③ much of it(단수)에 맞춘 goes ④ 수동태 be made가 맞습니다.")

add(R, 30, passage=p(30, [0, ('r', 1, 'gradually', '{1|gradually}'), 3, 4, ('r', 5, 'awake', '{2|awake}'), 6, 7, ('r', 8, 'for a long time', 'for a {3|short} time'), ('r', 9, 'add', '{4|add}'), 10, ('r', 12, 'different at bedtime', '{5|different} at bedtime'), 13]),
  answer=3,
  exp="몸이 카페인을 느리게 없애는 사람은 아침에 마신 커피의 효과를 '오랫동안(long)' 느낍니다. 바로 뒤 '두 번째 커피가 아직 몸에 남은 것에 더해진다'가 단서입니다.")

add(R, 31, passage=p(31, [0, 1, 3, 4, 5, 6, 7, 8, 9, 10, 11, ('r', 12, 'truly desire', 'truly <<>>'), 13]),
  choices=["desire", "avoid", "wear", "sell", "copy"],
  answer=1,
  exp="남과 다르게 보이려고만 고르면 오히려 광고가 정한 대로 사게 되므로, 진짜 독립은 자신이 정말 '원하는(desire)' 것을 묻는 데서 시작됩니다. ②는 첫 문장에서 빌린 함정입니다.")

add(R, 32, passage=p(32, [0, 1, 3, 4, 5, 6, 7, 8, 9, ('r', 10, 'practice for the thinking', '<<>>'), 11, 12]),
  choices=["a break from the thinking", "a reason to skip the thinking", "a copy of the work", "practice for the thinking", "the end of the thinking"],
  answer=4,
  exp="이웃 사이의 오해처럼 실제 생활에서 본 일 덕분에 이야기를 쉽게 따라갈 수 있으므로, 일상은 이야기가 요구하는 생각을 위한 '연습'이 됩니다.")

add(R, 33, passage=p(33, [0, 1, 3, 4, 5, 6, 7, 8, 9, 10, ('r', 11, 'harder for the bat to detect', '<<>>'), 12, 13]),
  choices=["easier for the bat to catch", "harder for the bat to detect", "able to hear the bat better", "fly faster at night", "send out its own sound"],
  answer=2,
  exp="나방 날개의 비늘과 부드러운 털이 소리를 흡수하면 되돌아가는 소리가 약해져, 박쥐가 나방을 '찾기 어려워집니다'. ①은 반대 결과이고, ③은 다른 방어 수단(청각)입니다.")

add(R, 34, passage=p(34, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 13, ('r', 14, 'What you searched for', '<<>>')]),
  choices=["How fast you walk", "How many shops there are", "The color of the door", "The weather outside", "What you searched for"],
  answer=5,
  exp="파란 문을 찾으면 파란 문이 눈에 띄듯, 무엇을 '찾고 있었는지'가 보는 것과 기억하는 것을 정합니다. ③은 예시 속 대상일 뿐입니다.")

add(R, 35, passage=p(35, [0, 3, ('u', 4), ('u', 5), ('u', "Farmers in many towns enjoyed a festival after the harvest."), ('u', 6), ('u', 8), 11]),
  answer=3,
  exp="글은 '세금을 걷으려면 생산량을 알고 기록하는 체계가 필요하다'는 내용입니다. ③은 추수 뒤의 축제 이야기로 흐름에서 벗어납니다.")

add(R, 36, given=s(36, 3) + ' ' + s(36, 4),
  parts=[["A", s(36, 5) + ' ' + s(36, 6)],
         ["B", s(36, 10) + ' ' + s(36, 11)],
         ["C", s(36, 7) + ' ' + s(36, 8) + ' ' + s(36, 9)]],
  answer=1,
  exp="(A) 그 차이로 어디서 먹을지 정하고 광고로 미리 알 수 있음, (C) 'The shop has to pay'로 광고 비용과 가격, 그래도 손님에게 이익, (B) 다른 사람은 다른 가게를 고르고 광고가 도움이 된다는 정리 순서입니다.")

add(R, 37, given=s(37, 3) + ' ' + s(37, 4),
  parts=[["A", s(37, 7) + ' ' + s(37, 9)],
         ["B", s(37, 10) + ' ' + s(37, 11) + ' ' + s(37, 12)],
         ["C", s(37, 5) + ' ' + s(37, 6)]],
  answer=4,
  exp="(C) 컴퓨터가 그 규칙으로 여러 계획을 만듦, (A) 건축가가 그중 목적에 맞는 것을 고름, (B) 'Software helped produce the options'로 사람이 여전히 결정한다는 정리 순서입니다.")

add(R, 38, given=s(38, 4),
  passage=p(38, [0, 1, 'M', 3, 'M', 5, 'M', 6, 'M', 7, 'M', 12, 13]),
  answer=2,
  exp="② 앞에서 갑자기 큰 소리를 듣는 상황을 상상하게 했고, 주어진 문장의 'the noise'가 이를 받습니다. ② 뒤 '모든 원인을 묻기 전에 무엇을 할지 찾는다'로 이어집니다.")

add(R, 39, given=s(39, 8),
  passage=p(39, [0, 2, 'M', 3, 'M', 4, 'M', 5, 'M', 6, 7, 'M', 9, 11, 12, 13]),
  answer=5,
  exp="⑤ 앞에서 일을 잘 해내면 자랑스러움을 느낀다고 했고, 주어진 문장의 'That feeling'이 그 자랑스러움을 받아 다음 일을 맡고 싶게 만든다고 이어집니다.")

add(R, 40, passage=p(40, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 12]),
  summary="People may give after a disaster to <<(A)>> others who are in trouble or to feel less <<(B)>> themselves.",
  ab=[["blame", "happy"], ["support", "calm"], ["support", "upset"], ["ignore", "upset"], ["copy", "tired"]],
  answer=3,
  exp="재난 뒤에 돕는 이유는 어려운 사람을 '돕기(support)' 위해서일 수도, 자신의 '속상한(upset)' 마음을 덜기 위해서일 수도 있다는 글입니다.")

R.finish(["describe", "careless", "delay", "expect", "illness", "recover", "condition", "shade", "replace", "outcome", "pleasure", "relax", "progress", "prepared", "reduce", "argument", "purchase", "support", "package", "waste", "estimate", "storage", "remove", "gradually", "awake", "advertisement", "independent", "desire", "character", "relationship", "purpose", "episode", "familiar", "moth", "echo", "absorb", "defense", "detect", "background", "unexpected", "record", "ruler", "tax", "harvest", "collect", "budget", "design", "software", "urgent", "focus", "stress", "involved", "feedback", "proud", "disaster", "comfort", "receiver"],
         mean={"prepared": "준비된"})
