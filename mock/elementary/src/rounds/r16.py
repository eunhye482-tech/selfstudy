# -*- coding: utf-8 -*-
# 초급 모의고사 16회 — 원본: 2024 고2 6월(2024-2-06) 20~24·29~40번 지문 17개를 같은 유형으로 각색
import sys; sys.path.insert(0, '/home/user/work/rounds')
from lib import Round, add
R = Round(16, sid='2024-2-06')
p = R.ps
s = R.sent

add(R, 20, passage=p(20, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]),
  choices=["자신의 실력을 높게 평가해야 자신감이 생긴다.", "밴드에 들어가려면 모든 음을 완벽하게 연주해야 한다.", "자신의 약점은 남에게 숨기는 것이 좋다.", "자신의 강점과 약점을 정직하게 알아야 더 성장할 수 있다.", "어려운 일은 처음부터 시도하지 않는 것이 좋다."],
  answer=4,
  exp="'It is easier to grow when you start with a fair idea of where you are.'와 'Being honest with yourself ...'가 주장입니다. ①은 'everything is easy'라고 말하는 경우로 글이 경계한 태도입니다.")

add(R, 21, passage=p(21, [0, 2, 3, 4, 5, 6, 7, ('r', 8, 'what the job demands', '{_|what the job demands}'), 9, 11, 12, 13]),
  choices=["the freedom a person gives up for the job", "the money a person earns from the job", "the car a person can buy", "the title other people admire", "the parties a person enjoys"],
  answer=1,
  exp="원치 않는 모임에 가고 하고 싶은 말을 참는 등, 그 일이 요구하는 것은 개인의 '자유를 내주는 것'입니다. ②·③은 새 차가 보여 주는 쪽(what the job pays)입니다.")

add(R, 22, passage=p(22, [0, 1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]),
  choices=["정부는 어려운 회사를 언제나 도와야 한다.", "은행은 위험한 대출을 절대 해서는 안 된다.", "회사는 손해를 보면 계획을 바로 바꿔야 한다.", "정부의 도움 없이는 회사가 살아남기 어렵다.", "도움을 받을 것이라 믿으면 더 위험한 선택을 할 수 있다."],
  answer=5,
  exp="첫 문장 'Promised help can change what someone chooses to do.'와 은행이 손해를 남이 메워 줄 거라 믿고 더 큰 위험을 감수한다는 예가 요지입니다. ①·④는 글이 다루는 문제를 반대로 읽은 오답입니다.")

add(R, 23, passage=p(23, [0, 1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]),
  choices=["how to grow plants in a school garden", "why different questions make science stronger", "the danger of trusting scientists", "ways to vote for the best idea", "why scientists should work alone"],
  answer=2,
  exp="서로 다른 경험을 가진 사람들이 다른 질문을 던지고, 그 질문을 견딘 생각일수록 더 믿을 수 있다는 글입니다. ④는 'rather than choosing one by a show of hands'와 반대입니다.")

add(R, 24, passage=p(24, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13]),
  choices=["Take a Long Break Before Starting", "Why Winter Is the Best Season", "Call It This Winter's Work and Start Now", "Finish Every Project in a Day", "How to Read a Calendar"],
  answer=3,
  exp="1월 마감을 '내년 일'이라고 부르면 멀게 느껴지지만 '이번 겨울 일'이라고 부르면 지금 시작하기 쉬워진다는 글입니다. ①은 글이 경계하는 미루기입니다.")

add(R, 29, passage=p(29, [('r', 0, 'without seeing', 'without {1|see}'), ('r', 1, 'depends', '{2|depends}'), ('r', 3, 'The passage describes babies', 'Think of babies'), 4, ('r', 5, 'looks', '{3|looks}'), 6, ('r', 7, 'touch', '{4|touch}'), 8, ('r', 9, 'to smile', '{5|to smile}'), 11, 12]),
  answer=1,
  exp="① 전치사 without 뒤에는 동명사가 와야 하므로 seeing이 되어야 합니다. ② 간접의문문 주어(what happens ...)는 단수 ③ how a smile looks ④ feel + 목적어 + 동사원형(hold와 나란히) ⑤ encourage + 목적어 + to부정사가 맞습니다.")

add(R, 30, passage=p(30, [0, 1, ('r', 2, 'fresh', '{1|fresh}'), 3, 4, ('r', 5, 'notice', '{2|notice}'), ('r', 6, 'break', '{3|break}'), 7, 8, 9, ('r', 10, 'more than', '{4|less} than'), 11, ('r', 13, 'enjoyment', '{5|enjoyment}'), 14]),
  answer=4,
  exp="광고로 잠시 끊긴 뒤 이야기가 다시 나오면 초콜릿의 예처럼 새롭게 느껴져 예상보다 '더(more)' 즐기게 됩니다. less는 글의 흐름과 반대입니다.")

add(R, 31, passage=p(31, [0, 1, 3, 4, 5, 6, 7, 8, ('r', 9, 'the chance to choose', 'the <<>> to choose'), 10, 12]),
  choices=["color", "price", "chance", "picture", "size"],
  answer=3,
  exp="포스터 그림이나 색은 그대로인데 고를 수 있는 '기회(chance)'가 사라지자 더 좋아 보였습니다. ①·④는 바로 앞 문장에서 '바뀌지 않았다'고 한 것들입니다.")

add(R, 32, passage=p(32, [0, 1, 3, 4, 5, 6, 7, 8, ('r', 10, 'deciding the next choice', '<<>>'), 11, 12, 13]),
  choices=["spending any money", "making you feel bad", "ending the play", "being a mistake", "deciding the next choice"],
  answer=5,
  exp="이미 쓴 돈은 머물든 떠나든 돌아오지 않으므로, 지난 선택은 교훈을 줄 뿐 '다음 선택을 결정해서는' 안 됩니다. ③은 예시 속 연극에서 빌린 함정입니다.")

add(R, 33, passage=p(33, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, ('r', 14, 'looking farther back in time', '<<>>')]),
  choices=["seeing the star more clearly", "looking farther back in time", "seeing light that moves faster", "finding stars that never change", "turning off the lights in a room"],
  answer=2,
  exp="멀리 있는 별의 빛은 오래전에 출발했으므로, 더 멀리 볼수록 '더 먼 과거를 보는' 셈입니다. ④는 'it has already changed'와 맞지 않습니다.")

add(R, 34, passage=p(34, [0, 1, 2, 3, 4, 5, 7, 8, 9, ('r', 10, 'income', '<<>>'), 11]),
  choices=["the next crop", "a new loan", "a college class", "the money we earn", "the bills we pay"],
  answer=4,
  exp="첫 문장처럼 돈을 버는 때와 쓸 때가 다르므로, 저축과 대출은 '버는 돈'과 같은 때에 오지 않는 필요를 채우게 해 줍니다. ②는 그 해결책 중 하나일 뿐입니다.")

add(R, 35, passage=p(35, [0, 1, ('u', "Some computer programs are made for playing games."), ('u', 3), ('u', 4), ('u', 5), ('u', 6), 11, 12]),
  answer=1,
  exp="글은 '프로그램(정보)을 갖는 것과 그것을 이해하고 쓰는 것은 다르다'는 내용입니다. ①은 게임용 프로그램 이야기로 흐름에서 벗어납니다.")

add(R, 36, given=s(36, 3) + ' ' + s(36, 4),
  parts=[["A", s(36, 9) + ' ' + s(36, 10) + ' ' + s(36, 11)],
         ["B", s(36, 5) + ' ' + s(36, 6)],
         ["C", s(36, 7) + ' ' + s(36, 8)]],
  answer=3,
  exp="(B) 두 손이 다 보여도 한 손만 알아차림, (C) 뇌가 모든 것을 알아차리지 않고 일부만 다룸, (A) 운전자의 예와 '눈의 방향은 보는 것의 일부일 뿐'이라는 정리 순서입니다.")

add(R, 37, given=s(37, 3) + ' ' + s(37, 4),
  parts=[["A", s(37, 12) + ' ' + s(37, 13)],
         ["B", s(37, 9) + ' ' + s(37, 10) + ' ' + s(37, 11)],
         ["C", s(37, 5) + ' ' + s(37, 6) + ' ' + s(37, 7)]],
  answer=5,
  exp="(C) 차를 사든 수업료를 내든 누군가 일자리를 얻음, (B) 'At college' 배운 기술은 오래 쓰이지만 차는 그렇지 않음, (A) 그래서 교육은 투자라는 결론 순서입니다.")

add(R, 38, given=s(38, 4),
  passage=p(38, [0, 1, 'M', 3, 'M', 5, 'M', 6, 'M', 7, 'M', 8, 9, 10, 12]),
  answer=2,
  exp="② 앞에서 보통 텔레비전으로 프로그램을 보는 상황을 떠올리게 했고, 주어진 문장은 텔레비전이 방송국에 메시지를 보내지 않는다는 설명입니다. ② 뒤 'On the internet ...'이 대조됩니다.")

add(R, 39, given=s(39, 5),
  passage=p(39, [0, 'M', 2, 'M', 3, 'M', 4, 'M', 6, 'M', 7, 8, 13]),
  answer=4,
  exp="④ 앞에서 기계 덕분에 적은 사람으로 같은 일을 하게 되었고, 주어진 문장은 그 결과 옛 일자리가 사라진다는 내용입니다. ④ 뒤 'People are also needed ...'가 새로 생기는 일로 이어집니다.")

add(R, 40, passage=p(40, [0, ('r', 1, 'In the passage, envy', 'Here, envy'), 2, 3, 4, 5, 6, 7, 8, 9, 11, 12]),
  summary="We tend to feel envy toward people who are <<(A)>> to us, so a small difference near us can <<(B)>> us more than a large one far away.",
  ab=[["close", "bother"], ["close", "please"], ["far", "bother"], ["similar", "help"], ["far", "surprise"]],
  answer=1,
  exp="같은 잡지에 글을 보낸 작가처럼 쉽게 비교할 수 있는 '가까운(close)' 사람을 부러워하므로, 가까운 작은 차이가 우리를 더 '괴롭힐(bother)' 수 있다는 글입니다.")

R.finish(["confirm", "strength", "weakness", "realistic", "improve", "freedom", "admire", "behavior", "demand", "loss", "risky", "loan", "reward", "rescue", "prevent", "detail", "seriously", "deadline", "calendar", "distant", "delay", "familiar", "encourage", "respond", "fresh", "advertisement", "interruption", "enjoyment", "poster", "available", "collector", "admit", "achieve", "worthwhile", "distance", "former", "borrow", "repay", "attend", "expert", "copy", "magician", "attention", "audience", "investment", "economy", "practical", "receive", "network", "community", "service", "envy", "jealousy", "compare", "progress", "bother"],
         mean={"former": "이전의, 예전의"})
