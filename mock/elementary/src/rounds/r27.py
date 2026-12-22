# -*- coding: utf-8 -*-
# 초급 27회 — 원본 2024-3-07
import sys; sys.path.insert(0, '/home/user/work/rounds')
from lib import Round, add
R = Round(27, sid='2024-3-07'); p = R.ps; s = R.sent

add(R, 20, passage=p(20, [0, 1, 2, 3, 4, 5, 6, 7, 9, 10]),
 choices=["첫 소설은 작가의 실력을 가리는 마지막 시험이다.", "작가는 한 권을 널리 알리는 데 모든 시간을 써야 한다.", "소설가는 계속 새 작품을 써야 독자와 수입을 쌓아 갈 수 있다.", "서점은 새 작가의 책을 가장 앞에 놓아야 한다.", "독자를 늘리려면 같은 책을 여러 번 고쳐 내야 한다."], answer=3,
 exp="첫 책은 경력의 시작이며 계속 쓰는 것이 독자와 수입을 쌓는 현실적인 방법이라는 주장입니다. ①은 'rather than its final test'와 반대, ②는 다른 책이 필요하다는 내용과 반대입니다.")

add(R, 21, passage=p(21, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, "Good talk, then, asks us to {_|listen for what keeps coming back}."]),
 choices=["wait until the other person stops talking before we answer", "repeat every word the other person has just said", "return to our own topic whenever it is ignored", "remember old talks we had with the same friend", "notice the signs of what the other person wants to discuss"], answer=5,
 exp="상대가 되풀이해 꺼내는 화제와 목소리 변화를 알아차리라는 뜻입니다. ③은 'keeps coming back'을 내 화제로 잘못 적용한 것입니다.")

add(R, 22, passage=p(22, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]),
 choices=["성공한 정책은 어느 회사에서나 같은 결과를 낸다.", "남의 정책은 우리 상황에 맞는지 따져야 한다.", "관리자는 연구보다 자신의 직감을 먼저 믿어야 한다.", "경험은 정책을 판단할 때 아무 도움이 되지 않는다.", "좋은 보상 제도만 있으면 팀의 성과는 저절로 오른다."], answer=2,
 exp="왜 성공했는지 알고 상황 차이를 확인해야 한다는 글입니다. ①은 'must work for every team'을 비판한 내용과 반대, ④는 경험이 여전히 쓸모 있다는 말과 반대입니다.")

add(R, 23, passage=p(23, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]),
 choices=["why planners should ignore records of past disasters", "how citizens decide who must pay for new services", "ways to predict exactly when a disaster will happen", "why steady trends and sudden losses call for different plans", "the growth of services for older people"], answer=4,
 exp="예측 가능한 추세는 미리 계획할 수 있고, 불확실한 재난은 여러 가능성에 대비해야 한다는 대조가 주제입니다. ②·⑤는 예시의 일부입니다.")

add(R, 24, passage=p(24, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]),
 choices=["More Than Problems: Studying Communities Fairly", "Stop Studying the Harm That People Suffer", "How Schools Can Ask for More Money", "Why Young People Do Not Like Research", "Reports That Show Only What Communities Lack"], answer=1,
 exp="문제를 무시하지 않으면서도 공동체의 강점과 계획을 함께 보여야 한다는 글입니다. ②는 문제를 무시하지 말라는 말과 반대, ⑤는 비판 대상입니다.")

add(R, 29, passage=p(29, [('r',0,'which student understands','which student {1|understands}'), 1, ('r',2,'have already practiced','have already {2|practiced}'), ('r',3,'that works for them','that {3|works} for them'), ('r',4,'to see on the first day','{4|seeing} on the first day'), 5, ('r',6,'whose strengths','{5|whose} strengths'), 7, 8, 9, 10, 11, 12]),
 answer=4,
 exp="④ 'hard to see'는 형용사 뒤 to부정사이므로 'to see'여야 합니다. ① 의문사절의 단수 동사 ② 현재완료 ③ 관계절의 단수 동사 ⑤ 소유격 관계대명사입니다.")

add(R, 30, passage=p(30, [0, 1, 2, 3, ('r',4,'choose smaller rewards now','choose {1|smaller} rewards now'), ('r',5,'easier to give up','{2|harder} to give up'), ('r',6,'the later benefit can feel','the later benefit can {3|feel}'), ('r',7,'easier to wait','{4|easier} to wait'), 8, 9, ('r',10,'can matter more','can matter {5|more}'), 11]),
 answer=2,
 exp="미래의 자신과 연결감을 느끼면 지금의 작은 이익을 포기하기가 더 '쉬워집니다(easier)'. harder는 앞뒤 흐름과 반대입니다.")

add(R, 31, passage=p(31, [0, 1, 2, 3, 4, 5, 6, ('r',7,'arrange cues','arrange <<>>'), 8, 9, 10, 11]),
 choices=["errors", "rules", "cues", "costs", "praise"], answer=3,
 exp="음악·영화 목록을 미리 준비해 원하는 에너지를 얻는 '신호(cues)'를 마련한다는 흐름입니다. ②·④는 근거가 없습니다.")

add(R, 32, passage=p(32, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, ('r',12,'shape what people expect from the rest of it','<<>>')]),
 choices=["make a viewer forget that the picture is rough", "matter only to people who make films", "turn a simple story into a long one", "hide the problems of a poor picture", "affect the hopes people hold for what follows"], answer=5,
 exp="소리의 질이 '나머지에 대한 기대를 형성한다'를 'affect the hopes ... for what follows'로 바꾼 ⑤가 정답입니다. ④는 소리가 화면 문제를 숨긴다는 글에 없는 말입니다.")

add(R, 33, passage=p(33, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, ('r',10,'shift demand toward service rather than simply making demand disappear','<<>>')]),
 choices=["force customers to buy a new item more often", "bring an end to all the money that companies can earn", "move what customers pay for from new goods to care of old ones", "lower the number of years that products are used", "make customers lose interest in any help with repair"], answer=3,
 exp="'shift demand toward service'를 '새 물건이 아니라 오래된 것을 돌보는 데 돈을 내게 한다'로 바꾼 ③이 정답입니다. ①·②는 방향이 반대입니다.")

add(R, 34, passage=p(34, [0, 1, 2, 3, 4, 5, ('r',6,'another changes the pace at which the seedling uses its opportunities to grow','another <<>>'), 7, 8, 9]),
 choices=["gives the young tree all the sunlight it wants", "sets how fast the young tree grows", "takes sugar away from the older tree", "lets the young tree grow up all at once", "protects the roots from other plants"], answer=2,
 exp="한 도움은 자원(당)을 주고 다른 도움(그늘)은 성장 속도를 정합니다. ①·④는 반대, ⑤는 언급되지 않았습니다.")

add(R, 35, passage=p(35, [0, 1, 2, ('u',3), ('u',4), ('u',5), ('u',6), ('u',"Many apps also sell music players that work well outside."), 7, 8, 9, 10]),
 answer=5,
 exp="추천 목록이 '개인의 자기 표현'에 미치는 영향을 다루는 글입니다. ⑤는 앱이 음악 기기를 판다는 이야기로, 앱이라는 소재만 같습니다.")

add(R, 36, given=s(36,0)+' '+s(36,1),
 parts=[["A", s(36,6)+' '+s(36,7)+' '+s(36,8)],
        ["B", s(36,9)+' '+s(36,10)+' '+s(36,11)+' '+s(36,12)],
        ["C", s(36,2)+' '+s(36,3)+' '+s(36,4)+' '+s(36,5)]],
 answer=4,
 exp="(C) 'In the second arrangement'가 두 번째 제도를 설명하고 선택지가 빠질 수 있음 → (A) 그 역할이 실제 권력임을 주장 → (B) 서명 없이도 영향을 줄 수 있음과 결론. (C)−(A)−(B)입니다.")

add(R, 37, given=s(37,0)+' '+s(37,1)+' '+s(37,2),
 parts=[["A", s(37,4)+' '+s(37,5)+' '+s(37,6)],
        ["B", s(37,10)+' '+s(37,11)+' '+s(37,12)],
        ["C", s(37,3)]],
 answer=4,
 exp="(C) 건강한 생태계가 탄소를 저장함 → (A) 그러나 토지 이용 변화가 그 균형을 깸(that balance) → (B) 분해와 연결해 앞으로의 흡수와 저장된 탄소 모두를 정리. (C)−(A)−(B)입니다.")

add(R, 38, given=s(38,5),
 passage=p(38, [0, 1, 2, 3, 4, 'M', 6, 'M', 7, 'M', 8, 'M', 9, 'M', 11, 12]),
 answer=1,
 exp="① 앞 문장은 첫 번째 길(자신의 이익)을 설명하고, 주어진 문장의 'The second'가 두 번째 길을 이어 받습니다.")

add(R, 39, given=s(39,5),
 passage=p(39, [0, 1, 2, 3, 4, 'M', 6, 'M', 7, 'M', 8, 'M', 10, 'M', 12]),
 answer=1,
 exp="① 앞의 '도움이 해보지 못한 일을 시작하게 한다'에 이어, 변화가 지속되는 조건(자신에게 중요한 이유)이 오고 뒤의 자전거 예시가 이를 보여 줍니다.")

add(R, 40, passage=p(40, [0, 1, 2, 3, 4, 5, 6, 8, 9, 11]),
 summary="People can <<(A)>> well even when they act in different ways, but trouble may come if they do not share the same <<(B)>> about their roles.",
 ab=[["compete","worry"],["talk","story"],["compete","expectations"],["communicate","memory"],["communicate","expectations"]], answer=5,
 exp="서로 다른 행동(보완적 유형)도 잘 소통할 수 있지만, 역할에 대한 기대가 다르면 문제가 생깁니다.")

R.finish(["career","discover","audience","readership","improvise","performer","clue","mention","policy","instinct","consultant","research","estimate","service","disaster","predictable","uncertainty","evidence","harm","injustice","strength","desire","encouragement","talent","assessment","identity","benefit","immediate","playlist","inspire","motivation","surroundings","resolution","professional","hiss","replacement","maintain","ownership","demand","seedling","crown","sunlight","sugar","forestry","platform","profile","recommend","reflection","expert","official","adviser","carbon","ecosystem","microorganism","vegetation","motive","empathy","welfare","habit","routine","identity","symmetrical","complementary","misunderstanding"])
