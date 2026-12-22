# -*- coding: utf-8 -*-
# 초급 22회 — 원본 2023-3-10
import sys; sys.path.insert(0, '/home/user/work/rounds')
from lib import Round, add
R = Round(22, sid='2023-3-10'); p = R.ps; s = R.sent

add(R, 20, passage=p(20, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, "Good scientific writing, therefore, should pay attention to the act of reading as well as knowledge of the subject."]),
 choices=["과학적 글을 쓸 때는 읽는 사람이 무엇을 아는지 고려해 분명하게 써야 한다.", "실험 방법은 다른 사람이 따라 하지 못하게 보호해야 한다.", "과학자는 되도록 많은 연구 자료를 빨리 읽어야 한다.", "실험실에서 쓰는 용어는 누구에게나 익숙하므로 설명을 생략할 수 있다.", "과학자는 글쓰기보다 실험 결과의 정확성에 집중해야 한다."], answer=1,
 exp="마지막 문장의 'should pay attention to the act of reading'이 주장입니다. ③은 첫 문장 소재만 반영, ④는 글과 반대, ⑤는 글쓰기의 중요성을 부정합니다.")

add(R, 21, passage=p(21, [0, 1, 2, 3, "The economist, in this sense, is like {_|a doctor with only one patient}.", 5, 6, 7, 8, 9, 10]),
 choices=["has to treat many patients who share the same illness", "cannot easily compare what happens with and without a policy", "knows the health of the people better than a doctor does", "can repeat the same experiment as often as needed", "is interested only in the money a single company earns"], answer=2,
 exp="경제학자는 같은 조건에서 여러 정책을 동시에 시험해 비교할 수 없습니다. 비유의 doctor를 글자 그대로 받아들인 ①·③은 함정이고, ④는 반대입니다.")

add(R, 22, passage=p(22, [0, 1, 2, 3, 4, "The meaning of an experience can change after the experience has largely taken place.", 6, 7, 8, 9, 10]),
 choices=["영화의 결말은 언제나 행복해야 관객이 만족한다.", "긴 영화는 관객의 집중을 오래 붙잡기 어렵다.", "감동은 장면 하나하나의 질에 의해서만 결정된다.", "관객은 결말을 미리 알게 되면 그 영화를 끝까지 즐겁게 볼 수 없다.", "경험의 의미는 그 뒤에 일어나는 일에 따라 다르게 이해될 수 있다."], answer=5,
 exp="마지막 장면이 앞 장면들을 다르게 이해하게 만든다는 것이 요지입니다. ①은 'satisfying ending'을 과장한 것, ③은 '장면들이 어떻게 맞춰지는지'를 무시한 것입니다.")

add(R, 23, passage=p(23, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]),
 choices=["how valuable objects were made in early towns", "what bones tell us about different lives in early towns", "why people in early towns did not keep written records", "the ways early farmers found food for their towns", "why injuries were common among workers today"], answer=2,
 exp="무덤의 물건과 뼈·이의 흔적을 함께 보면 초기 정착지 사람들의 삶이 점점 달라졌음을 알 수 있다는 글입니다. ③은 사실이지만 핵심이 아니며 ①·④는 일부 소재만 사용했습니다.")

add(R, 24, passage=p(24, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]),
 choices=["Why Friendships Should Last Forever", "The Science of How Atoms Are Joined", "How to Make New Friends Quickly", "When a Bond Ends, Another Can Begin", "What Did I Do Wrong in This Friendship?"], answer=4,
 exp="관계가 끝나도 새로운 관계를 맺을 능력은 남아 있다는 희망을 전하는 글입니다. ②는 비유로 쓴 화학만 다룬 것, ⑤는 글이 멀리하라고 한 생각입니다.")

add(R, 29, passage=p(29, [0, ('r',1,'were impressed by what','were impressed by {1|what}'), 2, ('r',3,'After becoming','After {2|becoming}'), ('r',4,'the ability to notice','the ability {3|noticing}'), 6, ('r',7,'how a person could move','how a person could {4|move}'), ('r',8,'still give','still {5|give}'), 9, 10, 11]),
 answer=3,
 exp="③ ability 뒤에는 to부정사가 와서 'the ability to notice'가 되어야 합니다. ① 전치사 by의 목적어이자 could learn의 목적어인 관계대명사 what ② After 뒤 동명사 ④ 조동사 뒤 동사원형 ⑤ can ... and still give의 병렬 원형입니다.")

add(R, 30, passage=p(30, [0, ('r',1,'much less room','much {1|less} room'), ('r',2,'could lose its sense of flow','could {2|lose} its sense of flow'), 3, ('r',4,'sometimes changed the sound','sometimes {3|changed} the sound'), 5, 6, ('r',7,'use similar lengths','use {4|different} lengths'), 8, 10, ('r',11,'even where the recording machine was absent','even where the recording machine was {5|absent}')]),
 answer=4,
 exp="녹음에 맞춰 3분 정도에 익숙해진 연주자들은 무대에서도 '비슷한(similar)' 길이로 연주하게 되었습니다. different는 녹음의 제약이 공연 습관이 되었다는 결론과 반대입니다.")

add(R, 31, passage=p(31, [0, 1, ('r',2,'overestimate','<<>>'), 3, 4, 5, 6, 7, 8, 9, 10, 11]),
 choices=["overestimate", "investigate", "forget", "measure", "protect"], answer=1,
 exp="헬스장을 자주 갈 것이라 기대했지만 실제로는 몇 번만 가는 예처럼, 사람은 미래의 자기 통제력을 '과대평가'합니다.")

add(R, 32, passage=p(32, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, ('r',11,'depend on the labels available to us','<<>>')]),
 choices=["depend on how strongly our senses work", "disappear when we learn too many words", "be the same for every person who tastes", "depend on whether we have words for it", "come only from the smell of a drink"], answer=4,
 exp="'the labels available to us'를 '그것을 표현할 낱말이 있는가'로 바꿔 쓴 ④가 정답입니다. ①·⑤는 감각만 강조해 글의 '어휘' 논점을 놓치고 ②·③은 본문과 반대입니다.")

add(R, 33, passage=p(33, [0, 1, 2, 3, 4, 5, 6, 7, "It is that our first judgment can <<>>.", 9, 10, 11]),
 choices=["miss what only time can show", "be wrong only when we are young", "solve a problem before anyone notices", "be trusted more than a later one", "come from our ancestors alone"], answer=1,
 exp="'miss what becomes clear over a longer period'를 'miss what only time can show'로 바꿔 쓴 것입니다. ④는 방향이 반대이고 ②·③·⑤는 근거가 없습니다.")

add(R, 34, passage=p(34, [0, 1, 2, 3, 4, ('r',5,'what a person did with the advice','<<>>'), 6, 7, 8, 9, 10, 11]),
 choices=["who had written the idea first", "how new the words used to say it were", "how it was put to use in life", "how many writers agreed with it", "whether the advice was hard to understand"], answer=3,
 exp="중요한 것은 조언을 '어떻게 삶에 적용했는가'이며, 뒤의 인내를 실천하는 예가 이를 뒷받침합니다. ①·②는 독창성을 중시하는 비평가의 관점에 가깝고 ④는 반복 자체만 반영했습니다.")

add(R, 35, passage=p(35, [0, ('u',1), ('u',2), ('u',3), ('u',4), 5, ('u',"Some schools give parents reports about how well children do on tests."), 6, 9]),
 answer=5,
 exp="아이에게 스스로 탐색할 여유를 준 부모의 양육 방식에 관한 글입니다. ⑤는 학교가 성적 보고서를 보낸다는 이야기로 논점과 다릅니다.")

add(R, 36, given=s(36,0)+' '+s(36,1)+' '+s(36,2),
 parts=[["A", "Both groups can describe real properties of a bridge while choosing different ones first. "+s(36,9)],
        ["B", "A study shows how this may affect speakers. "+s(36,3).replace('In the study described in the passage, ','In it, ')+' '+s(36,4)],
        ["C", s(36,5)+' '+s(36,6)+' '+s(36,7)]],
 answer=3,
 exp="(B) 성별이 다른 bridge에 대해 화자들이 다른 낱말을 고른 연구 → (C) 열쇠에서도 마찬가지이며 열쇠 자체는 변하지 않음 → (A) 결과의 해석 순서입니다.")

add(R, 37, given=s(37,0)+' '+s(37,1)+' '+s(37,2),
 parts=[["A", s(37,7)+' '+s(37,9)],
        ["B", s(37,3).replace(' described in the passage','')+' '+s(37,4)],
        ["C", s(37,5)+' '+s(37,6)]],
 answer=3,
 exp="(B) 수임료를 먼저 내지 않는 구조 → (C) 그러므로 결과가 나쁘면 변호사가 받지 못하고 좋으면 양측이 이익 → (A) 이 방식이 쓸모 있는 상황의 순서입니다.")

add(R, 38, given=s(38,8),
 passage=p(38, [0, 1, 2, 3, 4, 'M', 5, 'M', 6, 'M', 7, 'M', 9, 'M', 10]),
 answer=4,
 exp="④ 앞의 'visitors find other ways to enjoy ... paths'를 받아, 처음 설계가 말하지 않은 방식으로 이용할 수 있다는 주어진 문장이 이어집니다.")

add(R, 39, given=s(39,6),
 passage=p(39, [0, 1, 2, 3, 4, 'M', 5, 'M', 7, 'M', 8, 'M', 9, 'M', 10]),
 answer=2,
 exp="② 앞은 숫자로 말하기 어려운 문제도 나눌 수 있다는 설명이고, 주어진 문장은 가족 비상 휴가의 구체적 예입니다. 뒤의 'A question ... becomes a set of choices'가 이를 정리합니다.")

add(R, 40, passage=p(40, [0, 1, 2, 3, 4, 5, 6, 7, 8, 10]),
 summary="Craftsmanship is a <<(A)>> to do work well for its own sake, but the <<(B)>> around a person can make it hard to follow.",
 ab=[["duty","rules"],["skill","conditions"],["duty","friends"],["wish","rewards"],["wish","conditions"]], answer=5,
 exp="잘 만들고 싶은 욕구(desire → wish)가 장인정신이지만 빠른 속도를 요구하는 환경 등(conditions)이 실천을 어렵게 한다는 요약입니다.")

R.finish(["finding","method","evidence","definition","economist","policy","identical","unexpected","satisfying","disappointed","judgment","settlement","archaeologist","burial","valuable","diet","injury","reflection","comparison","comfort","medicine","impressed","detective","conclusion","improvisation","recording","performance","optimism","obstacle","repeated","vocabulary","flavor","perfume","feature","ancestor","permanent","generation","originality","advice","philosopher","childhood","creative","punishment","supervision","gender","masculine","feminine","quality","lawyer","fee","client","favorable","payment","nature","boundary","designer","transition","agreement","negotiation","employer","craftsmanship","desire","pride","standard","reward"])
