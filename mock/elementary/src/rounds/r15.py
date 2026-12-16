# -*- coding: utf-8 -*-
# 초급 모의고사 15회 — 원본: 2024 고2 3월(2024-2-03) 20~24·29~40번 지문 17개를 같은 유형으로 각색
import sys; sys.path.insert(0, '/home/user/work/rounds')
from lib import Round, add
R = Round(15, sid='2024-2-03')
p = R.ps
s = R.sent

add(R, 20, passage=p(20, [0, 1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 14]),
  choices=["기타는 영상으로 배우는 것이 가장 빠르다.", "좋은 결과가 늦게 와도 포기하지 말고 꾸준히 연습해야 한다.", "큰 목표는 세우지 않는 것이 좋다.", "연습은 하루에 오래 할수록 좋다.", "실력이 늘지 않으면 다른 악기를 배워야 한다."],
  answer=2,
  exp="마지막 문장 'Give yourself time to build something worthwhile.'과 매일 짧게 연습하라는 내용이 주장입니다. ④는 'A short practice session each day'와 맞지 않습니다.")

add(R, 21, passage=p(21, [0, 3, 4, 5, 6, 7, 8, 9, 10, ('r', 11, 'more than the outcome of one simple test', '{_|more than the outcome of one simple test}'), 12]),
  choices=["someone whose condition changes in daily life", "someone who should take more tests", "someone who visits the doctor too often", "someone who cannot explain a problem", "someone who never feels sick"],
  answer=1,
  exp="짧은 진료나 한 번의 검사로는 알 수 없는, 하루 동안 활동하거나 잠잘 때 달라지는 상태를 봐야 한다는 뜻입니다. ②는 검사를 더 하라는 말이 아니므로 오답입니다.")

add(R, 22, passage=p(22, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]),
  choices=["아기에게는 정해진 시간에 먹여야 한다.", "새로 나온 기계일수록 생활을 크게 바꾼다.", "엄마가 아기를 직접 먹이는 것이 가장 좋다.", "발명품의 역사를 자세히 공부해야 한다.", "익숙하고 단순한 도구도 생활을 크게 바꿀 수 있다."],
  answer=5,
  exp="'A tool does not have to look new to make a big difference.'가 요지입니다. ②는 글과 반대이고, ③은 젖병 덕분에 다른 사람도 먹일 수 있다는 내용과 맞지 않습니다.")

add(R, 23, passage=p(23, [0, 1, 2, 3, 4, 5, 6, 7, ('r', 8, 'It could ask', 'A company could ask'), 9, 10, 11, 13]),
  choices=["why a boss should not change meeting times", "how to design a small screen", "different ways to put empathy into practice", "reasons workers do not trust a boss", "how older people use their phones"],
  answer=3,
  exp="공감(empathy)은 다른 사람의 입장에서 보기, 진심으로 들어 주기, 사람들에게 필요한 것을 묻기 등 여러 방식으로 실천될 수 있다는 글입니다. ②·⑤는 예시에서 빌린 함정입니다.")

add(R, 24, passage=p(24, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13, 14]),
  choices=["Always Answer a Message Right Away", "Phones Make Friends Angry", "How to Write a Good Message", "A Late Reply Is Not Always a Bad Sign", "Why Older People Dislike Phones"],
  answer=4,
  exp="답장이 늦는 것은 대개 바쁘다는 뜻이므로, 나쁜 일로 짐작하지 말고 시간을 주라는 글입니다. ①은 글이 경계하는 생각이고, ②는 지나친 일반화입니다.")

add(R, 29, passage=p(29, [('r', 0, 'easier', '{1|easier}'), 3, ('r', 4, 'wants to make', 'wants {2|making}'), ('r', 5, 'going', '{3|going}'), ('r', 6, 'makes', '{4|makes}'), 7, 8, ('r', 10, 'how a habit', '{5|how} a habit'), 12, 13]),
  answer=2,
  exp="② want는 to부정사를 목적어로 쓰므로 to make가 되어야 합니다. ① 비교급 easier than ③ picture + 동명사 ④ 동명사 주어 Having은 단수 취급이므로 makes ⑤ '~하는 방식'의 how가 맞습니다.")

add(R, 30, passage=p(30, [0, ('r', 1, 'calm down', '{1|calm} down'), ('r', 2, 'prefer', '{2|prefer}'), 3, 4, 5, 6, ('r', 7, 'stop', '{3|stop}'), ('r', 8, 'quiet', '{4|quiet}'), 9, 11, 12, ('r', 13, 'helps more', 'helps {5|less}')]),
  answer=5,
  exp="십 대에게는 바로 지시하기보다 들어 주고 기다리는 것이 '더(more)' 도움이 된다는 글이므로, less는 흐름과 반대입니다.")

add(R, 31, passage=p(31, [('r', 1, 'is to understand', 'is to <<>>'), 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]),
  choices=["ignore", "forget", "understand", "hide", "repeat"],
  answer=3,
  exp="발 길이나 팔의 위치처럼 몸이 어떻게 움직이는지 알면 동작을 바꿀 수 있으므로, 실력을 늘리는 길은 몸이 할 수 있는 것을 '이해하는(understand)' 것입니다. ⑤는 무조건 반복이라는 오답입니다.")

add(R, 32, passage=p(32, [0, 1, 3, 4, 5, 7, 8, ('r', 9, 'can have a large place in the movie business', 'can <<>>'), 10, 11, 12]),
  choices=["have a large place in the movie business", "be enjoyed only by children", "make adults feel bored", "cost less than other films", "be shown in only one country"],
  answer=1,
  exp="어린이 영화가 인기 순위 높은 곳에 오르고 어른들도 함께 보므로, 영화 산업에서 '큰 자리를 차지한다'는 결론입니다. ②는 어른 관객 이야기와 반대입니다.")

add(R, 33, passage=p(33, [0, 3, 4, 5, 6, 7, 8, 9, 10, 11, ('r', 12, 'knowing where a search will end', '<<>>'), 13]),
  choices=["trying a new note", "feeling curious", "playing for pleasure", "knowing where a search will end", "hearing a sound you did not expect"],
  answer=4,
  exp="베토벤의 후기 작품처럼 새로운 생각은 끝을 미리 알지 못한 채 탐색하는 즐거움에서 나옵니다. 그래서 새 생각이 늘 '탐색이 어디서 끝날지 아는 것'에서 오지는 않습니다. ①·②·⑤는 새 생각을 낳는 쪽의 내용입니다.")

add(R, 34, passage=p(34, [0, 1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, ('r', 13, 'for the reason we hoped it would', '<<>>')]),
  choices=["faster than it did last year", "for the reason we hoped it would", "because of the prize", "in the same way in every library", "when children are at school"],
  answer=2,
  exp="빌린 책 수가 늘어도 상 때문일 수 있으므로, 숫자가 우리가 '바랐던 이유로' 움직이는지 확인해야 합니다. ③은 글이 경계한 잘못된 이유입니다.")

add(R, 35, passage=p(35, [0, 1, ('u', 3), ('u', 5), ('u', 6), ('u', 7), ('u', "Many people grow garlic in a small garden at home."), 11]),
  answer=5,
  exp="글은 '향신료가 맛뿐 아니라 음식이 상하는 것을 늦추는 데도 쓰였다'는 내용입니다. ⑤는 마늘을 집에서 기른다는 이야기로 흐름에서 벗어납니다.")

add(R, 36, given=s(36, 3) + ' ' + s(36, 4),
  parts=[["A", s(36, 10) + ' ' + s(36, 11) + ' ' + s(36, 12)],
         ["B", s(36, 5) + ' ' + s(36, 6) + ' ' + s(36, 7)],
         ["C", s(36, 8) + ' ' + s(36, 9)]],
  answer=3,
  exp="(B) 세포마다 자리와 연결이 달라 남거나 없어짐, (C) 'The next stage'가 남은 세포에서 시작됨, (A) 그래서 손 모양은 비슷해도 세포 하나하나는 다르다는 결론 순서입니다.")

add(R, 37, given=s(37, 3) + ' ' + s(37, 4),
  parts=[["A", s(37, 5) + ' ' + s(37, 6)],
         ["B", s(37, 10) + ' ' + s(37, 11)],
         ["C", s(37, 7) + ' ' + s(37, 8) + ' ' + s(37, 9)]],
  answer=1,
  exp="(A) 이야기하다 걱정 때문에 못 먹었다는 걸 알게 됨, (C) 그러나 서류에는 그 대화가 왜 중요했는지 적을 칸이 없음, (B) 서두르면 문제를 들을 기회를 놓치니 계획은 실제 생활에 맞아야 한다는 순서입니다.")

add(R, 38, given=s(38, 6),
  passage=p(38, [0, 'M', 1, 'M', 3, 'M', 4, ('r', 5, 'Many cannot, and some die', 'Many such birds die'), 'M', 7, 'M', 8, 9]),
  answer=4,
  exp="④ 앞은 대부분의 새가 살지 못한다는 내용이고, 주어진 문장은 'Once in a while' 살 곳을 찾는 새의 경우입니다. ④ 뒤 'The new place might be good ...'이 그 장소를 설명합니다.")

add(R, 39, given=s(39, 4),
  passage=p(39, [0, 1, 'M', 3, 'M', 5, 'M', 6, 'M', 7, 'M', 8, 9, 10, 11, 12]),
  answer=2,
  exp="② 앞에서 오랫동안 자전거를 고쳐 온 사람을 떠올리게 했고, 주어진 문장은 그 사람이 소리만 듣고 바로 아는 모습입니다. ② 뒤 'That answer comes from ...'의 That answer가 이를 받습니다.")

add(R, 40, passage=p(40, [0, 1, 3, 4, 5, 6, 7, 8, 10, 11, 12]),
  summary="Saving data is <<(A)>>, but people need tools that help them <<(B)>> the stored records into useful knowledge.",
  ab=[["difficult", "throw"], ["useless", "change"], ["easy", "copy"], ["difficult", "turn"], ["easy", "turn"]],
  answer=5,
  exp="'The files are easy to save but difficult to read'처럼 기록을 저장하는 것은 '쉽지만(easy)', 그것을 쓸모 있는 지식으로 '바꾸는(turn)' 도구가 필요하다는 글입니다.")

R.finish(["skill", "improve", "erase", "worthwhile", "session", "device", "condition", "sense", "respond", "outcome", "familiar", "feeding", "arrange", "invention", "empathy", "affect", "trust", "screen", "warning", "pause", "spare", "habit", "stressful", "picture", "upset", "argument", "advice", "media", "series", "pace", "effort", "audience", "adventure", "tune", "curiosity", "pattern", "borrow", "unopened", "prize", "judge", "spice", "flavor", "bacteria", "spoil", "seasoning", "develop", "divide", "signal", "stage", "position", "budget", "record", "confident", "evidence", "data", "knowledge"],
         mean={"session": "(활동) 시간"})
