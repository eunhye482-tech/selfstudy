# -*- coding: utf-8 -*-
# 초급 30회 — 원본 2024-3-11-csat
import sys; sys.path.insert(0, '/home/user/work/rounds')
from lib import Round, add
R = Round(30, sid='2024-3-11-csat'); p = R.ps; s = R.sent

add(R, 20, passage=p(20, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]),
 choices=["가치는 멋진 문구를 벽에 붙이면 저절로 문화가 된다.", "가치를 실제 행동으로 보여 주는 공통 안내가 필요하다.", "팀마다 다른 규칙을 만들어야 협력이 잘된다.", "중요한 결정은 관리자만 알고 있어야 한다.", "직원이 물어볼 때까지 결정을 알릴 필요가 없다."], answer=2,
 exp="말뿐인 가치가 아니라 실천 방법을 보여 주는 안내서가 조직 문화가 되게 한다는 주장입니다. ①은 'poster'만으로는 안 된다는 내용과, ⑤는 handoff 예와 반대입니다.")

add(R, 21, passage=p(21, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, "Wide attention, in short, lets the mind {_|be like a pan that nothing sticks to}."]),
 choices=["forget every stressful event as soon as it happens", "cook better meals when we are under stress", "stay away from all the things that are uncomfortable", "notice a painful detail without holding on to it", "keep looking at one problem until it is solved"], answer=4,
 exp="계란이 팬에 닿지만 달라붙지 않듯, 불편한 것을 알아차리되 붙잡지 않는다는 뜻입니다. ②는 pan을 곧이곧대로 읽은 것, ③은 'contact'와 반대입니다.")

add(R, 22, passage=p(22, [0, 1, 2, 3, 4, 5, 7, 8, 11, 12]),
 choices=["고객의 칭찬에 개별적으로 답하면 관계를 키울 수 있다.", "칭찬 글에는 답하지 않는 것이 가장 예의 바르다.", "모든 글에 똑같은 긴 답장을 보내야 한다.", "불평 글에만 빨리 답하면 충분하다.", "고객이 다시 글을 쓰지 않으면 답한 것은 낭비이다."], answer=1,
 exp="한 사람 한 사람에게 답하는 것이 관계의 첫걸음이라는 글입니다. ③은 'longer conversation'이 필요한 것만 가린다는 말과, ⑤는 'can have value even if ...'와 반대입니다.")

add(R, 23, passage=p(23, [0, 1, 2, 3, 4, 5, 6, 8, 9, 11]),
 choices=["ways to make more money by selling wood quickly", "how the animals that live in tropical forests are lost in floods", "the history of laws that protect forest land", "why many farmers would rather sell all their land to big cities", "why owners and communities value trees differently"], answer=5,
 exp="소유주가 받지 못하는 이익 때문에 소유주와 공동체의 가치 판단이 다르다는 글입니다. ①은 일부 사실, ②~④는 언급되지 않았습니다.")

add(R, 24, passage=p(24, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]),
 choices=["Why Towers Should Welcome More Visitors", "The Best Season to Visit a Crowded City", "Too Much Tourism: More Than a Head Count", "How Visitors Fill a City Like a Container", "Local Money Grows with Every New Visitor"], answer=3,
 exp="관광 과잉은 사람 수만으로 잴 수 없다는 글입니다. ④는 글이 의문을 던지는 생각이고, ⑤는 'little of the money'와 반대입니다.")

add(R, 29, passage=p(29, [0, ('r',1,'in which babies see','in which babies {1|see}'), ('r',2,'after watching someone','after {2|watching} someone'), 3, ('r',4,'but does not see','but {3|does} not see'), ('r',5,'what is felt','what is {4|feeling}'), ('r',6,'their attempts fail','their attempts {5|fail}'), 7, 8, 9, 10, 11]),
 answer=4,
 exp="④ '몸에서 느껴지는 것'이므로 수동태 'what is felt'여야 합니다. ① 관계절 in which의 동사 ② 전치사 뒤 동명사 ③ 조동사 does+원형 ⑤ 때를 나타내는 절의 복수 동사입니다.")

add(R, 30, passage=p(30, [0, ('r',1,'is not unlimited','is not {1|unlimited}'), ('r',2,'what people in the area can afford','what people in the area can {2|ignore}'), 3, ('r',4,'without being as necessary as food','without being as {3|necessary} as food'), 5, ('r',7,'A flexible price','A {4|flexible} price'), 8, 9, 10, ('r',11,'what both people know','what both people {5|know}'), 12]),
 answer=2,
 exp="두 사람이 지역 사람들이 '감당할 수 있는 것(afford)'을 알고 있어 협상 폭이 정해집니다. ignore는 흐름에 맞지 않습니다.")

add(R, 31, passage=p(31, [0, 1, 2, 3, 4, ('r',5,'only part of the task','only <<>> of the task'), 6, 7, 8, 9, 10, 11]),
 choices=["the start", "the whole", "the end", "the reason", "part"], answer=5,
 exp="글자를 아는 것은 중요하지만 과제의 '일부(part)'일 뿐이고, 그림과 글을 함께 읽어야 합니다. ②는 정반대입니다.")

add(R, 32, passage=p(32, [0, 1, 2, 3, 4, 5, 6, ('r',7,'follow the film and accept the world it presents','<<>>'), 8, 9, 10, 11]),
 choices=["enter the story and take its world as given", "forget that the film is set in the future", "hear sounds that no one has ever known", "see how quite different the place is from ours", "leave the cinema before the story ends"], answer=1,
 exp="친숙한 음악은 영화를 따라가며 그 세계를 받아들이기 쉽게 합니다. ④는 친숙함 때문에 줄어드는 것(비용)입니다.")

add(R, 33, passage=p(33, [0, 1, 2, 3, 4, 5, 6, ('r',7,'in situations, not faces cut off from their surroundings','<<>>'), 8, 9, 10]),
 choices=["only by the shape of the eyes and mouth", "as pictures that need no setting at all", "within a setting that gives their faces meaning", "without ever knowing what they feel", "after we have studied many photographs"], answer=3,
 exp="우리는 주변과 분리된 얼굴이 아니라 '상황 속에서' 사람을 만난다는 ③이 정답입니다. ①·②는 반대입니다.")

add(R, 34, passage=p(34, [0, 1, 2, 3, 4, 5, ('r',6,'the effect each person imagines','<<>>'), 7, 8, 9, 10]),
 choices=["the price of the new buses", "the true figures of travel on each road", "which engineer drew the first plan", "what each one thinks the change will do to them", "how long the meeting will take to end"], answer=4,
 exp="각자가 '자기에게 미칠 영향이라고 상상하는 것'을 두고 다툰다는 ④가 정답입니다. ②는 'rather than'의 반대쪽입니다.")

add(R, 35, passage=p(35, [0, 1, 2, ('u',3), ('u',4), ('u',"Many speakers enjoy telling jokes before they begin a long talk."), ('u',5), ('u',6), 7, 8, 9, 10]),
 answer=3,
 exp="빠르게 말하면 생각할 틈이 없어 'um, like'가 나온다는 글입니다. ③은 발표 전 농담이라는 무관한 내용입니다.")

add(R, 36, given=s(36,0)+' '+s(36,1),
 parts=[["A", s(36,5)+' '+s(36,6)+' '+s(36,7)],
        ["B", s(36,2)+' '+s(36,3)+' '+s(36,4)],
        ["C", s(36,8)+' '+s(36,9)+' '+s(36,10)+' '+s(36,11)]],
 answer=2,
 exp="(B) 부분 합의와 합의가 어려운 경우 → (A) 'The sides can still use the meeting'처럼 합의 없이도 쓰이는 목적 → (C) 의도를 따져야 한다는 정리. (B)−(A)−(C)입니다.")

add(R, 37, given=s(37,0)+' '+s(37,1),
 parts=[["A", s(37,7)+' '+s(37,8)+' '+s(37,9)+' '+s(37,10)],
        ["B", s(37,5)+' '+s(37,6)],
        ["C", s(37,2)+' '+s(37,3)+' '+s(37,4)]],
 answer=5,
 exp="(C) 남이 보고 따라 하거나 벌로 알리는 방식 → (B) 'such a message'를 받지 않아도 스스로 따르는 사람들 → (A) 시간이 지나 기대가 됨. (C)−(B)−(A)입니다.")

add(R, 38, given=s(38,6),
 passage=p(38, [0, 1, 2, 3, 4, 5, 'M', 7, 'M', 8, 'M', 9, 'M', 10, 'M', 11]),
 answer=1,
 exp="① 앞의 '문제에는 많은 과제가 있다'에 이어, 암 예시를 'Researchers once spoke'가 시작하고 뒤의 'It is now clearer'가 이를 받습니다.")

add(R, 39, given=s(39,6),
 passage=p(39, [0, 1, 2, 3, 4, 'M', 5, 'M', 7, 'M', 8, 'M', 9, 'M']),
 answer=2,
 exp="② 앞의 '좋은 유전 변화는 퍼진다' 다음에 책은 스스로 늘어나지 않는다는 대조가 와야 하고, 뒤의 'People would have to notice'가 이를 설명합니다.")

add(R, 40, passage=p(40, [0, 1, 2, 3, 4, 5, 7, 9, 10]),
 summary="By focusing on one field at a time and keeping its <<(A)>> ideas in a simple form, a scientist can gain knowledge of several fields over a <<(B)>> period.",
 ab=[["small","short"],["small","long"],["main","short"],["new","short"],["main","long"]], answer=5,
 exp="한 분야에 집중하고 '핵심(main)' 내용을 간단히 남기면 '긴(long)' 기간에 여러 분야를 알 수 있습니다.")

R.finish(["cooperation","employee","practice","colleague","organization","playbook","coach","handoff","expectation","stressful","attention","register","detail","troubling","widen","compliment","public","notice","experience","exchange","purchase","brief","benefit","carbon","flooding","wildlife","estimate","illustrate","tropical","attraction","container","neighborhood","district","excessive","judgment","distress","pleasure","evidence","infant","readiness","bazaar","budget","necessary","flexible","agreement","character","layout","supply","composer","score","unfamiliar","recognizable","distinct","expression","omit","proposal","opposition","participant","transportation","junction","persuasive","negotiation","intention","penalty","pattern","dependable","replication","contribution","mutation","offspring","publisher","retain","formula","diagram","breadth","vivid"])
