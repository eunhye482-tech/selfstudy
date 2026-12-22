# -*- coding: utf-8 -*-
# 초급 21회 — 원본 2023-3-09
import sys; sys.path.insert(0, '/home/user/work/rounds')
from lib import Round, add
R = Round(21, sid='2023-3-09'); p = R.ps; s = R.sent

add(R, 20, passage=p(20, [0, 2, 3, 4, 5, 6, 7, "We should therefore be willing to feel uncertain while doing something worthwhile.", 9, 10, 11]),
 choices=["두려움이 모두 사라질 때까지 준비를 계속해야 한다.", "불안하더라도 작은 시도를 통해 행동하며 자신감을 키워야 한다.", "이미 잘하는 일에 집중해 자신감을 먼저 쌓아야 한다.", "발표할 때는 긴장한 모습을 감추는 법을 배워야 한다.", "실수를 줄이려면 질문을 미리 여러 개 준비해야 한다."], answer=2,
 exp="마지막 'should ... be willing to feel uncertain while doing something worthwhile'이 주장입니다. ①은 'A person who waits for all fear to pass' 문장과 반대, ③은 글이 한계로 지적한 태도, ⑤는 사례의 일부를 주장으로 바꾼 것입니다.")

add(R, 21, passage=p(21, [0, 1, 2, 3, 4, "This kind of unnecessary addition is sometimes called {_|gold plating}.", 6, 7, 8, 9, 10, 11]),
 choices=["covering the surface of a tool with expensive material", "spending money to reward team members for good work", "adding impressive features that the project does not really need", "copying a feature that a rival team has already made", "improving the portion of a tool that staff use most"], answer=3,
 exp="의뢰인은 단순한 결과를 원했는데 전문가가 쓸모없는 화려한 기능에 시간을 쓰는 것이 gold plating입니다. ①은 gold라는 낱말의 글자 뜻에 끌린 함정, ⑤는 반대로 꼭 해야 할 일입니다.")

add(R, 22, passage=p(22, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]),
 choices=["이민자는 새로운 사회에 빨리 적응하려면 옛 풍습을 버려야 한다.", "같은 풍습은 어느 지역에서나 똑같이 받아들여진다.", "이민의 역사를 보면 한때 있었던 차별은 시간이 지나면서 이미 모두 사라졌음을 알 수 있다.", "진정한 수용은 사람들이 자기 문화를 지키면서도 함께 살 수 있게 차이를 인정하는 것이다.", "새 언어를 배우는 것은 집에서 고향 말을 하지 않는 것에서 시작된다."], answer=4,
 exp="'부분적 동화'는 두 문화를 함께 지닐 자리를 주는 것이며, 마지막 문장처럼 수용에는 생각과 생활 방식의 차이를 인정하는 것이 필요합니다. ②는 지역에 따라 다르다는 내용과 반대, ③은 장벽이 계속된다는 내용과 반대입니다.")

add(R, 23, passage=p(23, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]),
 choices=["how advertising helps new music find a large audience", "why stations often stay with familiar songs to keep listeners", "ways listeners can ask a station to play new music", "the reason devoted fans dislike commercial radio", "how a station learns what its listeners like"], answer=2,
 exp="광고 수입이 청취자 수에 달려 있어 방송국이 익숙한 노래 중심의 작은 선곡표를 쓴다는 글입니다. ①은 방향이 반대, ⑤는 첫 문장 일부만 다룬 지엽적인 내용입니다.")

add(R, 24, passage=p(24, [0, 1, 2, 3, 4, 5, 6, 7, 9, 10]),
 choices=["The End of the Daily Newspaper", "Why Factory Towns Are Closing", "Old News, New Meaning", "How to Write a Report for Researchers", "Read Today's News and Forget the Past"], answer=3,
 exp="온라인 기록 보관소 덕분에 옛 기사를 함께 읽으며 지금 사건의 의미를 새롭게 이해할 수 있다는 글입니다. ②는 예시(공장 폐쇄)만 다룬 것, ⑤는 반대 내용입니다.")

add(R, 29, passage=p(29, [0, ('r',1,'as proof that','as proof {1|that}'), 2, ('r',3,'can be part','can {2|be} part'), ('r',4,'instead of fighting','instead of {3|to fight}'), 5, ('r',6,'because an outcome matters','because an outcome {4|matters}'), ('r',7,'what it can help','what it can {5|help}'), 8, 9, 11]),
 answer=3,
 exp="③ instead of는 전치사이므로 뒤에 동명사 fighting이 와야 합니다. ① 명사 proof의 동격절을 이끄는 that ② 조동사 뒤 동사원형 ④ 단수 주어 an outcome에 맞춘 matters ⑤ 조동사 can 뒤 동사원형입니다.")

add(R, 30, passage=p(30, [0, ('r',1,'available in their region','{1|available} in their region'), ('r',2,'gave them access','{2|gave} them access'), ('r',3,'easier to produce','{3|easier} to produce'), 4, ('r',5,'harder to appreciate','{4|easier} to appreciate'), ('r',6,'can help restore','can help {5|restore}'), 7, 10]),
 answer=4,
 exp="옷이 어디서 누가 만들었는지 모른 채 소비되면 그 뒤에 있는 사람과 자원을 '알아보기 더 어려워지므로(harder)' 해야 합니다. 바로 다음에 '장소에 주목하면 그 앎을 되살릴 수 있다'는 내용이 단서입니다.")

add(R, 31, passage=p(31, [0, 1, 2, 3, 4, 5, 6, ('r',7,'leisure easier','<<>> easier'), 8, 9, 10, 11]),
 choices=["travel", "shopping", "leisure", "education", "business"], answer=3,
 exp="TV 덕분에 극장에 가지 않고 거실에서 즐길 수 있게 되었다는 예시가 근거이므로 빈칸은 '여가(leisure)'입니다. ①은 교통 이야기에 끌린 함정입니다.")

add(R, 32, passage=p(32, [0, 1, 2, 3, 4, 5, 6, 7, "The picture also contains <<>>, such as which thing is inside another and which creature is moving it.", 9, 10, 11]),
 choices=["a longer list of names", "the color of each object", "the labels a computer chooses", "the feelings of the person searching", "links between the things in it"], answer=5,
 exp="예시의 '무엇이 무엇 안에 있고 누가 옮기는지'는 사물 사이의 관계(relationships)입니다. 본문 낱말을 바꿔 쓴 links between the things가 정답이고, ①·③은 본문 낱말을 빌린 함정입니다.")

add(R, 33, passage=p(33, [0, 1, 2, 3, 4, 5, 6, ('r',7,'close enough to current concerns for people to see their value','<<>>'), 8, 9]),
 choices=["connected to what people were then trying to understand", "too difficult for any researcher to repeat", "popular because a large audience liked him", "useful only for the inventors who had new materials", "written in a way that everyone could not read"], answer=1,
 exp="멘델의 연구는 시대의 질문이 바뀐 뒤에야 가치가 보였습니다. 'close enough to current concerns'를 '당시 알고자 하던 것과 연결되어'로 바꿔 쓴 ①이 정답입니다. ②~⑤는 본문에 근거가 없습니다.")

add(R, 34, passage=p(34, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, ('r',10,'circulate in the form of many small copies that traveled much farther than a single painting','<<>>')]),
 choices=["stay with only one person who could visit it", "become a painting that took a long time to make", "lose its value because too many people had seen it", "give way to the business that sold the pictures", "travel widely without anyone having to go there"], answer=5,
 exp="사진 인쇄로 같은 풍경이 여러 사람에게 퍼졌으므로 그 장소는 '직접 가지 않아도 널리 퍼져 나갔다'는 뜻입니다. ①·②는 사진 이전의 그림에 해당하고, ③은 본문에 없는 판단입니다.")

add(R, 35, passage=p(35, [0, 1, 2, ('u',3), ('u',4), ('u',5), ('u',"A company may also buy a new office building so that more staff can work there."), ('u',6), 8, 11]),
 answer=4,
 exp="원격 근무를 시작하기 어려운 이유와 쉽게 만드는 변화에 대한 글입니다. ④는 직원을 사무실에 더 모으려는 이야기로, 핵심 낱말은 같지만 논점이 다릅니다.")

add(R, 36, given=s(36,0)+' '+s(36,1),
 parts=[["A", "That expectation can be favorable or unfavorable. "+s(36,6)+' '+s(36,7)],
        ["B", "The habit can also lead us to form a general idea about the people in a group. "+s(36,4)],
        ["C", s(36,8)+' '+s(36,9)+' '+s(36,11)]],
 answer=2,
 exp="(B) 습관이 집단에 대한 일반적 생각을 만듦 → (A) 'That expectation'이 (B)의 예상을 받아 뇌의 빠른 비교와 나중의 수정을 설명 → (C) 일반적 패턴을 출발점으로 쓰되 규칙으로 여기지 말라는 결론입니다.")

add(R, 37, given=s(37,0)+' '+s(37,1),
 parts=[["A", "These changes, however, have a cost. "+s(37,5)],
        ["B", "A plant's past conditions can also affect what it does next. "+s(37,4)+' '+s(37,6)],
        ["C", s(37,2)]],
 answer=4,
 exp="(C) 'These changes' 더 멀리 탐색하게 됨 → (A) 'These changes, however' 대가가 있음 → (B) 과거 조건도 영향을 준다는 추가 내용입니다. (C)−(A)−(B) 순서입니다.")

add(R, 38, given=s(38,8),
 passage=p(38, [0, 1, 2, 3, 4, 'M', 5, 'M', 6, 'M', 7, 'M', 9, 'M', 10, 11]),
 answer=1,
 exp="① 앞에서 '원본을 남기고 시도했다가 되돌릴 수 있다는 자유'를 말했고, 주어진 문장은 그 자유의 방법인 Undo를 설명합니다.")

add(R, 39, given=s(39,3),
 passage=p(39, [0, 1, 2, 'M', 4, 'M', 5, 'M', 6, 'M', 7, 'M', 8, 10]),
 answer=1,
 exp="① 앞은 도구 지식이 조금 있으면 차이를 알아본다는 내용이고, 주어진 문장은 그것을 전문가의 수준으로 넓힙니다. ① 뒤의 'matter at more than one level'이 이를 받습니다.")

add(R, 40, passage=p(40, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]),
 summary="Historical fiction can bring <<(A)>> parts of the past into view by imagining details, but readers should not treat those details as <<(B)>>.",
 ab=[["famous","proof"],["modern","feelings"],["forgotten","stories"],["famous","stories"],["forgotten","proof"]], answer=5,
 exp="기록에 잘 남지 않은(neglected → forgotten) 부분을 상상으로 비추지만, 그 세부는 증거(evidence → proof)가 아니라는 내용입니다.")

R.finish(["confidence","unfamiliar","nervous","awkward","client","display","specialist","sincerely","acceptance","immigrant","assimilation","poverty","exclusion","barrier","advertising","audience","playlist","devoted","archive","relevant","quickly","sweat","preparation","breathing","strategy","textile","fiber","machinery","appreciate","resource","suburb","transportation","leisure","technology","label","recognize","heredity","biologist","independently","inventor","photograph","reproduce","consumer","landscape","remote","supervise","distributed","flexible","evidence","favorable","nutrient","conserve","uneven","editing","record","physical","digital","critic","awareness","familiarity","fiction","historian","novelist","neglected"], mean={"assimilation":"동화","devoted":"열성적인","consumer":"소비자","editing":"편집"})
