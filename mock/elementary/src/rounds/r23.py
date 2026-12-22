# -*- coding: utf-8 -*-
# 초급 23회 — 원본 2023-3-11-csat
import sys; sys.path.insert(0, '/home/user/work/rounds')
from lib import Round, add
R = Round(23, sid='2023-3-11-csat'); p = R.ps; s = R.sent

add(R, 20, passage=p(20, [0, 1, 2, 3, 4, 5, 6, 8, 9, 10, "We should, therefore, use probability when we have to act before we know what will happen."]),
 choices=["갈림길에서는 처음에 더 안전해 보이는 길을 택해야 한다.", "결과를 미리 알 수 없을 때는 결정을 최대한 미루는 것이 좋다.", "계획은 한번 세우면 상황이 바뀌어도 그대로 지켜야 한다.", "불확실할 때는 가능한 결과와 그 가능성을 비교해 선택해야 한다.", "위험이 있는 일은 확실한 성공이 보장될 때만 시도해야 한다."], answer=4,
 exp="'확률을 이용해 결과를 알기 전에 행동해야 할 때 결정하라'는 마지막 문장이 주장입니다. ①은 확률 비교가 처음 느낌을 뒤집을 수 있다는 내용과 반대, ⑤는 확실성을 요구해 글과 맞지 않습니다.")

add(R, 21, passage=p(21, [0, 1, 2, 3, 4, 5, 6, 7, "A diary, then, lets a person become {_|the reader of their own life}.", 10]),
 choices=["a person who publishes a book about their own life", "a person who looks back at experiences and understands them in a new way", "a person who reads the diary of many other people", "a person who stops worrying about the past by writing it down", "a person who asks friends to judge their choices"], answer=2,
 exp="일기를 다시 읽으며 당시에는 안 보이던 패턴을 알아차리고 경험의 의미를 묻는 것이 핵심입니다. ①은 life라는 낱말만 따라간 함정, ③은 reader의 글자 뜻을 가져온 것입니다.")

add(R, 22, passage=p(22, [0, 1, 2, 3, 4, 5, 6, 7, 10]),
 choices=["짧은 거리의 도심 배달에는 화물 자전거가 대형 차량보다 효과적일 수 있다.", "도시는 교통 체증을 줄이기 위해 모든 자동차를 금지해야 한다.", "전기 자전거는 구매 비용이 높아서 배달에 쓰기 어렵다.", "화물 자전거는 네덜란드 같은 일부 나라에서만 쓸 수 있다.", "배달 차량의 크기가 클수록 도시에서 더 유용하다."], answer=1,
 exp="무거운 짐이 적은 도심 마지막 구간에서는 화물 자전거가 쓸모 있고 비용도 적다는 것이 요지입니다. ②는 '제한'을 '모두 금지'로 과장, ④는 사례를 제한으로 바꾼 것입니다.")

add(R, 23, passage=p(23, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]),
 choices=["why companies should hide the results of safety tests", "the reasons for one strict rule for all products", "how car makers test the safety of their new models", "ways restaurants can lower the calories in their food", "sharing information as a way to let buyers choose for themselves"], answer=5,
 exp="정보 공개를 요구하면 소비자가 각자 필요에 맞게 고를 수 있다는 글입니다. ②는 글이 덜 유연하다고 한 방식, ③·④는 사례만 담았습니다.")

add(R, 24, passage=p(24, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]),
 choices=["One Sight, Many Jobs", "The Damaged Brain Can Never Recover", "Why Color Is the Most Important Sense", "How to Improve What You See", "Why We Recognize a Face Faster Than a Cup"], answer=1,
 exp="시각은 하나처럼 보이지만 색·위치·모양을 다루는 여러 부분이 나누어 일한다는 글입니다. ⑤는 사례(얼굴·컵)만 비교한 지엽적인 내용입니다.")

add(R, 29, passage=p(29, [('r',0,'how a person presents','how a person {1|presents}'), 1, ('r',2,'that its wearer is serious','that its wearer {2|is} serious'), 3, ('r',5,'a style that places them','a style {3|that} places them'), ('r',6,'A person does not need to spend','A person does not need {4|to spend}'), ('r',8,'can still change','can still {5|changing}'), 9, 10]),
 answer=5,
 exp="⑤ 조동사 can 뒤에는 동사원형 change가 와야 합니다. ① how 절의 단수 주어 a person에 맞춘 presents ② wearer에 맞춘 is ③ 선행사 a style을 받는 주격 관계대명사 that ④ need의 목적어 to부정사입니다.")

add(R, 30, passage=p(30, [0, 1, 2, 3, ('r',4,'matter in a similar way','matter in a {1|similar} way'), ('r',5,'do not change as quickly','do not change as {2|quickly}'), ('r',6,'fit those needs','{3|ignore} those needs'), 7, ('r',8,'helping with a task','{4|helping} with a task'), 9, ('r',11,'how it joins everyday life','how it {5|joins} everyday life')]),
 answer=3,
 exp="기계가 아무리 빨리 바뀌어도 사람의 필요와 습관은 천천히 바뀌므로, 좋은 장치는 그 필요에 '맞추도록(fit)' 설계되어야 합니다. ignore는 반대입니다.")

add(R, 31, passage=p(31, [0, 1, 2, 3, 4, 5, 6, ('r',7,'dismissed','<<>>'), 8, 9, 10, 11]),
 choices=["praised", "noticed", "copied", "dismissed", "selected"], answer=4,
 exp="인기가 많아도 전문가들 사이에서는 '가볍게 여겨질(dismissed)' 수 있다는 내용입니다. 'does not always give them high standing'과 'toy department'가 단서입니다. ①은 반대입니다.")

add(R, 32, passage=p(32, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, ('r',10,'people learn from their surroundings','<<>>')]),
 choices=["they copy only what they read in books", "they have few chances to meet one another", "people pick things up from those around them", "people live far from where new ideas begin", "each person creates a style without help"], answer=3,
 exp="도시에서 많은 사람과 마주치며 말·음악·패션을 주변에서 익힌다는 글이므로 'learn from their surroundings'를 '주변 사람에게서 익힌다'로 바꾼 ③이 정답입니다. ①·⑤는 주변의 영향을 부정하고 ②·④는 방향이 반대입니다.")

add(R, 33, passage=p(33, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, ('r',11,'help meet a need shared by the hive','<<>>')]),
 choices=["are decided by one bee that leads all the others", "add up to what the whole colony needs", "show that bees never notice the delay", "make each bee bring water as often as it can", "keep the hive from using the water it collects"], answer=2,
 exp="각 벌은 자기 귀환에서 겪는 지연에만 반응하지만 그 반응들이 모여 무리 전체의 필요를 채웁니다. ①은 '한 마리가 이끈다'는 내용이 없고, ③·⑤는 본문과 반대입니다.")

add(R, 34, passage=p(34, [0, 1, 2, 3, 4, 5, 6, 7, ('r',8,'hide questions of responsibility before anyone has a chance to consider them','<<>>'), 9, 10, 11]),
 choices=["make people feel more responsible for the past", "help each generation solve problems alone", "keep us from even seeing our duty to others", "show that climate change began only a few years ago", "give a clear date for every decision we make"], answer=3,
 exp="과거·현재·미래를 별개의 상자로 보면 '책임의 문제'가 생각해 보기도 전에 가려집니다. 'hide questions of responsibility'를 '남에게 무엇을 빚졌는지조차 못 보게 한다'로 바꾼 ③이 정답입니다. ①은 방향이 반대입니다.")

add(R, 35, passage=p(35, [0, 1, 2, ('u',3), ('u',4), ('u',5), ('u',"Teachers often prepare their lessons the day before so that they do not forget anything."), ('u',6), 8, 9, 11]),
 answer=4,
 exp="수업에서 목소리의 크기와 어조를 상황에 맞게 조절하라는 글입니다. ④는 전날 수업을 준비한다는 내용으로 '목소리'라는 논점과 무관합니다.")

add(R, 36, given=s(36,0)+' '+s(36,1)+' '+s(36,2),
 parts=[["A", s(36,6)+' '+s(36,7)],
        ["B", s(36,3)+' '+s(36,4)],
        ["C", "An animal can benefit by building such structures when they are likely to be useful and by saving energy when they are not. "+s(36,9)]],
 answer=3,
 exp="(B) 'these structures'가 앞의 helmet·spines를 받아 비용을 설명 → (C) 그래서 유용할 때만 만드는 이점 → (A) 이것을 적응적 유연성의 예로 정리합니다. (B)−(C)−(A)입니다.")

add(R, 37, given=s(37,0)+' '+s(37,1),
 parts=[["A", "This approach links the price of a service to what it delivers. "+s(37,8)],
        ["B", s(37,5)+' '+s(37,6)],
        ["C", s(37,2)+' '+s(37,3).replace('Under the arrangement described in the passage','Under this arrangement')+' '+s(37,4)]],
 answer=5,
 exp="(C) 'This is called contingency pricing'으로 앞 제안의 이름과 구조 → (B) 결과에 따라 변호사가 받거나 못 받음 → (A) 'This approach'가 앞을 받아 정리합니다. (C)−(B)−(A)입니다.")

add(R, 38, given=s(38,5),
 passage=p(38, [0, 1, 'M', 2, 'M', 3, 'M', 4, 'M', 6, 'M', 7, 9, 10, 11]),
 answer=4,
 exp="④ 앞의 'choices made by designers'와 'tradition' 다음에 'It also points out that a park can take on new meanings'가 와서 뒤의 방문객 이용 사례를 이끕니다.")

add(R, 39, given=s(39,5),
 passage=p(39, [0, 1, 2, 3, 4, 'M', 6, 'M', 7, 'M', 8, 'M', 9, 'M', 10]),
 answer=1,
 exp="① 앞은 '다른 문제는 숫자로 표현하기 어렵다'는 내용이고, 주어진 문장은 'Still' 그런 문제도 나눌 수 있다는 반론입니다. 뒤의 긴급 휴가 예가 이를 구체화합니다.")

add(R, 40, passage=p(40, [0, 1, 2, 3, 4, 5, 6, 7, 8, 11]),
 summary="Craftsmanship, a <<(A)>> to do good work, depends partly on whether the conditions around a person <<(B)>> it.",
 ab=[["duty","reward"],["wish","support"],["fear","prevent"],["wish","ignore"],["duty","support"]], answer=2,
 exp="일을 잘하려는 욕구(desire → wish)는 일하는 조건이 받쳐 줄 때 드러나기 쉽다는 내용입니다. ①·⑤의 duty는 자발적 욕구라는 점을 놓쳤습니다.")

R.finish(["probability","advance","risk","failure","promise","diary","entry","disagreement","pattern","explore","cargo","parcel","groceries","motor","delivery","requirement","flexibility","trade-off","calories","visual","damage","ordinary","fashion","costume","occasion","trend","value","technology","computing","lasting","journalist","popularity","profession","dismiss","specialty","slang","encounter","expression","media","surroundings","colony","receiver","recruit","hive","generation","responsibility","climate","tone","authority","firmness","predator","defense","adaptive","organism","reproduction","contingency","client","substantial","unfavorable","designer","opposing","boundary","planner","agreement","emergency","employer","craftsmanship","craft","quality","desire"])
