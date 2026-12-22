# -*- coding: utf-8 -*-
# 중급 모의고사 7회 — 원본: 중급 독해 2026-3-03 20~24·29~40번 지문 17개를 같은 유형으로 각색
import sys; sys.path.insert(0, '/home/user/work/rounds')
from lib import Round, add
R = Round(7, allow=('having',), sid='2026-3-03')
p = R.ps
s = R.sent

add(R, 20, passage=p(20, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 14, 15]),
  choices=["과학자는 다른 사람이 만든 장비를 쓰지 말아야 한다.", "실험 결과가 다르면 둘 중 하나는 반드시 틀린 것이다.", "활쏘기에서는 좋은 활보다 바른 자세가 더 중요하다.", "어떤 방법이 사회적 배경에서 나왔다는 이유만으로 그 결과를 무시해서는 안 된다.", "연구 방법은 공유하지 말고 각자 개발해야 한다."],
  answer=4,
  exp="방법과 도구에는 역사가 있지만 그것으로 얻은 측정은 여전히 세상에 대한 질문에 답할 수 있고, 방법의 출처와 결과의 정확성은 별개의 문제라는 주장입니다. ⑤는 '자원을 공유해야 오류를 찾을 수 있다'는 내용과 반대이고, ③은 비유에서 빌린 함정입니다.")

add(R, 21, passage=p(21, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 14, "A good performer can {_|find new rooms in an old house}."]),
  choices=["reveal aspects of a familiar piece that listeners had not noticed", "play old songs on newly invented instruments", "move a performance to a different concert hall", "replace a traditional melody with new notes", "compete to be the first to play a new piece"],
  answer=1,
  exp="연주자는 익숙한 곡의 음은 그대로 두고 속도와 강조를 바꿔, 청중이 놓쳤던 관계와 느낌을 들리게 만듭니다. '옛 집에서 새 방을 찾는다'는 익숙한 곡에서 새로운 면을 드러낸다는 뜻입니다. ④는 '음은 그대로 둔다'는 내용과 반대이고, ②는 '새 악기가 필요 없다'는 내용과 맞지 않습니다.")

add(R, 22, passage=p(22, [0, 1, 2, 3, 4, 5, 6, 7, 11, 12, 13, 14, 17, 19]),
  choices=["물건의 위치는 언제나 최대한 자세히 알려 주어야 한다.", "다른 사람에게 물건을 빌려주는 일은 피해야 한다.", "질문에 답할 때는 상대가 다음에 무엇을 하려는지 생각해 맞는 정보를 주어야 한다.", "손님에게는 짧게 대답하는 것이 예의이다.", "잃어버린 물건은 대신할 것을 찾는 것이 가장 빠르다."],
  answer=3,
  exp="'펜이 어디 있어?'라는 질문 뒤에는 서류에 서명하려는 목적이 있으므로, 답하는 사람은 그 목적을 짐작해 필요한 만큼의 정보를 주어야 한다는 것이 요지입니다. ①은 '세부 정도는 상황과 목적에 따라 다르다'는 내용과 맞지 않고, ⑤는 '특별한 펜이라면 대체품은 소용없다'는 내용과 반대입니다.")

add(R, 23, passage=p(23, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 17]),
  choices=["why software will soon replace customer service workers", "how to answer customer complaints politely", "the history of job titles in large companies", "why workers should avoid learning new tools", "how new technology changes the skills a workplace needs"],
  answer=5,
  exp="고객 메시지를 분류하는 소프트웨어가 들어오면서 직원의 업무와 필요한 기술이 바뀌고, 회사는 교육과 연습 시간으로 그 변화를 도울 수 있다는 글입니다. ①은 '시스템을 점검하고 개선하는 일이 늘어난다'는 내용과 맞지 않습니다.")

add(R, 24, passage=p(24, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]),
  choices=["Why Famous Stories Are Not Worth Rereading", "Seeing the Familiar Again Through a New Translation", "How to Become a Professional Translator", "The Original Text Is Always Better", "Comparing the Prices of Translated Books"],
  answer=2,
  exp="잘 아는 작품은 장면을 그냥 지나치기 쉽지만, 새로운 번역의 낱말 선택은 그 이미지를 다시 눈앞에 세워 익숙한 작품을 새롭게 경험하게 한다는 글입니다. ①은 글과 반대이고, ④는 글에서 다루지 않은 주장입니다.")

add(R, 29, passage=p(29, [0, ('r', 1, 'that helps in one spot', 'that {1|helps} in one spot'), ('r', 2, 'survive and produce', 'survive and {2|produce}'), 3, ('r', 4, 'it already has', 'it already {3|having}'), 5, ('r', 6, 'can pass before', 'can {4|pass} before'), 9, 10, 11, ('r', 12, 'its seeds inherit', 'its seeds {5|inherit}'), 13]),
  answer=3,
  exp="③ traits를 꾸미는 관계절 (that) it already has에서 주어 it 뒤에는 동사가 필요하므로 has가 되어야 합니다. ① 단수 선행사 A feature에 맞춘 helps ② survive와 나란한 동사 produce ④ can + 동사원형 ⑤ 복수 주어 its seeds에 맞춘 inherit가 맞습니다.")

add(R, 30, passage=p(30, [0, 1, ('r', 2, 'the ground is level', 'the ground is {1|level}'), 3, ('r', 4, 'with more questions', 'with {2|no} questions'), 5, ('r', 6, 'A broader term', 'A {3|broader} term'), ('r', 7, 'A narrower description', 'A {4|narrower} description'), 8, 9, ('r', 10, 'saves that effort', '{5|saves} that effort'), 13, 19]),
  answer=2,
  exp="'들판'이라는 이름은 장소를 분류해 주지만, 경기를 하려는 사람과 식물을 연구하려는 사람 모두에게 '더 많은(more)' 질문을 남깁니다. 다음 문장의 '그들은 목적에 따라 세부 사항을 묻는다'가 단서이므로 no는 문맥에 맞지 않습니다.")

add(R, 31, passage=p(31, [0, 1, 2, 3, 4, 5, 6, "When money is treated as the main measure of achievement, differences in audience and <<>> are easy to miss.", 8, 9, 10, 11, 12]),
  choices=["income", "price", "wealth", "fame", "opportunity"],
  answer=5,
  exp="판매는 구매자가 작품을 어떻게 알게 되는지, 작가가 인기 없는 주제를 택했는지 등에 따라 달라집니다. 돈을 성취의 척도로 삼으면 관객과 '기회(opportunity)'의 차이가 가려진다는 흐름입니다. ①·③은 돈으로 오히려 드러나는 차이입니다.")

add(R, 32, passage=p(32, [0, 1, 2, 3, 4, 5, 6, 11, 12, 13, "<<>> can influence which event looks like a cause.", 18]),
  choices=["The length of a history book", "The number of workers involved", "The writer's personal feelings", "The choice of a beginning", "The price of old records"],
  answer=4,
  exp="한 역사가는 임금 삭감에서, 다른 역사가는 그 전의 노동자 모임에서 이야기를 시작합니다. 어디서 시작하느냐에 따라 무엇이 원인처럼 보이는지가 달라지므로 빈칸은 '시작점의 선택'입니다. ③은 글이 '기록으로 검증할 수 있다'고 한 내용과 맞지 않습니다.")

add(R, 33, passage=p(33, [0, 1, 2, 3, 4, 5, 6, 7, 8, 15, 17, ('r', 19, 'the order in which people encounter their spaces', '<<>>')]),
  choices=["the order in which people encounter their spaces", "the number of rooms a building contains", "the price of the materials used", "the color of the walls", "the size of the windows"],
  answer=1,
  exp="방의 수가 같아도 빛·문·의자가 사람을 어떻게 이끄는지, 무엇을 먼저 보고 어디로 가는지에 따라 경험이 달라집니다. 따라서 차이는 '공간을 마주하는 순서'에서 옵니다. ②는 '방의 수가 같아도 경험이 다르다'는 내용과 반대입니다.")

add(R, 34, passage=p(34, [0, 1, 2, 3, 4, "Recording an action and using a record to draw a conclusion <<>>.", 9, 10, 11, 12, 17]),
  choices=["always lead to the same result", "are done by the same person", "are separate steps", "cost about the same amount", "happen at the very same moment"],
  answer=3,
  exp="이웃을 위해 매주 물건을 사는 사람의 기록만으로 그가 그 물건을 원한다고 추론할 수 없듯, 행동을 기록하는 것과 그 기록으로 결론을 내리는 것은 '별개의 단계'입니다. ⑤는 '두 번째 단계가 한참 뒤에 일어날 수 있다'는 마지막 문장과 반대입니다.")

add(R, 35, passage=p(35, [0, 1, 2, 3, ('u', 4), ('u', 5), ('u', 6), ('u', 7), ('u', "Many people now use apps that remind them of the plans they have made."), 8, "Giving reasons, then, is closely connected with having a real opportunity to choose."]),
  answer=5,
  exp="약속을 지킬지 고민할 때 이유를 따져 보는 습관과, 그것이 자유로운 선택 가능성과 연결된다는 글입니다. ⑤는 일정 알림 앱에 관한 이야기로 흐름과 관계가 없습니다.")

add(R, 36, given=s(36, 0) + ' ' + s(36, 1) + ' ' + s(36, 2),
  parts=[["A", s(36, 6) + ' ' + s(36, 7) + ' ' + s(36, 8)],
         ["B", s(36, 15) + ' ' + s(36, 17)],
         ["C", s(36, 3) + ' ' + s(36, 4) + ' ' + s(36, 5)]],
  answer=4,
  exp="(C) 계속 물을 수 있지만 어느 순간 해를 깨닫고 돌려줌 → (A) 'In other situations' 다시 묻는 것이 쓸모 있는 경우와 두 사람의 논의 → (B) 받아들여진 판단이 논의를 마무리한다는 정리 순서입니다.")

add(R, 37, given=s(37, 0) + ' ' + s(37, 1),
  parts=[["A", s(37, 4) + ' ' + s(37, 5) + ' ' + s(37, 6)],
         ["B", s(37, 2) + ' ' + s(37, 3)],
         ["C", s(37, 7) + " That is a different picture from the change described here."]],
  answer=2,
  exp="(B) 늘어나는 천의 점처럼 은하 사이가 멀어짐 → (A) 그러나 진짜 천은 방 안에 있어 오해를 줄 수 있고, 우주는 더 큰 방으로 퍼지는 것이 아님 → (C) 방 안에 퍼지는 기체는 이와 다른 그림이라는 순서입니다.")

add(R, 38, given=s(38, 2),
  passage=p(38, [0, 1, 'M', 3, 'M', 4, 'M', 5, 'M', 7, 8, 'M', 13, 16]),
  answer=1,
  exp="① 앞에서 말하는 사람이 손으로 휘어진 길을 그려 보였고, 주어진 문장의 'The movement'가 그 손동작을 가리킵니다. ① 뒤의 'The words'는 손동작과 대비되는 말의 역할을 설명합니다.")

add(R, 39, given=s(39, 8),
  passage=p(39, [0, 1, 'M', 2, 3, 'M', 4, 'M', 5, 6, 7, 'M', 10, 11, 'M', 16]),
  answer=4,
  exp="④ 앞에서 '지침은 공개하면서도 혼자 일하기 전에 연습을 요구할 수 있다'고 했고, 주어진 문장은 그래서 공개와 훈련이 서로를 돕는다고 정리합니다. 이어서 전문가가 가르치는 장면으로 훈련의 역할을 구체화합니다.")

add(R, 40, passage=p(40, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 17]),
  summary="Older learners keep practicing more readily when tasks match their own <<(A)>> and when they feel that their earlier <<(B)>> can help.",
  ab=[["age", "teachers"], ["schedules", "mistakes"], ["purposes", "mistakes"], ["age", "experience"], ["purposes", "experience"]],
  answer=5,
  exp="가족과 대화하려는 사람, 여행을 준비하는 사람처럼 배우는 '목적(purposes)'에 맞는 과제를 주고, 이전 '경험(experience)'이 쓸모 있다고 느끼게 하면 나이 든 학습자가 꾸준히 연습한다는 글입니다.")

R.finish(["laboratory", "procedure", "sensor", "investigation", "dismiss", "origin", "archer", "stance", "manufactured", "accurate", "accent", "inherited", "expectation", "pacing", "emphasis", "interpretation", "tension", "playful", "technique", "substitute", "visitor", "precise", "routine", "adjustment", "colleague", "supervisor", "investigate", "transition", "translator", "texture", "rhythm", "rendering", "automatically", "renew", "shady", "descendant", "generation", "population", "level", "caretaker", "unnecessary", "gallery", "income", "achievement", "opportunity", "investment", "historian", "wage", "dispute", "convincing", "overlook", "narrow", "doorway", "encourage", "purchase", "recommend", "conduct", "infer", "inference", "profile", "invitation", "consequence", "wallet", "tempted", "galaxy", "expand", "universe", "gesture", "continuous", "channel", "expert", "uneven", "openness", "feedback", "retire", "relative"],
         mean={"archer": "궁수", "stance": "자세", "shady": "그늘진"})
