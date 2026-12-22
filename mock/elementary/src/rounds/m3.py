# -*- coding: utf-8 -*-
# 중급 모의고사 3회 — 원본: 중급 독해 2026-3-09 20~24·29~40번 지문 17개를 같은 유형으로 각색
import sys; sys.path.insert(0, '/home/user/work/rounds')
from lib import Round, add
R = Round(3, sid='2026-3-09')
p = R.ps
s = R.sent

add(R, 20, passage=p(20, [0, 1, "Lifelong learning offers a response to that gap.", 3, 4, 5, 6, 7, "Spending on education should therefore be treated as an investment with both social and economic returns.", 9, 10, 15]),
  choices=["학교 교육은 첫 직장에 필요한 기술에 집중해야 한다.", "직무 교육은 회사가 아닌 개인이 책임져야 한다.", "평생 학습의 기회는 삶의 여러 단계에서 누구나 이용할 수 있게 제공되어야 한다.", "야간 강좌보다 정규 학위가 더 큰 가치를 지닌다.", "새로운 도구를 다루는 일은 젊은 직원에게 맡기는 것이 좋다."],
  answer=3,
  exp="한 번의 학교 교육으로는 이후의 변화를 감당할 수 없으므로, 배움의 기회가 삶의 여러 단계에서, 시간과 돈이 없는 사람에게도 열려 있어야 한다는 주장입니다. ①은 '첫 자격에만 몰려 있어서는 안 된다'는 마지막 문장과 반대입니다.")

add(R, 21, passage=p(21, [0, 1, 2, 3, 4, 5, "In this sense, the list of suggestions works as {_|a social mirror}.", 7, 8, 12, 13]),
  choices=["a tool that shows only the user's own past searches", "a screen that lets friends see each other's searches", "a record of the user's personal feelings", "a warning against using search engines too much", "a reflection of what many similar people have searched for"],
  answer=5,
  exp="자동 완성 제안은 개인의 검색 기록만이 아니라 근처 사용자나 비슷하게 행동한 많은 사람의 검색을 바탕으로 만들어지므로, 한 사람에게 보이는 목록에 집단의 관심이 비친다는 뜻입니다. ①은 '개인의 과거 검색에만 기대지 않는다'는 내용과 반대입니다.")

add(R, 22, passage=p(22, [0, 1, "One experiment tried to separate the possibilities by assigning seats with name cards.", 3, 4, 5, 6, 7, 9, ('r', 10, 'In such circumstances, a seat', 'A seat'), 12]),
  choices=["적극적인 학생은 스스로 앞자리를 고르므로 자리를 바꿀 필요가 없다.", "앉는 자리는 학습자가 수업에 참여하는 방식에 영향을 줄 수 있다.", "교실 가운데 자리가 언제나 가장 좋은 자리이다.", "교사는 학생의 성격을 보고 자리를 정해야 한다.", "앞자리에 앉으면 질문하기가 가장 편해진다."],
  answer=2,
  exp="자리를 바꾸자 뒤에 앉던 학생의 참여가 늘고 적극적이던 학생의 참여가 줄었다는 실험을 통해, 자리가 행동에 영향을 준다는 것이 요지입니다. ①은 실험이 부정한 설명이고, ⑤는 '앞자리는 주목을 피하기 어렵다'는 내용과 맞지 않습니다.")

add(R, 23, passage=p(23, [0, "Yet it may be more useful to look at anticipation and motivation while a person is pursuing something.", 2, 3, 4, 5, 6, 7, 9, 10, 14]),
  choices=["the role of dopamine in wanting and pursuing, not just in enjoying results", "why finishing a task always brings the greatest pleasure", "how to practice a piece of music more effectively", "the dangers of pursuing goals with uncertain results", "how a good meal changes the way the brain works"],
  answer=1,
  exp="도파민을 일이 끝난 뒤의 보상으로만 보지 말고, 무언가를 기대하고 추구하는 동기와 몰입 과정에서의 역할로 보아야 한다는 글입니다. ②는 '추구하는 과정과 끝난 뒤의 만족은 바꿔 쓸 수 없다'는 내용과 반대이고, ③·⑤는 예시에서 빌린 함정입니다.")

add(R, 24, passage=p(24, [0, 1, 2, 3, 4, 5, 6, 7, 9, 10, 11, ('r', 12, 'For instance, a person', 'A person'), 14]),
  choices=["Why Athletes Should Stop Before Fifty", "How Baby Boomers Chose Their Careers", "The Growing Cost of Starting a Family", "When a Birthday No Longer Decides What You Can Do", "Age Rules Have Completely Disappeared"],
  answer=4,
  exp="중년에 운동하고 아이를 낳고 사업을 시작하는 사례들이 보이면서, 나이만으로 무엇을 할지 정하던 관념이 느슨해졌다는 글입니다. ⑤는 '나이가 모든 상황에서 무의미해진 것은 아니다'라는 내용과 맞지 않는 지나친 일반화입니다.")

add(R, 29, passage=p(29, [0, 1, ('r', 2, 'someone to listen to', 'someone to {1|listen} to'), ('r', 3, 'because it brings', 'because it {2|bringing}'), ('r', 4, 'is more likely to receive', 'is more likely {3|to receive}'), 5, ('r', 6, 'When a talented worker leaves', 'When a talented worker {4|leaves}'), "This connects an interpersonal skill to the practical work of maintaining a capable group.", 8, ('r', 9, 'In this respect, the manager', 'The manager'), ('r', 10, 'is worthwhile', '{5|is} worthwhile')]),
  answer=2,
  exp="② because 뒤의 절에는 주어 it에 맞는 동사가 필요하므로 brings가 되어야 합니다. ① need someone to + 동사원형 ③ be likely to + 동사원형 ④ 단수 주어 a talented worker에 맞춘 leaves ⑤ 동명사 주어 speaking openly는 단수이므로 is가 맞습니다.")

add(R, 30, passage=p(30, [0, ('r', 1, 'an increase in some pests', 'an {1|increase} in some pests'), 2, ('r', 3, 'drive pests away', '{2|drive} pests away'), ('r', 4, 'may be tempted', 'may be {3|tempted}'), "The long-term result, however, depends on interactions across the garden.", ('r', 6, 'early imbalances may continue', 'early imbalances may {4|continue}'), 7, 8, 9, 10, ('r', 11, 'see fewer plants damaged', 'see {5|more} plants damaged'), 14]),
  answer=5,
  exp="해충을 먹는 곤충과의 관계가 자리 잡을수록 피해 입은 식물은 '줄어들어야(fewer)' 합니다. more는 문맥과 반대입니다. 바로 앞 문장의 '그 사이에는 해충이 늘 수 있다'와 대비되는 흐름이 단서입니다.")

add(R, 31, passage=p(31, [0, 1, "The contrast can be explained by considering how important <<>> was during much of human evolution.", 3, 4, 5, 6, 8, 9, ('r', 10, 'In such circumstances, the second', 'The second'), 14]),
  choices=["trust", "strength", "acceptance", "intelligence", "competition"],
  answer=3,
  exp="무리에서 쫓겨나면 먹을 것·잠자리·보호를 잃었기 때문에, 평가받는 상황 자체가 위협으로 느껴진다는 설명입니다. 따라서 빈칸은 집단의 '받아들여짐(acceptance)'입니다. ②·④는 글의 근거와 관계없는 낱말입니다.")

add(R, 32, passage=p(32, [0, 1, 2, 3, 4, 5, "Noticing unexpected events is useful, because they may call for a quick response.", 7, 8, 10, 11, 12, ('r', 16, 'what the person expected before it arrived', '<<>>')]),
  choices=["what the person expected before it arrived", "how strong the pressure of the touch was", "how warm the other person's hand felt", "how many times the person had been touched", "where the person happened to be sitting"],
  answer=1,
  exp="다리를 꼴 때나 고양이가 뛰어오르는 것을 볼 때처럼 미리 알고 있으면 같은 접촉도 덜 두드러집니다. 감각은 '그것이 오기 전에 무엇을 예상했는지'와 관계가 있다는 것이 핵심입니다. ②는 '압력이 더 세지 않아도 두드러진다'는 내용과 맞지 않습니다.")

add(R, 33, passage=p(33, [0, 1, 2, 3, ('r', 4, 'one a different', 'one another'), 5, 6, 7, 8, ('r', 9, 'use familiar knowledge about walking through a place', '<<>>'), 10, 11, 12, 13]),
  choices=["count the details one by one", "imagine the house as a single photograph", "skip the parts that seem uncertain", "compare the novel with a real map", "use familiar knowledge about walking through a place"],
  answer=5,
  exp="발자크는 방문객이 길을 따라 집에 들어가는 순서로 묘사를 배열하므로, 독자는 '어떤 장소를 걸어 다닌 익숙한 경험'을 이용해 부분들의 배치를 짐작할 수 있습니다. ②는 소설이 사진과 달리 한눈에 보여 줄 수 없다는 첫 부분과 반대입니다.")

add(R, 34, passage=p(34, [0, 1, 2, 3, 4, "A canyon gives these possibilities a clear shape.", 6, 7, 8, 9, 13, ('r', 17, 'unexpected and understandable in the same moment', '<<>>')]),
  choices=["completely predictable from the start", "longer than the setup", "serious and sad at the same time", "unexpected and understandable in the same moment", "familiar to every listener"],
  answer=4,
  exp="마지막 줄은 놀라워야 하지만 앞 내용과 이어져 이해되어야 합니다. 배경지식이 없으면 혼란이 되고, 짐작되면 새로울 것이 없습니다. 따라서 성공한 농담에서 반전은 '뜻밖이면서 동시에 이해되는' 것이어야 합니다. ①·⑤는 효과가 사라지는 경우입니다.")

add(R, 35, passage=p(35, [0, ('u', "In many large cities, it now costs more to enter a famous museum."), ('u', 1), ('u', 2), ('u', 3), ('u', 4), 5, 6, 12, 14]),
  answer=1,
  exp="관광객은 시간이 짧고 다시 오기 어려워 유명한 몇몇 명소에 관심이 몰리지만, 주민은 오래 머물며 덜 알려진 곳도 찾는다는 글입니다. ①은 유명 박물관의 입장료가 올랐다는 이야기로 흐름과 관계가 없습니다.")

add(R, 36, given=s(36, 0) + ' ' + s(36, 1) + ' ' + s(36, 2),
  parts=[["A", "This case shows how actions and policies communicate priorities. " + s(36, 7) + ' ' + s(36, 8)],
         ["B", s(36, 9) + ' ' + s(36, 10) + ' ' + s(36, 11) + ' ' + s(36, 12)],
         ["C", s(36, 3) + ' ' + s(36, 4) + ' ' + s(36, 5)]],
  answer=4,
  exp="(C) 고객을 돕는 데 시간을 쓰면 통화 수가 줄어 손해를 봄 → (A) 'This case'는 정책이 우선순위를 말해 준다는 것을 보여 주고, 속도는 측정하기 쉽다는 문제를 제기 → (B) 통화 수가 같은 두 직원의 예로 숫자의 한계를 보여 주는 순서입니다.")

add(R, 37, given=s(37, 0) + ' ' + s(37, 1),
  parts=[["A", s(37, 6) + ' ' + s(37, 7)],
         ["B", s(37, 2) + ' ' + s(37, 3)],
         ["C", s(37, 4) + ' ' + s(37, 5)]],
  answer=3,
  exp="(B) 강마다 유리한 특징이 달라 여러 계통의 연어가 양식장에 들어옴 → (C) 양식장에서는 성장이 목표가 되어 특성의 가치가 달라짐 → (A) 많은 자손 수 때문에 짧은 시간에 야생 조상과 달라질 수 있다는 순서입니다.")

add(R, 38, given=s(38, 6),
  passage=p(38, [0, 1, 2, 'M', 3, 4, 5, 'M', 7, 'M', 8, 9, 'M', 11, 'M', "Internet and mobile technologies can expand the number of people involved and help connect efforts spread across time and place."]),
  answer=2,
  exp="② 앞에서 주민과 공무원이 재난 뒤 지역 서비스를 정리한다는 '시민 참여'의 예를 들었고, 주어진 문장은 그 참여자들이 연구가 아니라 공공 서비스에 기여한다는 설명입니다. ② 뒤 '같은 플랫폼이 두 활동 모두에 쓰일 수 있다'로 이어집니다.")

add(R, 39, given=s(39, 13),
  passage=p(39, [0, 'M', 1, 2, 'M', 3, 4, 'M', 5, 6, 'M', 9, 10, 'M', 14, 15]),
  answer=5,
  exp="⑤ 뒤의 'The musical event has a place within the sequence'는 주어진 문장의 '선율이 익숙해질 때까지 대비를 미루는 것'의 결과를 설명합니다. 음색 변화는 시점이 중요하다는 ⑤ 앞 내용과도 자연스럽게 이어집니다.")

add(R, 40, passage=p(40, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 13, 14]),
  summary="Modern stage lighting is valued less for how <<(A)>> light it provides than for how it uses <<(B)>> between bright and dark areas to guide what the audience notices.",
  ab=[["warm", "similarities"], ["much", "similarities"], ["little", "differences"], ["much", "differences"], ["colorful", "differences"]],
  answer=4,
  exp="예전 조명은 빛을 '많이(much)' 비추는 것을 중시했지만, 이후에는 밝은 곳과 어두운 곳의 '차이(differences)'로 관객이 무엇을 언제 볼지 이끈다는 글입니다.")

R.finish(["lifelong", "update", "accessible", "opportunity", "institution", "productivity", "investment", "access", "location", "irrelevant", "suggestion", "estimate", "reflect", "relevance", "accumulated", "participate", "assign", "decline", "surround", "visibility", "engagement", "anticipation", "motivation", "pursue", "concentrate", "satisfaction", "attractive", "conventional", "athlete", "midlife", "assumption", "symbolic", "reliable", "barrier", "courtesy", "empathy", "perspective", "approachable", "consequence", "colleague", "workload", "pest", "shelter", "attract", "population", "imbalance", "interval", "presentation", "evolution", "evaluate", "threatening", "physical", "predictable", "pressure", "sensation", "description", "sequence", "atmosphere", "infer", "interpretation", "confusion", "reference", "attraction", "destination", "resident", "priority", "reward", "salmon", "offspring", "volunteer", "disaster", "composer", "melody", "contrast", "purposeful", "silhouette", "brightness"],
         mean={"lifelong": "평생의", "anticipation": "기대, 예상", "midlife": "중년", "imbalance": "불균형", "silhouette": "실루엣, 윤곽"})
