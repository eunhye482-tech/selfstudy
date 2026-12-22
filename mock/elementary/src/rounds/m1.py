# -*- coding: utf-8 -*-
# 중급 모의고사 1회 — 원본: 중급 독해 2026-3-11 20~24·29~40번 지문 17개를 같은 유형으로 각색
import sys; sys.path.insert(0, '/home/user/work/rounds')
from lib import Round, add
R = Round(1, allow=('complexly',), sid='2026-3-11')
p = R.ps
s = R.sent

add(R, 20, passage=p(20, [0, "Modern writers of song lyrics, however, receive far less acknowledgment.", 2, 3, 4, 5, 6, 7, 8, 12, 13, 15]),
  choices=["셰익스피어의 어휘와 문장 연구를 더 넓혀야 한다.", "문학 연구는 대중가요 가사도 진지한 분석 대상으로 다루어야 한다.", "가사는 음악과 함께 들을 때에만 의미를 지닌다.", "시와 희곡 수업에서 노래를 더 많이 활용해야 한다.", "대중가요가 언어를 너무 빨리 바꾸지 않도록 경계해야 한다."],
  answer=2,
  exp="가사도 이야기와 이미지를 만들고 표현에 새 쓰임을 주는 문학적 특징을 지니므로, 가사를 빼놓는 문학 연구는 뛰어난 이야기 솜씨와 언어적 창의를 놓친다는 주장입니다. ③은 '음악과 함께 불러도 문학적 특징이 사라지지 않는다'는 내용과 반대이고, ①은 도입부 소재를 빌린 함정입니다.")

add(R, 21, passage=p(21, [0, 1, 2, 3, 4, 5, 7, 8, 9, 10, 11, "Work, in other words, has {_|come loose from the map}."]),
  choices=["Workers are losing their way in unfamiliar cities.", "Companies now build offices in more countries than before.", "Digital maps have made outsourcing more expensive.", "Work is no longer tied to one place and can move easily.", "Local labor markets have disappeared completely."],
  answer=4,
  exp="플랫폼 덕분에 회사는 건물을 짓지 않고도 과제 하나 단위로 다른 나라의 작업자에게 일을 맡길 수 있습니다. 즉 일이 특정 장소에 묶이지 않고 쉽게 옮겨 다닌다는 뜻입니다. ②는 '사무실을 옮기지 않아도 된다'는 글과 반대이고, ①·③은 map이라는 낱말에서 빌린 함정입니다.")

add(R, 22, passage=p(22, [0, 1, 2, "This combination is sometimes called coopetition.", 4, 5, 6, 7, 9, 10, 12, 14]),
  choices=["경쟁 조직도 협력할 영역과 독립적으로 결정할 영역을 분명히 나누면 함께 이익을 얻을 수 있다.", "경쟁하는 구단끼리는 어떤 정보도 공유해서는 안 된다.", "협력보다 경쟁 성과를 먼저 챙기는 관리자가 결국 성공한다.", "리그 일정은 각 구단이 따로 정하는 것이 더 효율적이다.", "신뢰만 있으면 별도의 규칙 없이도 협력이 유지된다."],
  answer=1,
  exp="경쟁 구단도 시설·일정 같은 부분에서는 협력하는 것이 이익이지만, 무엇을 함께하고 무엇을 각자 결정할지 계획으로 분명히 해야 협력이 이어진다는 것이 요지입니다. ⑤는 '공유 규칙이 분명하지 않으면 혼란이 생긴다'는 내용과 맞지 않습니다.")

add(R, 23, passage=p(23, [0, 1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 14]),
  choices=["how drivers can avoid heavy traffic at noon", "why fast buses should replace all slow ones", "why how often a bus runs can matter as much as how fast it moves", "the history of the bus timetable in large cities", "how road building changed the shape of cities"],
  answer=3,
  exp="버스를 고를 때 달리는 속도만이 아니라 배차 간격과 운행 시간대가 실제 이동 시간을 좌우한다는 내용입니다. ②는 느려도 자주 오는 버스가 더 빠를 수 있다는 글과 반대입니다.")

add(R, 24, passage=p(24, [0, 1, "Yet commercial expansion can also change what the event communicates.", 3, 4, 5, 6, 8, 9, 10, 11, 12, 13]),
  choices=["How a Festival Brings Money to Local Shops", "Why Governments Should Stop Supporting Events", "Religious Ceremonies Through History", "Planning a Festival in Five Easy Steps", "More Visitors, Less Meaning? The Hidden Cost of Growing an Event"],
  answer=5,
  exp="행사를 키우면 수입은 늘지만 원래의 의미와 원래 참가자를 잃을 수 있으니, 방문객 수만 보고 판단해서는 안 된다는 글입니다. ①은 도입부의 경제적 이익만 다룬 함정이고, ②는 지나친 주장입니다.")

add(R, 29, passage=p(29, [0, 1, ('r', 2, 'even before understanding', 'even before {1|understanding}'), ('r', 3, 'without asking', 'without {2|asking}'), 4, ('r', 5, 'can be more complex', 'can be more {3|complexly}'), 6, ('r', 7, 'remains important', '{4|remains} important'), 8, ('r', 9, 'In this respect, the child', 'The child'), 10, ('r', 12, 'remembers inventing', 'remembers {5|inventing}')]),
  answer=3,
  exp="③ be동사 can be 뒤 보어 자리이고 than과 비교하는 대상이 '관행의 모음'의 성질이므로 형용사 complex가 와야 합니다. ① 전치사 before 뒤 동명사 ② 전치사 without 뒤 동명사 ④ 단수 주어 the capacity에 맞춘 remains ⑤ remember + 동명사(~한 것을 기억하다)로 모두 맞습니다.")

add(R, 30, passage=p(30, [0, ('r', 1, 'protects', '{1|protects}'), ('r', 2, 'greater weight', '{2|greater} weight'), ('r', 3, 'may wait for', 'may {3|wait} for'), "The contrast illustrates situational ethics, where judgments take account of context and consequences instead of applying an absolute rule regardless of the setting.", 6, 8, 9, ('r', 12, 'more than just the final score', '{4|only} the final score'), ('r', 13, 'the trust', 'the {5|trust}')]),
  answer=4,
  exp="결과를 따진다는 것은 점수뿐 아니라 공정한 경쟁과 신뢰에 미치는 대가까지 보는 것이므로, '최종 점수만(only)'이 아니라 '최종 점수 이상(more than just)'을 보아야 한다고 해야 합니다. 바로 다음 문장이 공정성과 신뢰를 말하는 것이 단서입니다.")

add(R, 31, passage=p(31, [0, 1, 2, ('r', 3, 'manage uncertainty', 'manage <<>>'), 4, 5, 6, 8, ('r', 9, 'In this respect, the market price', 'The market price'), 10, ('r', 11, 'In such circumstances, a firm', 'A firm'), 12]),
  choices=["uncertainty", "competition", "transport", "trust", "supply"],
  answer=1,
  exp="미리 정한 가격으로 미래 거래를 약속하면 가격 변동에 노출되는 부분이 줄고 결과가 더 예측 가능해집니다. 따라서 선물 시장은 '불확실성(uncertainty)'을 관리하는 방법입니다. ③·⑤는 '공급과 운송 문제는 여전히 남는다'는 문장과 맞지 않습니다.")

add(R, 32, passage=p(32, [0, 1, 2, 3, 4, 5, 6, "Practical style can be seen as a way of making cooperation easier under those conditions.", 8, ('r', 9, 'the proportion of detail the reader needs', '<<>>'), 10, 11, 15]),
  choices=["the longest explanation the writer can give", "a brief answer without any examples", "the same words a speaker would use", "questions the reader has to answer alone", "the proportion of detail the reader needs"],
  answer=5,
  exp="글쓴이는 독자가 어디서 막힐지 미리 상상해 필요한 만큼만 설명해야 합니다. 바로 앞 문장이 '최대한 자세히 쓰라는 것이 아니다'라고 하므로, 빈칸은 '독자에게 필요한 만큼의 세부 내용'입니다. ①은 앞 문장과 반대입니다.")

add(R, 33, passage=p(33, [0, 1, 2, 3, 4, 5, 6, 9, 10, 11, ('r', 12, 'before the arrangement becomes part of a finished building', '<<>>'), "Participation is a way to gather information and to improve the conditions under which the design will be used."]),
  choices=["after the patients have moved in", "before the arrangement becomes part of a finished building", "only when the client agrees to pay more", "without asking the staff for help", "once the building has opened to the public"],
  answer=2,
  exp="설계 중간에 직원·환자의 의견을 들으면 공사 전에 문제를 볼 수 있다는 글입니다. 따라서 건축가는 '배치가 완성된 건물의 일부가 되기 전에' 바꿀 수 있습니다. ①·⑤는 이미 지은 뒤라 글의 요점과 반대입니다.")

add(R, 34, passage=p(34, [0, 1, "This aspect of Kant's thinking can be compared with Hobbes's view of human conflict.", 3, 4, 5, 6, ('r', 7, 'securing the conditions under which everyone can exercise freedom', '<<>>'), 8, 9, 11, 13]),
  choices=["forcing people to become more generous", "allowing each person to decide alone", "securing the conditions under which everyone can exercise freedom", "keeping a close eye on those who break promises", "rewarding those who obey without question"],
  answer=3,
  exp="모두에게 똑같이 적용되는 규칙은 당장의 행동을 막지만, 사람들이 서로를 믿고 계획을 세울 수 있게 해 줍니다. 그래서 규칙은 '모두가 자유를 누릴 조건을 지켜 준다'고 해야 합니다. ⑤는 '복종 자체를 가치 있게 여기는 것이 아니다'라는 마지막 문장과 반대입니다.")

add(R, 35, passage=p(35, [0, 1, 2, ('u', "Occasional conflicts sometimes have to be resolved in this way."), ('u', "The real concern is a pattern in which every new request displaces exercise, hobbies, or rest."), ('u', 5), ('u', "Woodworking classes have become popular because they let people make furniture for their own homes."), ('u', 7), 8, 12, 13]),
  answer=4,
  exp="급한 일이 생길 때마다 운동·취미·휴식을 미루는 습관이 쌓이면 회복할 시간이 사라진다는 글입니다. ④는 목공 수업이 인기 있는 이유로, 도입부 소재만 빌린 무관한 문장입니다.")

add(R, 36, given=s(36, 0) + ' ' + s(36, 1),
  parts=[["A", s(36, 2) + " Other cases are less obvious, because their visible behavior seems almost continuous."],
         ["B", s(36, 8) + ' ' + s(36, 14)],
         ["C", s(36, 4) + ' ' + s(36, 5) + ' ' + s(36, 6)]],
  answer=1,
  exp="(A) 물시계·쿼츠 시계처럼 반복이 보이는 예와, 겉보기에 연속적인 경우가 있다는 예고 → (C) 그 예로 눈금 초와 방사성 탄소 연대 측정 → (B) 반복은 눈에 보이는 째깍거림일 수도, 많은 사건의 패턴일 수도 있다는 정리 순서입니다.")

add(R, 37, given=s(37, 0) + ' ' + s(37, 1),
  parts=[["A", s(37, 7) + ' ' + s(37, 12)],
         ["B", s(37, 4) + ' ' + s(37, 5)],
         ["C", s(37, 2) + ' ' + s(37, 3)]],
  answer=5,
  exp="(C) 개념을 분명히 하는 철학의 역할 → (B) 반대로 실험 연구가 논증만으로는 줄 수 없는 제약을 준다 → (A) 'The collaboration'이 두 방향으로 작동한다는 정리 순서입니다.")

add(R, 38, given=s(38, 3),
  passage=p(38, [0, 'M', 1, 2, 'M', "Persuasion, then, often involves a conflict between two accounts that organize evidence differently.", 'M', 5, 'M', 9, 10, 'M', 11, 12]),
  answer=2,
  exp="② 앞에서 이야기가 이후 만남을 같은 패턴으로 해석하게 만든다고 했고, 주어진 문장은 그래서 새 통계도 기존 이야기 안에서 설명돼 버린다는 내용입니다. ② 뒤에서 '그러므로 설득은 두 이야기의 대결'이라고 정리됩니다.")

add(R, 39, given=s(39, 5),
  passage=p(39, [0, 1, 'M', 2, 'M', 3, 'M', 4, 'M', 6, 'M', "This can be compared with everyday perception, where movement changes what a person can see and what they learn to expect.", 8]),
  answer=4,
  exp="④ 뒤의 'It controls a virtual body'에서 It이 가리키는 것이 주어진 문장의 '키보드 앞에 앉은 실제 몸'입니다. 실제 몸은 가상 공간에 들어가지 않고 가상의 몸을 조종한다는 흐름입니다.")

add(R, 40, passage=p(40, [0, 1, 2, 3, 4, 5, 6, "Yet that value comes with a financial difficulty.", 8, 12, 14]),
  summary="Live performances are difficult to <<(A)>> on a large scale and often depend on outside funds, but the shared and uncertain experience they offer gives them a <<(B)>> value that keeps an audience.",
  ab=[["reproduce", "distinctive"], ["reproduce", "limited"], ["perform", "distinctive"], ["advertise", "familiar"], ["perform", "limited"]],
  answer=1,
  exp="공연은 대중 매체처럼 대규모로 '재현(reproduce)'하기 어렵고 재정도 불안하지만, 관객이 시간과 공간을 함께하는 '독특한(distinctive)' 가치 때문에 사람들이 계속 찾는다는 글입니다.")

R.finish(["literary", "lyric", "construct", "expression", "circulate", "analysis", "contribution", "platform", "assignment", "flexibility", "facility", "rival", "cooperation", "efficiently", "partnership", "competitive", "independent", "route", "timetable", "journey", "destination", "frequent", "accommodation", "commercial", "distinctive", "ceremony", "visitor", "unfamiliar", "procedure", "technique", "transmit", "contest", "official", "consequence", "advantage", "honestly", "referee", "harvest", "shortage", "uncertainty", "predictable", "landmark", "evidence", "absent", "proportion", "anticipate", "architect", "convenient", "construction", "entrance", "emergency", "generous", "principle", "arbitrary", "promise", "deadline", "justified", "hobby", "vibration", "interval", "continuous", "estimate", "awareness", "assumption", "narrative", "persuasion", "statistic", "virtual", "perception", "reproduce", "audience"],
         mean={"literary": "문학의, 문학적인", "referee": "심판"})
