# -*- coding: utf-8 -*-
# 중급 모의고사 8회 — 원본: 중급 독해 2025-3-11-csat 20~24·29~40번 지문 17개를 같은 유형으로 각색
import sys; sys.path.insert(0, '/home/user/work/rounds')
from lib import Round, add
R = Round(8, sid='2025-3-11-csat')
p = R.ps
s = R.sent

add(R, 20, passage=p(20, [0, 1, 2, "But what if a game were built around something students need to learn?", 4, 5, 6, 7, 9, 10, 11, 12, 18]),
  choices=["학생들은 게임을 하는 시간을 줄여야 한다.", "게임은 재미보다 문제 풀이를 우선해야 한다.", "교육용 게임은 게임 속 보상이 배워야 할 내용의 연습과 연결되도록 설계해야 한다.", "수업 시간에는 빠르게 답하는 퀴즈 게임을 활용해야 한다.", "게임은 공부 사이의 휴식으로만 쓰여야 한다."],
  answer=3,
  exp="게임이 붙잡는 주의력을 배움에 쓰려면, 수업에서 배운 개념을 써야만 문제를 풀 수 있도록 보상을 설계해야 한다는 주장입니다. ②는 '여전히 재미있어야 한다'는 내용과 맞지 않고, ④는 글이 '배움과 덜 연결된다'고 한 예입니다.")

add(R, 21, passage=p(21, [0, 1, 2, "Studying theories alone, however, is insufficient.", 4, 5, 7, 8, 9, 12, 13, "For Vitruvius, a good architect needed to {_|walk on two legs}."]),
  choices=["visit building sites on foot every day", "study only mathematics and history", "rely on skill with tools rather than on books", "work closely with political leaders", "combine theoretical study with practical experience"],
  answer=5,
  exp="원리만 아는 사람은 실제로 짓지 못하고, 만들 줄만 아는 사람은 이유를 설명하지 못합니다. '두 다리로 걷는다'는 공부와 실제 경험을 함께 갖춘다는 뜻입니다. ②·③은 한쪽 다리만 쓰는 경우입니다.")

add(R, 22, passage=p(22, [0, 1, 2, 3, "Understanding emotion also helps people consider what other members may be feeling and why.", 5, 6, 7, 8, 9, 10, 11, 17]),
  choices=["자신과 타인의 감정을 이해하고 말로 표현하면 갈등을 실제 문제 해결로 이끌 수 있다.", "회의에서는 감정을 드러내지 않는 것이 좋다.", "마감을 놓친 책임은 분명히 따져야 한다.", "갈등이 생기면 상대의 요구를 모두 들어주어야 한다.", "화가 난 사람과는 대화를 미루는 것이 낫다."],
  answer=1,
  exp="걱정·실망·답답함 중 무엇 때문인지 이름 붙이고 상대의 감정도 헤아리면, 분노에만 반응하지 않고 실제 문제를 논의할 수 있다는 것이 요지입니다. ④는 '자기 관심사를 포기하지 않고도'라는 내용과 맞지 않습니다.")

add(R, 23, passage=p(23, [0, 1, "This example points to a change that came with industry.", 3, 4, 5, 6, 7, "The change affected society well beyond the factory.", 9, 10, 11, 12, 16, 18]),
  choices=["why farmers worked longer hours than factory workers", "the invention of the first factory machine", "how to increase the output of each hour", "how factory machines changed the way people organized time", "the dangers of working at night"],
  answer=4,
  exp="기계를 오래 돌릴수록 더 많이 생산하므로 시간이 생산의 투입 요소가 되었고, 교대 근무와 정해진 시간표가 사회 전체의 생활 방식을 바꾸었다는 글입니다. ③은 글의 일부 계산만 빌린 함정입니다.")

add(R, 24, passage=p(24, [0, 1, "This ordinary act has a long history in the self-portrait.", 3, 4, 5, "The spread of the self-portrait has allowed more people to take part in visual culture.", 7, 8, 9, 10, 17]),
  choices=["Why a Selfie Shows Our True Feelings", "From Painted Portrait to Phone Selfie: Choosing How We Appear", "How to Take a Perfect Selfie", "Phones Have Ended Portrait Painting", "Keeping Your Pictures Private Online"],
  answer=2,
  exp="셀카는 자화상의 오랜 역사를 잇는 행위로, 사람들이 자신이 어떻게 보이고 기억되기를 바라는지 고르는 일이라는 글입니다. ①은 '보여 주고 싶은 모습을 연출할 수 있다'는 내용과 맞지 않습니다.")

add(R, 29, passage=p(29, [0, ('r', 1, 'happens without', '{1|happens} without'), ('r', 2, 'could take much longer', 'could take {2|much} longer'), "Such a contrast shows the value of automatic processes.", ('r', 4, 'and also help', 'and also {3|help}'), 5, ('r', 6, 'is learning them', 'is learning {4|it}'), 8, ('r', 9, 'without choosing', 'without {5|choosing}'), 10, 11, 17]),
  answer=4,
  exp="④ 대명사가 가리키는 것은 Reading and writing(복수)이므로 them이 되어야 합니다. ① 주어 much of the work에 맞춘 단수 happens ② 비교급 longer를 강조하는 much ③ support와 나란한 동사 help ⑤ 전치사 without 뒤 동명사 choosing이 맞습니다.")

add(R, 30, passage=p(30, [('r', 0, 'work harder', 'work {1|less}'), "Yet competition can sometimes have the opposite effect.", ('r', 2, 'care about staying', 'care about {2|staying}'), ('r', 3, 'seem less attractive', 'seem {3|less} attractive'), ('r', 4, 'feel uncomfortable', 'feel {4|uncomfortable}'), ('r', 5, 'hold back', '{5|hold} back'), 6, 8, 9, 10, 17]),
  answer=1,
  exp="상은 보통 더 '열심히(harder)' 일할 이유가 됩니다. 바로 다음 문장이 '경쟁이 반대 효과를 낼 수 있다'고 하므로, 첫 문장은 노력을 늘린다는 내용이어야 합니다. 따라서 less는 문맥에 맞지 않습니다.")

add(R, 31, passage=p(31, [0, 1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, "Literature gives learners a <<>> for reading that grammar study alone cannot supply."]),
  choices=["rule", "test", "purpose", "word", "grade"],
  answer=3,
  exp="등장인물이 약속을 지킬지 궁금해지면 모든 표현을 알기 전에도 문장을 따라가게 됩니다. 문학은 문법 공부만으로는 줄 수 없는 읽기의 '목적(purpose)'을 준다는 흐름입니다.")

add(R, 32, passage=p(32, [0, 1, "Education can help people <<>>.", 3, 4, 5, 6, 8, 9, 10, 11, 13, 16]),
  choices=["react faster than others", "hide their strong feelings", "follow the strongest signal in the room", "avoid every difficult message", "pause between what happens and what they do"],
  answer=5,
  exp="바로 다음 문장의 'A pause'가 단서입니다. 교육은 일어난 일과 행동 사이에 잠시 멈춰 다른 설명과 장기적 결과를 생각하게 해 준다는 글입니다. ③은 '가장 강한 신호를 늘 따르지 않게 한다'는 내용과 반대이고, ②는 '감정이 사라지게 하는 것은 아니다'라는 내용과 맞지 않습니다.")

add(R, 33, passage=p(33, [0, 1, 2, "A recommendation system can therefore shape which songs, pictures, or stories receive that attention.", 4, 5, 6, 8, 9, 10, "A list can <<>> even when it feels like a personal choice.", 17]),
  choices=["free listeners from advertising", "quietly guide exploration", "make every song equally popular", "replace the need for artists", "cost the listener money"],
  answer=2,
  exp="추천 목록은 다음 곡을 쉽게 골라 주지만, 무엇이 먼저 보일지는 서비스가 정합니다. 그래서 스스로 고른다고 느껴도 목록이 '탐색을 조용히 이끈다'는 흐름입니다. ①은 광고로 돈을 번다는 내용과 반대입니다.")

add(R, 34, passage=p(34, [0, 1, 2, "Music offers another example.", 4, 5, 6, 7, 8, 9, 10, 11, "A restriction, then, can be part of a structure that <<>>."]),
  choices=["prevents people from acting freely", "only tells players what is forbidden", "musicians often ignore", "makes a new kind of action possible", "should be changed every season"],
  answer=4,
  exp="야구의 규칙, 악보, 법은 행동을 제한하는 동시에 그것 없이는 할 수 없는 경기·합주·계약을 가능하게 합니다. 따라서 제한은 '새로운 종류의 행동을 가능하게 하는 구조'의 일부입니다. ①·②는 규칙의 한쪽 면만 본 답입니다.")

add(R, 35, passage=p(35, [0, 1, 2, "This convenience helped sports tourism grow in the twentieth century.", ('u', 4), ('u', 5), ('u', "Many railways today offer cheaper tickets to travelers who book early."), ('u', 6), ('u', 7), 8, 9, 10, "The car, then, is one reason more people could travel to watch or take part in sport."]),
  answer=3,
  exp="자동차 덕분에 장비를 싣고 기차역에서 먼 곳까지 갈 수 있게 되어 스포츠 관광이 늘었다는 글입니다. ③은 요즘 철도의 조기 예매 할인 이야기로 흐름과 관계가 없습니다.")

add(R, 36, given=s(36, 0) + ' ' + s(36, 1),
  parts=[["A", s(36, 2) + ' ' + s(36, 3)],
         ["B", s(36, 8) + ' ' + s(36, 9) + ' ' + s(36, 10) + ' ' + s(36, 17)],
         ["C", "What makes people keep their agreements when it is hard to see every action directly? " + s(36, 5) + ' ' + s(36, 6) + ' ' + s(36, 7)]],
  answer=1,
  exp="(A) 농부와 지주가 서로에게 손해를 끼칠 수 있는 예 → (C) 그런데도 약속을 지키는 이유로 작은 공동체의 평판 → (B) 울타리를 고치지 않는 지주의 예와 '평판의 가치'라는 정리 순서입니다.")

add(R, 37, given=s(37, 0) + " This is an example of emotional contagion.",
  parts=[["A", "Perhaps the shape of the group changed the information available to each bird. " + s(37, 8) + ' ' + s(37, 18)],
         ["B", s(37, 5) + ' ' + s(37, 6)],
         ["C", "One study looked at birds watching for danger while eating. " + s(37, 3) + ' ' + s(37, 4)]],
  answer=5,
  exp="(C) 먹이를 먹으며 경계하는 새 연구, 원형으로 먹을 때 서로 보여 움직임이 맞음 → (B) 일렬로 먹을 때는 서로 보이지 않아 더 불안해함 → (A) 무리의 모양이 정보에 영향을 준다는 해석의 순서입니다.")

add(R, 38, given=s(38, 4),
  passage=p(38, [0, "Both approaches can support invention, but they do so in different ways.", 'M', 2, 3, 'M', 5, 6, 'M', 7, 8, 'M', 9, 'M', "This is why a system for protecting trade secrets can matter even when patents are available."]),
  answer=2,
  exp="② 뒤의 'Once the information is widely known'은 주어진 문장(직원이나 계약자가 일하며 알게 된 것을 밝힐 수 있다)의 결과입니다. 비밀에 오래 기대고 싶다는 ② 앞 내용과 그 위험을 잇는 자리입니다.")

add(R, 39, given=s(39, 11),
  passage=p(39, [0, 'M', 1, 2, 'M', "Objects do not always move through a simple path from purchase to disposal.", 4, 'M', 5, 6, 'M', 8, 9, 10, 'M', "The life of an object is a changing process rather than a fixed series of steps."]),
  answer=5,
  exp="⑤ 앞에서 창고에 있던 시간이 '구입에서 폐기까지의 길'에 딱 맞지 않았다고 했고, 주어진 문장의 It이 그 보관 시간을 가리켜 '이야기에 쉼표를 찍었다'고 말합니다.")

add(R, 40, passage=p(40, [0, "What information does that label actually give about risk?", 2, 3, 4, 5, 6, "Safety depends on what is present and how it has been assessed.", 8, 9, 10, 11, 16]),
  summary="The label natural says little about safety, because a natural ingredient can <<(A)>> from batch to batch, which makes test results less <<(B)>>.",
  ab=[["vary", "popular"], ["vary", "reliable"], ["remain", "reliable"], ["disappear", "expensive"], ["remain", "popular"]],
  answer=2,
  exp="자연에서 얻은 원료는 자란 곳·계절·보관 방식에 따라 묶음마다 성분이 '달라지므로(vary)', 한 묶음의 검사 결과가 다른 묶음에 대해 덜 '믿을 만하다(reliable)'는 글입니다.")

R.finish(["distraction", "opportunity", "fraction", "entertaining", "enjoyment", "architect", "ancient", "mathematics", "insufficient", "principle", "authority", "status", "structure", "practical", "frustrated", "disappointed", "coworker", "deadline", "client", "blame", "tense", "industry", "shift", "industrialization", "daylight", "harvest", "identical", "output", "schedule", "selfie", "self-portrait", "reveal", "visual", "appearance", "circulate", "deliberate", "muscle", "automatic", "conscious", "adjustment", "grip", "competition", "discomfort", "tension", "involvement", "insulting", "reflection", "advertiser", "recommendation", "exploration", "commercial", "incentive", "contract", "property", "coordinate", "restriction", "convenience", "luggage", "departure", "remote", "landowner", "irrigation", "reputation", "agreement", "contagion", "flock", "coordinated", "patent", "secrecy", "contractor", "disclose", "confidential", "disposal", "maintenance", "second-hand", "storage", "ingredient", "composition", "batch", "specification", "reliability"],
         mean={"recommendation": "추천"})
