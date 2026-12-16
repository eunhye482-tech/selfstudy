# -*- coding: utf-8 -*-
# 초급 모의고사 17회 — 원본: 2023 고3 3월(2023-3-03) 20~24·29~40번 지문 17개를 같은 유형으로 각색
import sys; sys.path.insert(0, '/home/user/work/rounds')
from lib import Round, add
R = Round(17, sid='2023-3-03')
p = R.ps
s = R.sent

add(R, 20, passage=p(20, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12]),
  choices=["토론에서는 끝까지 자신의 주장을 지켜야 한다.", "토론은 자신의 믿음을 점검하는 기회이므로 생각을 바꿀 준비를 해야 한다.", "증거가 부족하면 토론을 하지 말아야 한다.", "경기에 진 이유는 준비 부족에서 찾아야 한다.", "친구와의 논쟁은 되도록 피하는 것이 좋다."],
  answer=2,
  exp="'a person must be ready to give up the comfort of being certain'과 마지막 문장이 주장입니다. ①은 글과 반대이고, ④는 예시 속 학생의 잘못된 생각입니다.")

add(R, 21, passage=p(21, [0, 1, 2, 3, 4, ('r', 5, 'goes through the group', '{_|goes through the group}'), 6, 7, 8, 9, 10]),
  choices=["is paid back by the same classmate", "is forgotten by everyone in the class", "makes the group smaller", "is shared only with close friends", "comes back from other people who heard about the kindness"],
  answer=5,
  exp="노트를 빌려준 친구에게서가 아니라, 그 소문을 들은 다른 무리의 친구에게서 도움이 돌아온다는 뜻입니다. ①은 'rather than straight back from the person'과 반대입니다.")

add(R, 22, passage=p(22, [0, 1, 2, 3, 6, 7, 8, 9, 11, 12]),
  choices=["맑은 날에는 기분이 좋아지므로 밖에 나가야 한다.", "친구가 화를 내면 그 이유를 바로 물어보아야 한다.", "기분은 날씨에 따라서만 달라진다.", "기분의 원인을 알아차리지 못하면 판단이 엉뚱한 쪽으로 흐를 수 있다.", "감정은 진짜 경험이 아니므로 믿지 말아야 한다."],
  answer=4,
  exp="기분이 어디서 왔는지 모르면 그 기분이 세상에 대해 무언가를 말해 주는 것처럼 느껴져 판단이 달라진다는 것이 요지입니다. ⑤는 'A feeling is a real experience'와 반대이고, ③은 지나친 일반화입니다.")

add(R, 23, passage=p(23, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]),
  choices=["thinking as a conversation with other people", "how to write a good exam answer", "why people should think alone", "the best way to teach a partner", "problems with working in groups"],
  answer=1,
  exp="생각과 글쓰기는 대화의 형태를 띠며, 다른 사람을 생각의 일부로 활용할 수 있다는 글입니다. ③은 첫 문장의 통념으로 글이 반박하는 내용입니다.")

add(R, 24, passage=p(24, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]),
  choices=["Why Exercise Bikes Waste Energy", "How to Build a Battery", "Catching the Energy in Our Steps", "Climbing Stairs Makes You Strong", "Electricity Is Everywhere"],
  answer=3,
  exp="걸음이나 운동할 때 버려지는 에너지를 모아 쓰는 '에너지 하베스팅'을 다룬 글입니다. ①은 실내 자전거를 좋은 예로 든 글과 반대이고, ②는 일부 내용만 다룹니다.")

add(R, 29, passage=p(29, [('r', 0, 'studied', '{1|studied}'), 2, ('r', 3, 'trained', '{2|trains}'), ('r', 4, 'visible', '{3|visible}'), ('r', 5, 'to see', '{4|to see}'), 6, ('r', 7, 'learning', '{5|learning}'), 8]),
  answer=2,
  exp="② 8~12세기의 일이고 주어가 Schools(복수)이므로 trained가 되어야 합니다. ① 과거 studied ③ be동사 뒤 형용사 ④ 가목적어 it의 진목적어 to see ⑤ 전치사 of 뒤 동명사가 맞습니다.")

add(R, 30, passage=p(30, [0, 1, ('r', 2, 'benefits', '{1|benefits}'), ('r', 4, 'brighter', '{2|brighter}'), ('r', 5, 'evidence', '{3|evidence}'), 6, ('r', 7, 'let down', '{4|let down}'), 8, ('r', 9, 'simpler', '{5|harder}'), 10]),
  answer=5,
  exp="광고를 보고 물건을 사는 일은 왜 그것이 필요한지 묻는 것보다 '더 쉬울(simpler)' 수 있다는 흐름입니다. harder는 반대입니다.")

add(R, 31, passage=p(31, [0, 2, 3, ('r', 4, 'in our ignorance', 'in our <<>>'), 5, 6, 7, 8, 9, 10, 11]),
  choices=["ignorance", "knowledge", "success", "school", "grade"],
  answer=1,
  exp="모르는 것의 한계를 알아차리면 그 너머를 궁금해하고 새 생각으로 나아갈 수 있으므로, 글쓴이는 우리의 '무지(ignorance)'에서 희망을 봅니다. ②는 반대말 함정입니다.")

add(R, 32, passage=p(32, [0, 1, 2, 3, 4, 6, 7, ('r', 9, 'acknowledge the difficulty and honor the creature', '<<>>')]),
  choices=["catch more animals", "forget the animal's pain", "sell the meat at a better price", "acknowledge the difficulty and honor the creature", "stop hunting forever"],
  answer=4,
  exp="사냥꾼은 동물도 살고 싶어 한다는 것을 알아 마음이 불편하므로, 의식(ritual)은 그 어려움을 인정하고 동물을 존중하는 방법이 됩니다. ②는 'Awareness of that likeness'와 반대입니다.")

add(R, 33, passage=p(33, [0, 1, 2, 3, 4, 5, 6, 7, ('r', 8, 'changing institutions and education', '<<>>'), 9]),
  choices=["being born into a rich family", "keeping the old rules", "changing institutions and education", "moving to another country", "writing on a slate"],
  answer=3,
  exp="사람이 경험에 따라 달라진다면, 경험을 만드는 '제도와 교육을 바꾸는 것'이 사람을 바꿀 수 있습니다. ①은 봉건 사회의 생각이고, ⑤는 비유에서 빌린 함정입니다.")

add(R, 34, passage=p(34, [0, 1, ('r', 2, 'a life it would not otherwise have had', '<<>>'), 3, 4, 5, 6, 7, 8, 9]),
  choices=["a lower value", "a life it would not otherwise have had", "the same setting as before", "a shorter story", "fewer readers"],
  answer=2,
  exp="새로 고쳐 쓴 이야기가 십 대에게 익숙한 배경으로 원작에 대한 호기심을 일으키므로, 원작에 '없었을 새 생명'을 줍니다. ①은 바로 앞 문장의 생각으로 글이 반박하는 내용입니다.")

add(R, 35, passage=p(35, [0, 1, 2, 3, ('u', 4), ('u', "One study compared ads in Korea and the United States."), ('u', 6), ('u', "Korean food has become popular in the United States."), ('u', 7), 9]),
  answer=4,
  exp="글은 '사람들은 비슷한 집단의 행동을 보고 판단한다(사회적 증거)'는 내용입니다. ④는 한국 음식의 인기 이야기로 흐름에서 벗어납니다.")

add(R, 36, given=s(36, 0) + ' ' + s(36, 1),
  parts=[["A", s(36, 2) + ' ' + s(36, 3) + ' ' + s(36, 4)],
         ["B", s(36, 9) + ' ' + s(36, 10) + ' ' + s(36, 11)],
         ["C", s(36, 5) + ' ' + s(36, 6) + ' ' + s(36, 8).replace('Its answer', 'His answer')]],
  answer=1,
  exp="(A) 행복은 사람마다 뜻이 달라 새 질문이 생김, (C) 그래서 Aristotle은 인간의 본성과 삶을 연구함, (B) 같은 낱말도 여러 삶을 뜻하므로 분명한 설명이 필요하다는 정리 순서입니다.")

add(R, 37, given=s(37, 0) + ' ' + s(37, 1) + ' ' + s(37, 2),
  parts=[["A", s(37, 8) + ' ' + s(37, 9) + ' ' + s(37, 11)],
         ["B", s(37, 5) + ' ' + s(37, 6)],
         ["C", s(37, 3) + ' ' + s(37, 4)]],
  answer=5,
  exp="(C) 전기 충격 실험과 두 가지 확률, (B) 'People were willing to pay nearly the same amount'로 결과, (A) 결과와 함께 확률도 따져야 한다는 정리 순서입니다.")

add(R, 38, given=s(38, 3),
  passage=p(38, [0, 'M', 1, 'M', 2, 'M', 4, 'M', 7, 'M', 8, 9, 10]),
  answer=3,
  exp="③ 앞에서 낱말의 예전 쓰임이 듣는 사람의 기대를 만든다고 했고, 주어진 문장은 그 예(법정의 말을 놀이에서 쓰면 장난스럽게 들림)입니다. ③ 뒤 'The speaker depends on listeners recognizing ...'으로 이어집니다.")

add(R, 39, given=s(39, 2),
  passage=p(39, [0, 'M', 1, 'M', 3, 'M', 4, 'M', ('r', 6, 'A network can display', 'A special tool can display'), 'M', 8, 10]),
  answer=2,
  exp="② 앞은 의사가 치료가 어떻게 작용하는지 설명하는 경우이고, 주어진 문장은 'instead' 기계 학습은 결과의 패턴만 보여 준다는 대조입니다. ② 뒤 'That pattern'이 이를 받습니다.")

add(R, 40, passage=p(40, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]),
  summary="In a large city, people know <<(A)>> about one another, so they need formal rules to <<(B)>> how they behave.",
  ab=[["much", "ignore"], ["little", "ignore"], ["much", "control"], ["little", "coordinate"], ["nothing", "stop"]],
  answer=4,
  exp="큰 도시에서는 서로 '거의 모르는(little)' 사람들이 가까이 살기 때문에, 행동을 '조정할(coordinate)' 공식 규칙이 필요하다는 글입니다.")

R.finish(["argument", "belief", "evidence", "explanation", "comfort", "certain", "valuable", "judgment", "favor", "kindness", "reputation", "cooperation", "influence", "cheerful", "positive", "recognize", "mood", "attach", "proposal", "reject", "absent", "partner", "transfer", "pressure", "device", "electricity", "battery", "repeat", "scholar", "visible", "tradition", "method", "organized", "advertisement", "satisfaction", "purchase", "necessary", "clever", "expose", "ignorance", "explore", "hunting", "ritual", "respect", "creature", "slate", "society", "institution", "education", "adapt", "setting", "conflict", "curious", "peer", "opinion", "persuasive", "happiness", "pleasure", "outcome", "shock", "phrase", "playful", "treatment", "pattern", "uncertain", "resident", "stranger", "threaten", "formal", "regulate", "standard"],
         mean={"organized": "체계적인", "slate": "석판", "shock": "충격"})
