# -*- coding: utf-8 -*-
# 중급 모의고사 2회 — 원본: 중급 독해 2026-3-10 20~24·29~40번 지문 17개를 같은 유형으로 각색
import sys; sys.path.insert(0, '/home/user/work/rounds')
from lib import Round, add
R = Round(2, allow=('recognizing',), sid='2026-3-10')
p = R.ps
s = R.sent

add(R, 20, passage=p(20, [0, 1, "We should make such expectations explicit and test them.", 3, 4, 5, 8, 9, 10, 11, 12, 13, 14, 16]),
  choices=["선생님의 설명은 의심하지 말고 그대로 받아들여야 한다.", "토론에서는 상대 의견의 약점을 먼저 공격해야 한다.", "빛과 그림자를 정확히 관찰하는 연습을 해야 한다.", "자신의 믿음을 당연하게 여기지 말고 반대 견해와 근거로 시험해 보아야 한다.", "한번 세운 신념은 쉽게 바꾸지 않는 것이 좋다."],
  answer=4,
  exp="기대와 믿음을 드러내 놓고, 반대 견해를 최대한 설득력 있게 세워 보며 근거를 따져 보라는 주장입니다. ①은 '선생님을 존중하면서도 근거를 물을 수 있다'는 내용과 반대이고, ③은 도입부 예시만 빌린 함정입니다.")

add(R, 21, passage=p(21, [0, 1, "This process can be compared with an account of perception given by the philosopher Merleau-Ponty.", 3, 4, "A photograph offers another way to describe this relation.", 6, 7, 8, 15, "A good translator, in this sense, {_|develops the picture rather than painting a new one}."]),
  choices=["brings out what is already in the original instead of inventing a different work", "copies the original word for word without making any choices", "adds pictures to help readers follow the story", "changes the story freely to please new readers", "keeps only the parts that are easy to explain"],
  answer=1,
  exp="사진을 현상하면 없는 그림을 새로 만드는 것이 아니라 이미 찍힌 상을 드러내듯, 번역가도 원작이 허락하는 범위 안에서 그 특징을 독자에게 드러낸다는 뜻입니다. ②는 '번역가가 적극적으로 선택한다'는 내용과 맞지 않고, ④는 '원작에 책임을 진다'는 내용과 반대입니다.")

add(R, 22, passage=p(22, [0, 1, 2, 3, 4, "A large amount of visible content can therefore coexist with quiet losses.", 6, 7, 9, 10, 12, 14]),
  choices=["박물관은 모든 소장품을 온라인에 공개해야 한다.", "오래된 디스크의 파일은 새 프로그램으로 모두 열 수 있다.", "디지털 기술 덕분에 문화 자료가 사라지는 일은 없어졌다.", "옛 사회는 기록을 보존하는 일에 관심이 없었다.", "디지털 보존은 지금 공유되는 양보다 시간이 지나도 계속 읽고 이해할 수 있는지로 판단해야 한다."],
  answer=5,
  exp="사진을 온라인에 올리면 접근은 넓어지지만, 파일 형식·프로그램·설명 페이지가 사라지면 조용한 손실이 생깁니다. 따라서 보존은 지금 공유되는 양이 아니라 시간이 지나도 무엇이 남는지로 따져야 한다는 것이 요지입니다. ③은 글과 반대입니다.")

add(R, 23, passage=p(23, [0, 1, 2, 3, "Their meaning can also change as a relationship develops.", 5, 6, 7, 8, 9, 11, 12, 15]),
  choices=["why avatars cannot express real feelings", "how the meaning of nonverbal signs changes as a relationship develops", "how to end a fight with a close friend", "the reasons partners stop touching in public", "why physical distance always shows a lack of interest"],
  answer=2,
  exp="시선·거리·몸짓 같은 신호의 의미가 관계의 단계와 두 사람이 함께 만든 의미에 따라 달라진다는 글입니다. ④·⑤는 '공개적인 신호가 적다고 덜 가까워진 것은 아니다'라는 내용과 맞지 않습니다.")

add(R, 24, passage=p(24, [0, 1, 2, "Some scholars use the term instrumental stakeholderism for this kind of reasoning.", 4, 5, 6, 7, ('r', 9, 'In this respect, a company', 'A company'), ('r', 10, 'In this respect, the new', 'The new'), 11, 13]),
  choices=["Why Companies Should Ignore Profits", "How Shareholders Choose Their Managers", "Helping Others as a Path to Profit", "The Rising Cost of Paid Leave", "Environmental Rules Are Bad for Business"],
  answer=3,
  exp="직원·고객·지역 사회를 잘 대하는 것이 결국 회사의 이익을 얻는 수단이 될 수 있다는 '도구적 이해관계자주의'를 다룬 글입니다. ①은 '이익 극대화와 반드시 충돌하지는 않는다'는 내용과 반대이고, ④는 첫 문장 예시만 빌린 함정입니다.")

add(R, 29, passage=p(29, [('r', 0, 'is meant to produce', 'is meant {1|to produce}'), 1, ('r', 2, 'that the plan cannot', '{2|that} the plan cannot'), ('r', 3, 'supported by', '{3|supported} by'), "It is tempting to call the whole decision deductive and then treat the result as settled.", 5, 6, ('r', 7, 'can honestly be claimed', 'can honestly {4|be claimed}'), 8, 9, ('r', 13, 'helps the team recognize', 'helps the team {5|recognizing}')]),
  answer=5,
  exp="⑤ help는 목적어 뒤에 동사원형이나 to부정사를 쓰므로 recognize가 되어야 합니다. ① be meant + to부정사 ② events and people을 꾸미는 관계대명사 that ③ An approach를 꾸미는 과거분사(지지받는) ④ 주어 what이 '주장되는' 것이므로 수동태 be claimed가 맞습니다.")

add(R, 30, passage=p(30, [0, ('r', 1, 'familiar material', '{1|unfamiliar} material'), ('r', 2, 'can also give musicians', 'can also {2|give} musicians'), 3, 4, ('r', 5, 'can recognize songs', 'can {3|recognize} songs'), ('r', 6, 'gain more status', 'gain more {4|status}'), "This ranking, however, overlooks the creative and practical work involved in playing existing songs.", 9, ('r', 10, 'can acquire skill', 'can {5|acquire} skill'), 13]),
  answer=1,
  exp="새 밴드는 이미 알려진 곡을 연주하며 박자·화음·관객 다루는 법을 배웁니다. 커버 연주는 '익숙한(familiar)' 곡을 쓰는 것이므로 unfamiliar는 문맥에 맞지 않습니다. 뒤에서 관객이 '들어 본 노래를 알아본다'는 내용이 단서입니다.")

add(R, 31, passage=p(31, [0, 1, 2, "Some theories move from a recognizable example to a statement about human nature as a whole.", 4, ('r', 5, 'A distribution gives', 'A <<>> gives'), 7, 8, 9, ('r', 10, 'In this respect, a careful', 'A careful'), 11, 13]),
  choices=["example", "label", "theory", "distribution", "exception"],
  answer=4,
  exp="눈에 띄는 예 하나로 인간 본성 전체를 말하지 말고, 사람들이 척도의 어느 지점에 얼마나 분포하는지를 보아야 한다는 글입니다. 따라서 빈칸은 '분포(distribution)'입니다. ①·②는 글이 한계가 있다고 지적한 방법입니다.")

add(R, 32, passage=p(32, [0, 1, 2, 3, 4, 5, ('r', 6, 'Several indicators together', '<<>>'), 7, 8, 9, 10, 12, ('r', 13, 'In this respect, the review', 'The review')]),
  choices=["Ratings collected every single day", "Quick answers from the system", "Several indicators together", "Messages of thanks alone", "Complaints from angry customers"],
  answer=3,
  exp="대화가 빨리 끝난 것도 문제가 해결돼서일 수도, 고객이 포기해서일 수도 있으므로 숫자 하나만으로는 판단할 수 없습니다. 그래서 '여러 지표를 함께' 보는 것이 더 유익합니다. ①·④는 숫자나 신호 하나에 기대는 방법입니다.")

add(R, 33, passage=p(33, [0, 1, 2, 3, 4, 5, "Such progress depends on capturing more of the ways capable human drivers respond.", 7, 9, ('r', 10, 'For example, the safe', 'The safe'), ('r', 11, 'In such circumstances, a system', 'A system'), "This is why good results in a controlled test alone are <<>>."]),
  choices=["enough to prove that a car is safe in any city", "the best way to train human drivers", "a reason to stop testing cars in cities", "insufficient to establish reliable behavior everywhere", "more useful than tests on a busy street"],
  answer=4,
  exp="빈 거리에서 비슷한 차량을 본 경험이 붐비는 교차로의 판단을 보장하지 않듯, 통제된 시험의 좋은 결과만으로는 '어디서나 믿을 만하게 행동한다'고 할 수 없습니다. ①은 정반대이고, ⑤는 글의 비교와 맞지 않습니다.")

add(R, 34, passage=p(34, [0, 1, 2, "Examples like these distinguish a mode of production from what people do as consumers.", 4, 5, 6, 7, ('r', 8, 'participate in cultural production', '<<>>'), 13]),
  choices=["only receive what companies make", "participate in cultural production", "stop buying commercial products", "sell their own stories to companies", "avoid sharing things with friends"],
  answer=2,
  exp="연인이 노래에 추억을 붙이고 팬이 새 이야기를 쓰듯, 관객은 산업이 만든 상품에서 출발해도 새로운 의미를 만들어 냅니다. 따라서 빈칸은 '문화 생산에 참여할 수 있다'입니다. ①은 정반대입니다.")

add(R, 35, passage=p(35, [0, 1, 2, 3, ('u', 4), ('u', 5), ('u', 6), ('u', 7), ('u', "Many hospitals now use puzzles and games to help patients relax while they wait."), 13]),
  answer=5,
  exp="해마가 손상된 환자가 퍼즐을 기억하지 못하면서도 실력은 늘어난다는 실험으로, 의식적 기억 없이도 기술 학습이 일어난다는 글입니다. ⑤는 병원이 환자의 긴장을 풀기 위해 퍼즐을 쓴다는 이야기로 흐름과 관계가 없습니다.")

add(R, 36, given=s(36, 0) + ' ' + s(36, 1),
  parts=[["A", s(36, 6) + " Social judgments, however, normally take a larger step beyond the evidence immediately given. " + s(36, 8)],
         ["B", s(36, 2) + ' ' + s(36, 3)],
         ["C", s(36, 4) + ' ' + s(36, 5)]],
  answer=3,
  exp="(B) 연극 장면이었다는 정보가 행동의 의미를 바꿈 → (C) 신뢰성·지능 같은 특성도 '비슷한 해석'이 필요함 → (A) 색이나 크기 판단도 해석이 필요하지만 사회적 판단은 더 큰 걸음을 내딛는다는 순서입니다.")

add(R, 37, given=s(37, 0) + ' ' + s(37, 1),
  parts=[["A", s(37, 5) + ' ' + s(37, 6) + ' ' + s(37, 7)],
         ["B", s(37, 2) + " The brain seems to bring information from different senses together by introducing small delays where necessary. " + s(37, 4)],
         ["C", s(37, 8) + ' ' + s(37, 14)]],
  answer=2,
  exp="(B) 'however' 실제로는 소리와 장면이 하나로 느껴짐 → 뇌가 작은 지연으로 맞춤 → (A) 'A second problem' 그 사이에도 세상은 움직이므로 예측이 필요함 → (C) 정렬과 예측은 서로 다른 문제를 해결한다는 정리 순서입니다.")

add(R, 38, given=s(38, 2),
  passage=p(38, [0, 1, 'M', 3, 'M', "Such variation matters for natural selection.", 'M', 5, 6, 'M', 7, 'M', 8]),
  answer=1,
  exp="① 앞의 '파일은 정확히 복사된다'와 대조되는 것이 주어진 문장(자손은 부모의 유전 물질 조합을 받고 형제마다 다르다)입니다. ① 뒤의 'a further source of variation'은 주어진 문장의 변이를 전제합니다.")

add(R, 39, given=s(39, 6),
  passage=p(39, [0, 1, 2, 'M', 3, 4, 'M', "Scientific proof, however, is different from the grounds people have for everyday knowledge.", 'M', 7, 'M', 8, 'M', 14]),
  answer=3,
  exp="③ 뒤의 'A reporter's demand to check it'에서 it이 가리키는 것이 주어진 문장의 '부모의 사랑에 대한 확신'입니다. 일상적 지식의 근거를 말한 바로 다음, 그 예로 들어가야 합니다.")

add(R, 40, passage=p(40, [0, 1, 2, 3, "These expectations, however, do not stay permanently fixed.", 5, 6, 7, 8, 9, 10, 12]),
  summary="Social norms guide everyday interactions so <<(A)>> that people rarely notice them, yet they can <<(B)>> over time as communities negotiate what is acceptable.",
  ab=[["strictly", "disappear"], ["rarely", "change"], ["quietly", "disappear"], ["smoothly", "change"], ["rarely", "remain"]],
  answer=4,
  exp="인사 같은 관습은 너무 '자연스럽게(smoothly)' 행동을 이끌어 따르고 있다는 것도 모를 정도지만, 공동체가 받아들일 만한 것을 협상하며 시간이 지나 '바뀔(change)' 수 있다는 글입니다.")

R.finish(["explicit", "opposing", "convincingly", "authority", "acknowledge", "critical", "translator", "preserve", "rhythm", "emphasize", "perception", "philosopher", "collection", "format", "database", "coexist", "retrieve", "gaze", "intimacy", "conventional", "gesture", "secure", "restore", "interpret", "employer", "applicant", "supplier", "shareholder", "profit", "environmental", "equipment", "transition", "deductive", "valid", "relevant", "temptation", "logical", "conclusion", "harmony", "tradition", "venue", "status", "acquire", "generosity", "consistently", "trait", "variation", "distribution", "tendency", "satisfaction", "indicator", "misunderstanding", "strategy", "pedestrian", "insufficient", "consumer", "participate", "conscious", "rehearse", "plausible", "align", "delay", "offspring", "sibling", "mutation", "descendant", "empirical", "laboratory", "negotiate", "norm"],
         mean={"database": "데이터베이스", "deductive": "연역적인", "venue": "공연장, 장소"})
