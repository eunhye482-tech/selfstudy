# -*- coding: utf-8 -*-
# 초급 24회 — 원본 2024-3-03
import sys; sys.path.insert(0, '/home/user/work/rounds')
from lib import Round, add
R = Round(24, sid='2024-3-03'); p = R.ps; s = R.sent

add(R, 20, passage=p(20, [0, 1, 2, 3, 4, 6, 7, 8, 9, 11]),
 choices=["성인 학습자에게는 교사의 안내 없이 혼자 공부하게 해야 한다.", "성인 수업은 자료를 순서대로 설명하는 데 집중해야 한다.", "성인 학습자의 과제 부담을 줄이려면 마감 기한을 없애야 한다.", "성인 학습자는 먼저 일을 그만두고 공부에 전념해야 한다.", "성인 학습자가 스스로 선택하고 책임지며 배울 수 있도록 수업을 도와야 한다."], answer=5,
 exp="'the course should recognize that ability'와 마지막 문장의 '행동하고 스스로 판단하게' 하라는 것이 주장입니다. ①은 '안내가 없는 것은 아니다'와 반대, ②는 'more than presenting material'과 반대입니다.")

add(R, 21, passage=p(21, [0, 1, 2, 3, 4, 5, "In other words, {_|the label becomes part of the flavor}.", 8, 9, 10, 11]),
 choices=["a well designed glass can make wine taste better", "believing a price is high can add pleasure", "people can guess a price only when they taste a drink", "a label tells people exactly what is inside the bottle", "expensive wine is made from better fruit"], answer=2,
 exp="가격이 비싸다고 믿으면 같은 와인을 더 즐겁게 느끼고 뇌의 반응도 달라집니다. ④는 label의 글자 뜻에 끌린 함정, ⑤는 본문에 근거가 없는 상식입니다.")

add(R, 22, passage=p(22, [0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 11]),
 choices=["외국어를 배우면 누구나 감정 표현이 더 풍부해진다.", "두 번째 언어는 모국어보다 감정을 덜 일으킨다.", "어느 사회에서나 사람들은 어릴 때부터 써 온 언어를 가장 따뜻하게 느끼며 자란다.", "감정이 담긴 결정은 외국어로 해야 정확하다.", "언어에 대한 감정은 그 언어를 누구와 어떤 상황에서 써 왔는지에 영향을 받는다."], answer=5,
 exp="같은 언어라도 쓰인 상황과 함께 떠오르는 연상에 따라 감정이 달라진다는 글입니다. ②·③은 'do not go in the same direction for everyone'과 모순됩니다.")

add(R, 23, passage=p(23, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 11]),
 choices=["the reasons a rival often receives a larger share", "how groups help people survive in dangerous places", "why belonging to a group can affect how people judge facts", "ways to correct false information online", "how trust grows between people who disagree"], answer=3,
 exp="집단에 속하려는 마음이 새로운 사실을 받아들이거나 거부하는 방식에 영향을 준다는 글입니다. ②는 생존 이야기라는 배경만 다룬 것입니다.")

add(R, 24, passage=p(24, [0, 1, 2, 3, 4, 5, 6, 7, 8, 11, 12]),
 choices=["How to Plant Trees That Give Shade", "The Buildings That Lasted the Longest", "Why We Forget the Distant Past", "Our Duty to People We Will Never Meet", "Saving Money for Your Own Old Age"], answer=4,
 exp="멀리 떨어진 미래의 사람들도 배려해야 한다는 글입니다. ①은 예시(나무)만, ②는 다리·학교라는 소재만 반영했습니다.")

add(R, 29, passage=p(29, [0, ('r',1,'is understood differently','is {1|understood} differently'), 2, ('r',3,'the place they came from','the place they {2|came} from'), ('r',4,'can describe and examine','can {3|describe} and examine'), ('r',6,'who they are','who {4|are they}'), ('r',7,'does not require letting','does not require {5|letting}'), 9, 11, 12]),
 answer=4,
 exp="④ 간접의문문은 '의문사+주어+동사' 순서이므로 who they are가 되어야 합니다. ① is 뒤 과거분사(수동) ② came from의 과거형 ③ 조동사 뒤 동사원형 ⑤ require의 목적어 동명사입니다.")

add(R, 30, passage=p(30, [0, ('r',1,'color of one wall','{1|color} of one wall'), 3, ('r',4,'usually stays the same','usually {2|stays} the same'), ('r',5,'reliable enough','{3|reliable} enough'), ('r',6,'close to them','{4|far} from them'), 7, ('r',9,'likely to remain useful','likely to remain {5|useful}'), 11]),
 answer=4,
 exp="동물은 먼 것보다 '가까운(close)' 지표에 더 주의를 기울이며, 뒤의 'A nearby object ... clearer reference'가 이를 뒷받침합니다. far는 반대입니다.")

add(R, 31, passage=p(31, [0, 1, 2, 3, 4, 5, 6, 7, 8, ('r',11,'loss of some early originality','loss of some early <<>>')]),
 choices=["strength", "vocabulary", "attention", "patience", "originality"], answer=5,
 exp="아이가 정확해지는 대신 별이 '줄기 없는 꽃'이라는 식의 새롭고 뜻밖의 비유를 덜 만들게 됩니다. 잃는 것은 '독창성'입니다. ②·③은 오히려 느는 것입니다.")

add(R, 32, passage=p(32, [0, 1, 2, 3, 4, 5, ('r',6,'something an ordinary person ought to do','<<>>'), 7, 8, 9, 10, 11]),
 choices=["a brave choice that only a few could make", "a way to earn praise from other people", "a duty rather than a free and special gift", "a mistake that anyone would try to avoid", "a decision that should be made by others"], answer=3,
 exp="'no choice', 'ought to do', 'reject special praise'는 그 행동을 특별한 선물이 아니라 '의무'로 여긴다는 뜻입니다. ①·②는 관찰자의 시선을 당사자에게 돌린 것입니다.")

add(R, 33, passage=p(33, [0, 1, 2, 3, 4, 5, ('r',6,'we give those things power over us','<<>>'), 7, 8, 9, 10, 12]),
 choices=["we hand control of our peace of mind to others", "we become able to change the behavior of others", "we no longer feel upset about the rain", "we learn how to plan a picnic more carefully", "we gain a freedom that others cannot take away"], answer=1,
 exp="'give those things power over us'를 '마음의 평화를 남의 손에 맡긴다'로 바꾼 ①이 정답입니다. ⑤는 방향이 반대, ②는 '남의 행동을 바꾸기 어렵다'와 모순됩니다.")

add(R, 34, passage=p(34, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, ('r',11,'helped shape a at a later point decision about the actual signal','<<>>')]),
 choices=["was changed to fit the color that people saw", "shaped a later choice about its color", "stopped being used when its meaning narrowed", "made drivers ignore the light they saw", "showed that colors are the same in all languages"], answer=2,
 exp="ao라는 이름의 뜻이 좁아지자 정부가 이름이 아니라 신호등의 색을 그 이름에 맞추었습니다. 낱말이 사물의 처리에 영향을 준다는 내용을 바꿔 쓴 ②가 정답입니다. ①은 인과가 뒤바뀌었습니다.")

add(R, 35, passage=p(35, [0, 1, 2, ('u',3), ('u',4), ('u',5), ('u',"Many students study English by trying to remember long lists of words before a test."), ('u',6), 8, 10]),
 answer=4,
 exp="영어를 다양한 방식으로 쓰는 사람들과의 만남을 함께 뜻을 만드는 기회로 삼자는 글입니다. ④는 시험을 위한 단어 암기 이야기로 논점이 다릅니다.")

add(R, 36, given=s(36,0)+' '+s(36,1)+' '+s(36,2),
 parts=[["A", "A composer writing a long piece has more time to change what first comes to mind. "+s(36,4)],
        ["B", s(36,8)+' '+s(36,11)],
        ["C", s(36,5)+' '+s(36,6)+' '+s(36,7)]],
 answer=1,
 exp="(A) 즉흥 연주와 대비되는 작곡가의 수정 → (C) 창의성은 흐름과 다듬기의 결합이며 모차르트 예시 → (B) 'return to an idea long after'가 그 예시를 받아 정리합니다.")

add(R, 37, given=s(37,0)+' '+s(37,1),
 parts=[["A", "Its critics ask what happens if building such a neighborhood damages wetlands or changes a stream. "+s(37,5)],
        ["B", "Critics ask whether this can leave the needs of residents in the background. "+s(37,3)],
        ["C", s(37,6)+' '+s(37,7)]],
 answer=2,
 exp="(B) 앞 접근에 대한 비판과 'Another approach' → (A) 'Its'가 두 번째 접근을 받고 두 접근 모두의 문제 제기 → (C) 결론. (B)−(A)−(C)입니다.")

add(R, 38, given=s(38,3),
 passage=p(38, [0, 1, 2, 'M', 4, 'M', 5, 'M', 6, 'M', 7, 'M', 8, 11]),
 answer=1,
 exp="① 앞은 집단별 요금의 문제를, 주어진 문장은 'quite different method'를 소개합니다. 뒤의 'A company could use records'가 그 방법의 구체적 설명입니다.")

add(R, 39, given=s(39,6),
 passage=p(39, [0, 1, 2, 3, 4, 5, 'M', 7, 'M', 8, 'M', 9, 'M', 10, 'M']),
 answer=1,
 exp="① 앞은 원근법이 위치를 추측하게 한다는 내용이고 주어진 문장 'We do something similar when we look at a room'이 일상 시각과 연결합니다. 뒤의 'We see it from one place'가 이어집니다.")

add(R, 40, passage=p(40, [0, 1, 2, 3, 4, 5, 6, 8, 10, 11]),
 summary="Brain plasticity is less like shaping an object once than like a city that keeps <<(A)>>, while still <<(B)>> the same identity.",
 ab=[["changing","losing"],["growing","forgetting"],["changing","keeping"],["resting","keeping"],["growing","losing"]], answer=3,
 exp="계속 바뀔 수 있으면서(changing) 연속성을 유지한다(keeping)는 내용입니다. ①의 losing은 '지속성과 변화가 공존한다'와 반대입니다.")

R.finish(["adult","instructor","qualification","guidance","assignment","responsibility","rating","perception","measurement","pleasure","associated","disturbing","emotion","lonely","hardship","association","loyal","disagreement","survival","advantage","reward","rival","consideration","distance","shade","pollution","preserve","custom","greeting","respect","confusing","hidden","clue","feature","dependable","navigator","handwriting","guideline","invent","precise","originality","organ","donor","sacrifice","praise","exceptional","duty","picnic","freedom","behave","traffic","shade","label","shift","contact","unfamiliar","possibility","composer","revise","creativity","analysis","neighborhood","habitat","wetland","compact","insurer","claim","privacy","monitor","perspective","estimate","shortened","plasticity","flexible","diary","continuity"])
