# -*- coding: utf-8 -*-
# 초급 모의고사 20회 — 원본: 2023 고3 7월(2023-3-07) 20~24·29~40번 지문 17개를 같은 유형으로 각색
import sys; sys.path.insert(0, '/home/user/work/rounds')
from lib import Round, add
R = Round(20, sid='2023-3-07')
p = R.ps
s = R.sent

add(R, 20, passage=p(20, [0, 1, 2, 3, 5, 6, 7, 8, 9, 10]),
  choices=["혼자 있는 시간에는 휴대폰을 손이 쉽게 닿지 않는 곳에 두는 것이 좋다.", "휴대폰은 항상 무음으로 해 두어야 한다.", "안전을 위해 휴대폰을 늘 가까이 두어야 한다.", "메시지에는 되도록 바로 답해야 한다.", "휴대폰 사용 시간을 매일 기록해야 한다."],
  answer=1,
  exp="소리가 나지 않아도 옆에 있는 휴대폰은 마음을 끌어당기므로, 손이 쉽게 닿지 않게 두어야 온전히 쉴 수 있다는 글입니다. ②는 '무음만으로는 부족하다'는 글의 내용과 맞지 않습니다.")

add(R, 21, passage=p(21, [0, 1, 2, 3, 4, ('r', 6, 'a research team that tries out possibilities', '{_|a research team that tries out possibilities}'), 7, 8, 9, 10, 11, 12]),
  choices=["a group that earns money for the family", "workers who follow orders exactly", "learners who explore freely while adults take care of them", "people who make the final decisions", "students who study for a test"],
  answer=3,
  exp="아이는 어른의 보호를 받는 동안 생계 걱정 없이 이것저것 시도하며 배운다는 뜻입니다. ④는 결과를 활용하는 어른 쪽의 역할입니다.")

add(R, 22, passage=p(22, [0, 1, 2, 4, 5, 6, 7, 8, 9, 10]),
  choices=["자연을 보호하려면 습지 출입을 막아야 한다.", "개발이 자연 보호보다 더 중요하다.", "도시 계획은 전문가에게 맡겨야 한다.", "지역 주민은 다른 곳으로 옮겨 살아야 한다.", "자연 보호 계획은 그 자원에 기대 사는 주민의 삶도 함께 고려해야 한다."],
  answer=5,
  exp="마지막 문장처럼 자연을 지키면서도 그 자원에 기대 사는 사람들에게 공정한 기회를 주어야 한다는 것이 요지입니다. ③은 주민과 함께 정하라는 내용과 반대입니다.")

add(R, 23, passage=p(23, [0, 1, 3, 4, 5, 6, 7, 8, 9]),
  choices=["ways to make new friends online", "how social media can deepen a feeling of being left out", "why moving away ends a friendship", "how to take better pictures", "the history of sending messages"],
  answer=2,
  exp="SNS 속 골라진 순간들과 자기 삶을 비교하면 소외감이 커지고, 그래서 더 화면에 빠지는 악순환을 다룬 글입니다. ③은 'help a friendship'과 맞지 않습니다.")

add(R, 24, passage=p(24, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 13]),
  choices=["Why Every Song Should Use Small Steps", "How to Sing Over the Rainbow", "Big Jumps Ruin a Melody", "The Jump and the Return: How a Melody Plays with Expectation", "Music Without Surprises"],
  answer=4,
  exp="큰 도약으로 놀라게 한 뒤 다시 돌아오며 기대를 채워 주는 선율의 원리를 다룬 글입니다. ③은 글과 반대이고, ②는 예시에서 빌린 함정입니다.")

add(R, 29, passage=p(29, [('r', 0, 'can recognize', 'can {1|recognizing}'), 1, ('r', 2, 'to deal', '{2|to deal}'), ('r', 3, 'can require', 'can {3|require}'), 5, ('r', 6, 'they meet', 'they {4|meet}'), ('r', 7, 'to explain', '{5|to explain}'), 8, 9, 11]),
  answer=1,
  exp="① 조동사 can 뒤에는 동사원형이 와야 하므로 recognize가 되어야 합니다. ② 목적을 나타내는 to부정사 ③ can + 동사원형 ④ 복수 주어 they에 맞춘 meet ⑤ 가목적어 it의 진목적어 to explain이 맞습니다.")

add(R, 30, passage=p(30, [0, ('r', 1, 'easier to cut', '{1|easier} to cut'), ('r', 2, 'easily', '{2|easily}'), 3, ('r', 4, 'crush', '{3|crush}'), ('r', 6, 'less than', '{4|less} than'), 7, 8, 9, ('r', 10, 'Less chewing', '{5|More} chewing'), 12]),
  answer=5,
  exp="음식을 익히면 씹는 시간이 줄어 다른 일을 할 시간이 생깁니다. 따라서 '덜(Less)' 씹는 것이 시간을 남겨 준다고 해야 합니다.")

add(R, 31, passage=p(31, [0, 1, ('r', 2, 'does not erase', 'does not <<>>'), 3, 5, 6, 7, 8, 9, 10, 11]),
  choices=["need", "erase", "explain", "build", "include"],
  answer=2,
  exp="산타가 이야기 속 인물임을 알게 되어도 예전 지식은 다른 방식으로 남아 있으므로, 새 이해가 옛 지식을 '지우지(erase)' 않습니다.")

add(R, 32, passage=p(32, [0, ('r', 1, 'the instructions', '<<>>'), 2, 3, 5, 6, 7, 8, 9, 11]),
  choices=["the price of the work", "the colors on the page", "the instructions", "the size of the drawing", "the name of the museum"],
  answer=3,
  exp="다른 사람에게 만드는 방법을 알려 주어 작품을 만들게 하므로, 개념 미술에서는 작가 손의 흔적보다 '지시(the instructions)'가 더 중요합니다.")

add(R, 33, passage=p(33, [0, 1, 2, 3, 5, 6, 7, ('r', 8, 'using some familiar actions', '<<>>'), 9, 10]),
  choices=["changing every action", "hunting in groups", "forgetting what they learned", "using some familiar actions", "looking for new places"],
  answer=4,
  exp="먹이를 찾는 행동은 경험에 따라 바뀌지만, 찾은 뒤 먹는 행동은 매번 비슷합니다. 그래서 먹이를 찾은 뒤에는 '익숙한 동작을 쓴다'고 해야 합니다. ①은 반대입니다.")

add(R, 34, passage=p(34, [0, 1, 2, 3, ('r', 4, 'standards that belong to its own way of working', '<<>>'), 5, 6, 8, 9, 10]),
  choices=["standards that belong to its own way of working", "tests that everyone agrees on", "a very old textbook", "numbers from a computer", "the opinions of students"],
  answer=1,
  exp="새 방식을 쓰는 사람과 옛 방식을 쓰는 사람이 같은 변화를 다르게 설명하는 것은, 각자 '자기 방식에 속한 기준'으로 성공을 판단하기 때문입니다. ②는 글이 없다고 한 공통 기준입니다.")

add(R, 35, passage=p(35, [0, 1, 2, 3, ('u', 5), ('u', 6), ('u', 7), ('u', 8), ('u', "Many families keep old photos in a box at home."), 10]),
  answer=5,
  exp="글은 '지역 역사책은 작가가 고른 내용만 담으므로 여러 책을 비교하며 읽어야 한다'는 내용입니다. ⑤는 집에 사진을 보관한다는 이야기로 흐름에서 벗어납니다.")

add(R, 36, given=s(36, 0) + ' ' + s(36, 1) + ' ' + s(36, 2),
  parts=[["A", s(36, 6) + ' ' + s(36, 7) + ' ' + s(36, 8)],
         ["B", s(36, 3) + " Injuries from such animals are rare, but the thought of a dangerous encounter can still have a strong effect on a decision."],
         ["C", s(36, 9) + ' ' + s(36, 10)]],
  answer=2,
  exp="(B) 반대 방향의 예로 상어·뱀이 무서워 여행지를 피함, (A) 'that fear'를 기업이 장난스럽게 상품에 이용함, (C) 같은 동물이 누군가는 궁금하게, 누군가는 불안하게 만든다는 정리 순서입니다.")

add(R, 37, given=s(37, 0) + ' ' + s(37, 1) + ' ' + s(37, 2),
  parts=[["A", s(37, 8) + ' ' + s(37, 9)],
         ["B", s(37, 10) + ' ' + s(37, 11)],
         ["C", s(37, 6) + ' ' + s(37, 7)]],
  answer=4,
  exp="(C) 아이들은 집과 밖에서 서로 다른 대화를 듣고 문법을 하나씩 배우지 않음, (A) 'Despite these differences' 비슷한 언어 지식을 갖게 됨, (B) 익숙한 패턴으로 새 문장을 이해한다는 순서입니다.")

add(R, 38, given=s(38, 4),
  passage=p(38, [0, 'M', 1, 'M', ('r', 2, 'In the experiment described in the passage, participants', 'In one experiment, participants'), 3, 'M', 5, 'M', 7, 'M', 8, 9]),
  answer=3,
  exp="③ 앞에서 실험자가 제품의 밝기와 결정 시간을 바꾸었다고 했고, 주어진 문장은 그 결과(시간이 부족하면 눈에 띄는 제품을 고름)입니다. ③ 뒤 대화 같은 방해 요소 이야기로 이어집니다.")

add(R, 39, given=s(39, 3),
  passage=p(39, [0, 1, 2, 'M', 4, 'M', 5, 'M', 6, 'M', 7, 'M', 9, 11]),
  answer=1,
  exp="① 앞에서 관찰자는 축구가 영국 문화에 중요하다고 볼 수 있다고 했고, 주어진 문장은 'Yet' 영국에 사는 사람은 다른 운동을 먼저 떠올릴 수 있다는 반론입니다. ① 뒤 '관심은 집단과 장소마다 다르다'로 이어집니다.")

add(R, 40, passage=p(40, [0, 1, 2, 4, 5, 6, 8, 10]),
  summary="Differences in when people feel <<(A)>> may once have helped groups, because someone was likely to be <<(B)>> at most times of the night.",
  ab=[["hungry", "asleep"], ["sleepy", "asleep"], ["happy", "awake"], ["cold", "nearby"], ["sleepy", "awake"]],
  answer=5,
  exp="사람마다 '졸린(sleepy)' 시간이 달라서, 밤 대부분의 시간에 누군가는 '깨어(awake)' 위험을 알아차릴 수 있었다는 글입니다.")

R.finish(["presence", "habit", "fade", "alert", "silence", "unfinished", "explore", "protect", "effectively", "possibility", "helplessness", "impressive", "efficiency", "childhood", "wetland", "damage", "resident", "resource", "community", "household", "social media", "compare", "selection", "distance", "cycle", "melody", "familiar", "pattern", "expectation", "surprise", "tension", "relief", "recognize", "intelligence", "companion", "rival", "demand", "pressure", "tough", "release", "crush", "surface", "chew", "erase", "model", "discovery", "instruction", "absent", "gesture", "prey", "approach", "environment", "circumstance", "standard", "obvious", "convincing", "ancestor", "encounter", "injury", "creative", "grammar", "attention", "preference", "distraction", "purchase", "culture", "sunrise", "threat"],
         mean={"unfinished": "끝나지 않은", "efficiency": "효율"})
