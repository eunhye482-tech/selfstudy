# -*- coding: utf-8 -*-
# 초급 모의고사 12회 — 원본: 2023 고2 6월(2023-2-06) 20~24·29~40번 지문 17개를 같은 유형으로 각색
import sys; sys.path.insert(0, '/home/user/work/rounds')
from lib import Round, add
R = Round(12, sid='2023-2-06')
p = R.ps
s = R.sent

add(R, 20, passage=p(20, [0, 1, 3, 4, 5, 6, 7, 8, 10, 12, 11, 13]),
  choices=["새 도구는 문제를 일으키므로 쓰지 말아야 한다.", "농장은 물을 아끼는 기계를 사야 한다.", "일자리를 잃은 사람에게 꼭 보상해야 한다.", "새 도구는 이익과 비용을 함께 따져 보고 써야 한다.", "고장 난 기계는 바로 새것으로 바꿔야 한다."],
  answer=4,
  exp="'People can make a better choice when they ask who benefits and what the costs are.'와 마지막 문장이 주장입니다. ①은 'real benefits'를 무시한 극단적 주장이고, ②는 예시일 뿐입니다.")

add(R, 21, passage=p(21, [0, 3, 4, 5, 6, 8, 9, 10, ('r', 11, 'can mean more than a name on a menu', '{_|can mean more than a name on a menu}'), 12]),
  choices=["can be found on the menu of many restaurants", "is more famous than the name of a town", "can teach people about local food and how to share it", "is easier to make than fast food", "needs food that comes from far away"],
  answer=3,
  exp="가정의 요리법은 언제 그 지역 음식을 구할 수 있는지, 어떻게 요리하고 나누는지를 가르쳐 줍니다. 그래서 메뉴의 이름 이상의 의미가 있다는 뜻입니다. ⑤는 식당 요리에 대한 설명입니다.")

add(R, 22, passage=p(22, [0, 3, 4, 5, 6, 7, 8, 10, 11]),
  choices=["컴퓨터가 고객 상담 업무를 모두 대신하게 될 것이다.", "기계가 일을 대신해도 사람의 감정을 살피는 일은 여전히 중요하다.", "주문한 물건의 배달 시간을 정확히 알려 주어야 한다.", "직원은 고객의 불만에 최대한 빨리 답해야 한다.", "중요한 주문은 직접 가서 받는 것이 좋다."],
  answer=2,
  exp="마지막 문장처럼 도구가 일을 도와도 관심과 배려가 필요한 대화는 사람이 맡는다는 것이 요지입니다. ①은 'without doing everything a person does'와 반대입니다.")

add(R, 23, passage=p(23, [0, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]),
  choices=["why art is more important than writing", "how to write a short account of a story", "the difference between words and lines", "ways to choose a good teacher", "a shared way of thinking that connects school subjects"],
  answer=5,
  exp="글쓰기와 미술처럼 달라 보이는 과목도 '중요한 부분만 남기는' 같은 사고방식을 나눠 쓴다는 글입니다. ③은 글이 겉모습의 차이로만 언급한 내용입니다.")

add(R, 24, passage=p(24, [0, 1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 13]),
  choices=["New Words Keep a Language Alive", "English Is Getting Worse", "How to Read Old Messages", "A Dictionary Makes the Rules", "Why Spelling Never Changes"],
  answer=1,
  exp="영어는 늘 변해 왔고, 새 낱말은 언어를 쓸모 있게 지키는 방법이라는 글입니다. ②는 글이 반박하는 생각이고, ④는 'follows what people say'와 반대입니다.")

add(R, 29, passage=p(29, [('r', 0, 'that', '{1|that}'), ('r', 1, 'useful', '{2|useful}'), ('r', 3, 'asks', '{3|asks}'), 4, ('r', 5, 'expects', '{4|expect}'), 6, ('r', 7, 'forgotten', '{5|forgotten}'), 8, 11]),
  answer=4,
  exp="④ 주어 the researcher가 단수이므로 expects가 되어야 합니다. ① 목적격 관계대명사 that ② be동사 뒤 형용사 ③ survey를 받는 asks ⑤ has + 과거분사 forgotten이 맞습니다.")

add(R, 30, passage=p(30, [0, 1, ('r', 2, 'harder', '{1|harder}'), 3, 4, 5, ('r', 6, 'takes up much', 'takes up {2|little}'), 8, ('r', 9, 'hard', '{3|hard}'), ('r', 10, 'side', '{4|side}'), ('r', 12, 'harder', '{5|harder}')]),
  answer=2,
  exp="큰 회사는 검사 비용을 쉽게 내지만 작은 농장에게는 같은 검사가 벌어들일 돈의 '많은(much)' 부분을 차지합니다. 'without much trouble'과의 대조가 단서입니다.")

add(R, 31, passage=p(31, [0, 3, 4, 5, 6, 7, 8, 9, ('r', 10, 'helped them control', 'helped them <<>>'), 11, 13]),
  choices=["ignore", "copy", "hide", "forget", "control"],
  answer=5,
  exp="물을 순환시키고 흙 없이 뿌리를 잡아 주는 새 방식 덕분에 온실 안의 조건을 '조절할(control)' 수 있었습니다. 오염은 줄고 품질은 떨어지지 않았습니다.")

add(R, 32, passage=p(32, [0, 1, 3, 4, 5, 6, 7, 8, 9, 11, ('r', 12, 'how well it solves the problem', '<<>>')]),
  choices=["how long the worker spent on it", "how many shops are nearby", "how well it solves the problem", "how much the computer cost", "how fast you need the files"],
  answer=3,
  exp="같은 파일을 돌려받는다면 오래 걸린 수리가 더 가치 있지 않으므로, 일의 가치는 '문제를 얼마나 잘 해결하는지'로 판단해야 합니다. ①은 글이 비판하는 기준입니다.")

add(R, 33, passage=p(33, [0, 1, 3, 4, 5, 6, 7, ('r', 8, 'dismisses a new idea too quickly', '<<>>'), 9, 10, 11]),
  choices=["dismisses a new idea too quickly", "reads the book very slowly", "argues after thinking seriously", "talks about the book with friends", "finds the book exciting"],
  answer=1,
  exp="나이 든 독자는 이미 아는 것에 확신이 있어, 새 생각을 '너무 빨리 무시하면' 그 가치를 알 수 없습니다. ③은 다음 문장에서 괜찮다고 한 태도입니다.")

add(R, 34, passage=p(34, [0, 1, 3, 4, 5, 6, 7, 9, ('r', 10, 'how a lot of people agree', '<<>>'), 11, 12]),
  choices=["why the idea is true", "who tested the idea first", "what the right answer is", "how many people agree", "when the idea began"],
  answer=4,
  exp="많은 사람이 믿는다고 옳은 것은 아니므로, 집단의 크기는 '얼마나 많은 사람이 동의하는지'만 알려 줄 뿐 그 이유는 알려 주지 않습니다. 빈칸 뒤 'not why they agree'와의 대조가 단서입니다.")

add(R, 35, passage=p(35, [0, 1, ('u', 3), ('u', "A taxi in London is usually black and easy to find."), ('u', 4), ('u', 5), ('u', 11), 12]),
  answer=2,
  exp="글은 '런던 택시 기사가 길을 익히는 데 드는 오랜 노력과 기억'에 관한 내용입니다. ②는 택시의 색깔 이야기로 흐름에서 벗어납니다.")

add(R, 36, given=s(36, 3) + ' ' + s(36, 4),
  parts=[["A", s(36, 11) + ' ' + s(36, 12) + ' ' + s(36, 13)],
         ["B", s(36, 8) + ' ' + s(36, 9) + ' ' + s(36, 10)],
         ["C", s(36, 5) + ' ' + s(36, 6) + ' ' + s(36, 7)]],
  answer=5,
  exp="(C) 세금으로 국내 철강 회사는 유리해지지만 자동차 공장은 철강값이 오름, (B) 'It may raise prices'로 차가 덜 팔리고 일자리가 줄어듦, (A) 'The second effect'로 정리하는 순서입니다.")

add(R, 37, given=s(37, 3) + ' ' + s(37, 4),
  parts=[["A", s(37, 10) + ' ' + s(37, 12) + ' ' + s(37, 13)],
         ["B", s(37, 5) + ' ' + s(37, 6)],
         ["C", s(37, 7).replace('The passage says that warmer', 'Warmer') + ' ' + s(37, 8) + ' ' + s(37, 9)]],
  answer=3,
  exp="(B) 황금두꺼비가 살던 숲과 구름이 주는 습기, (C) 공기가 따뜻해져 구름이 올라가면 숲이 말라 버림, (A) 숲이 보호받아도 구름을 붙잡을 수는 없다는 결론 순서입니다.")

add(R, 38, given=s(38, 4),
  passage=p(38, [0, 1, 3, 'M', 5, 'M', 6, 'M', 7, 'M', 8, 'M', 10, 11]),
  answer=1,
  exp="① 앞에서 한 종류의 아침을 먹는 학생들이 운동도 더 많이 한다고 했고, 주어진 문장은 '아침 덕분일 수 있다'는 첫 번째 가능성입니다. ① 뒤 'It is also possible that exercise ...'가 두 번째 가능성입니다.")

add(R, 39, given=s(39, 9),
  passage=p(39, [0, 2, 'M', 3, 'M', 4, 'M', 5, 6, 'M', 10, 'M', 12, 13]),
  answer=4,
  exp="④ 앞에서 어떤 성분은 식물에 색을 준다고 했고, 주어진 문장은 보라색 음식의 예입니다. ④ 뒤 'Green foods ...'가 초록색 음식의 예로 이어집니다.")

add(R, 40, passage=p(40, [0, 3, 4, 5, 6, 7, 8, 9, 10, 12]),
  summary="People tended to <<(A)>> the pictures that made their heads move up and down, which suggests that a body movement can <<(B)>> what we think.",
  ab=[["forget", "hide"], ["prefer", "affect"], ["prefer", "repeat"], ["avoid", "affect"], ["notice", "stop"]],
  answer=2,
  exp="고개가 위아래로 움직이게 한 그림을 사람들이 더 '좋아했으므로(prefer)', 몸의 움직임이 생각에 '영향을 줄(affect)' 수 있다는 글입니다.")

R.finish(["benefit", "material", "install", "repair", "safety", "recipe", "local", "guidance", "menu", "delivery", "occasion", "upset", "option", "branch", "detail", "complicated", "connect", "familiar", "spelling", "dictionary", "survey", "vote", "impression", "record", "goods", "producer", "firm", "trade", "chemical", "pollution", "greenhouse", "quality", "recover", "training", "dismiss", "disagree", "doubt", "universe", "opinion", "route", "passenger", "tax", "steel", "compete", "abroad", "survive", "moisture", "protect", "alert", "routine", "explanation", "variety", "compound", "nutrient", "nod", "prefer"],
         mean={})
