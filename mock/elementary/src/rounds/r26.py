# -*- coding: utf-8 -*-
# 초급 26회 — 원본 2024-3-06   key 4 1 2 5 3 1 4 2 5 3 4 3 1 5 2 4 5
import sys; sys.path.insert(0, '/home/user/work/rounds')
from lib import Round, add
R = Round(26, sid='2024-3-06'); p = R.ps; s = R.sent

add(R, 20, passage=p(20, [0, 1, 2, 4, 5, 6, 7, 8, 9, 10, 11]),
 choices=["AI의 실수를 막으려면 어떤 결정도 맡기지 말아야 한다.", "AI가 점점 정확해지므로 결과를 따로 검토할 필요가 없다.", "AI를 쓰기 전에 모든 가능한 실수를 미리 없애야 한다.", "AI의 사용과 발전은 사람이 판단하고 확인하며 이끌어야 한다.", "일상 업무에서는 AI의 성능이 좋으면 모든 상황을 믿을 수 있다."], answer=4,
 exp="'people ... guide the development and use of AI'가 주장입니다. ②는 '도구의 결과는 확인이 필요하다'는 내용과 반대, ⑤는 '일상 작업의 성과가 드문 경우를 보장하지 않는다'와 반대입니다.")

add(R, 21, passage=p(21, [0, 1, 2, 3, "The author compares that view with a light switch.", 5, 6, 7, 8, 9, 10, "Burnout, in other words, works more like {_|a road than a switch}."]),
 choices=["has many degrees rather than only two states", "can be turned off by resting for one night", "begins only when a worker can no longer work", "is felt in the very same way by every worker", "depends on the light in the office"], answer=1,
 exp="번아웃은 있거나 없거나의 두 가지 상태가 아니라 정도가 다양한 스펙트럼이라는 뜻입니다. ⑤는 light라는 낱말에 끌린 오답, ③은 글이 부정한 생각입니다.")

add(R, 22, passage=p(22, [0, 1, 2, 3, 4, 5, 6, 7, 8, 11]),
 choices=["수렵 채집 사회는 현대 사회보다 언제나 더 평등했다.", "함께 말하고 듣는 경험이 평등과 서로 돕는 습관을 키웠다.", "음식을 나누는 규칙은 작은 모임에서는 필요하지 않다.", "지도자가 말할 수 있는 내용을 정해야 공동체가 유지된다.", "대화가 많아질수록 구성원 사이의 차이는 모두 사라진다."], answer=2,
 exp="모두가 말할 수 있는 상황이 평등 의식을 만들고 음식 나눔 같은 상호 도움의 습관과 이어진다는 글입니다. ①은 '언제나 더'라는 과장, ④는 반대입니다.")

add(R, 23, passage=p(23, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]),
 choices=["how factories improved the quality of food packages", "why shoppers prefer food made in their own region", "the reasons sellers give up familiar words", "how advertisements create fear of new products", "how words keep their appeal as use changes"], answer=5,
 exp="fresh, natural 같은 낱말은 실제 생산 방식과 멀어져도 그 매력을 유지해 상품에 쓰인다는 글입니다. ①은 반대, ③은 'keep its appeal'과 모순됩니다.")

add(R, 24, passage=p(24, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]),
 choices=["Why a Horse Is Difficult to Paint", "Painting Without Using Any Dark Color", "Two Kinds of Shadow in Pictures", "Art in the Time of Classical Athens", "How Artists Stopped Arguing About Shadows"], answer=3,
 exp="몸의 둥근 모습을 나타내는 음영과 바닥에 생기는 그림자 두 방식의 역사를 다룹니다. ⑤는 마지막 문장(계속 논쟁했다)과 반대입니다.")

add(R, 29, passage=p(29, [0, 1, ('r',2,'bringing information back','{1|bringing} information back'), ('r',3,'how much help the student receives','how much help {2|does} the student receive'), ('r',4,'that supplies part','that {3|supplies} part'), ('r',5,'can require','can {4|require}'), 6, 7, 8, ('r',11,'how much will be remembered','how much will be {5|remembered}'), 12]).replace('how much help {2|does} the student receive.','how much help {2|does} the student receive.'),
 answer=2,
 exp="② 간접의문문은 평서문 어순이므로 'how much help the student receives'가 되어야 합니다. ① 전치사 in 없이 동명사 주어 ③ 선행사 one에 맞춘 단수 동사 ④ 조동사 뒤 원형 ⑤ 미래 수동태입니다.")

add(R, 30, passage=p(30, [0, 1, 2, 3, ('r',4,'dependent on outside control','{1|independent} of outside control'), ('r',5,'to explain why','to {2|explain} why'), ('r',6,'without deciding','without {3|deciding}'), ('r',7,'take responsibility','take {4|responsibility}'), 8, 9, ('r',10,'no longer nearby','no longer {5|nearby}')]),
 answer=1,
 exp="강요·압박·칭찬으로만 이끌면 학습자는 외부 통제에 '의존(dependent)'하게 됩니다. independent는 반대입니다. 바로 뒤의 '다른 방법'이 단서입니다.")

add(R, 31, passage=p(31, [0, 1, 2, 3, 4, ('r',5,'making sure the information remains available','making sure the <<>> remains available'), 6, 7, 8, 9, 10, 11]),
 choices=["device", "information", "paper", "picture", "cost"], answer=2,
 exp="원본 기기를 지키는 것보다 '정보'가 남는 것이 중요하다는 흐름입니다. ①은 반대 방향입니다.")

add(R, 32, passage=p(32, [0, 1, 2, 3, 4, 5, 6, ('r',7,'requires judgment as well as imagination','<<>>'), 8, 9, 10, 11]),
 choices=["is over as soon as the first idea is found", "needs only a rich imagination", "can be finished without testing any of the ideas", "depends mostly on how surprising it is", "calls for choosing as well as new thinking"], answer=5,
 exp="'requires judgment as well as imagination'을 '상상뿐 아니라 고르는 일도 필요하다'로 바꾼 ⑤가 정답입니다. ①·④는 시작점만 강조한 것입니다.")

add(R, 33, passage=p(33, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, ('r',11,'can help explain it too','<<>>')]),
 choices=["does not matter in a courtroom", "can never be done by anyone", "can also throw light on the choice", "shows that facts play no part in it", "is the only way to judge a person"], answer=3,
 exp="마음과 환경은 연결된 체계이므로 상황의 배치를 아는 것도 선택을 설명하는 데 도움이 됩니다. ⑤는 'too'를 '유일'로 과장한 것입니다.")

add(R, 34, passage=p(34, [0, 1, 2, 3, 4, 5, 6, 7, 8, ('r',9,'features that can be shared across different levels of training','<<>>'), 10]),
 choices=["skills that only experts gain after years of study", "the history of the pieces that listeners know", "the ways each person hears differently from others", "what listeners can hear in common despite their training", "the feelings a beginner has about a new tune"], answer=4,
 exp="'features ... shared across different levels of training'을 '훈련 정도가 달라도 함께 듣는 것'으로 바꾼 ④가 정답입니다. ①·③은 차이에 초점을 둔 반대 방향입니다.")

add(R, 35, passage=p(35, [0, 1, 2, ('u',3), ('u',4), ('u',"Some birds fly long distances every year to find warmer places."), ('u',5), ('u',6), 7, 8, 10, 11]),
 answer=3,
 exp="어린 새가 노래를 배우려면 자기 소리를 듣고 조정해야 한다는 내용입니다. ③은 새의 이동이라는 소재만 같은 무관한 문장입니다.")

add(R, 36, given=s(36,0)+' '+s(36,1),
 parts=[["A", s(36,4)+' '+s(36,5)+' '+s(36,6)],
        ["B", s(36,8)+' '+s(36,9)+' '+s(36,12)],
        ["C", s(36,2)+' '+s(36,3)]],
 answer=4,
 exp="(C) 태운 뒤 새싹이 돋고 동물의 먹이가 됨 → (A) 그 이익이 오래가지 않고 덤불이 다시 자람 → (B) 'This example'로 처음 결과가 속일 수 있음을 정리합니다. (C)−(A)−(B)입니다.")

add(R, 37, given=s(37,0)+' '+s(37,1),
 parts=[["A", s(37,2)+' '+s(37,3)+' '+s(37,4)],
        ["B", s(37,8)+' '+s(37,9)+' '+s(37,10)],
        ["C", s(37,5)+' '+s(37,6)+' '+s(37,7)]],
 answer=1,
 exp="(A) 일하는 중에도 배우는 방법(동료에게 알리기) → (C) 관리자와 교육 담당자의 지원 → (B) 늦게 온 발견은 소용없으므로 학습이 공동 책임이라는 정리. (A)−(C)−(B)입니다.")

add(R, 38, given=s(38,7),
 passage=p(38, [0, 1, 2, 3, 4, 'M', 5, 'M', 6, 'M', 8, 'M', 9, 'M', 10]),
 answer=2 if False else 3,
 exp="③ 뒤의 'A company can begin with the changes that cost less than the tax they save'가 주어진 문장의 '실제 배출을 줄일 이유'를 구체화합니다.")

add(R, 39, given=s(39,4),
 passage=p(39, [0, 1, 2, 3, 'M', 5, 'M', 6, 'M', 7, 'M', 9, 'M', 11]),
 answer=1,
 exp="① 앞의 '불편하고 읽기 어려워하는' 관객이, 주어진 문장에서 '왜 이렇게 표현했는가'를 묻기 시작하고 'That question'이 이를 받습니다.")

add(R, 40, passage=p(40, [0, 1, 2, 3, 5, 6, 7, 8, 10]),
 summary="Economic growth can help reduce hunger, but it cannot <<(A)>> that every family gets food, so <<(B)>> help remains important during a crisis.",
 ab=[["promise","outside"],["doubt","direct"],["promise","late"],["doubt","late"],["promise","direct"]], answer=5,
 exp="성장만으로는 모두의 식량 접근을 '보장(guarantee → promise)'하지 못하므로 위기 때의 '직접적(direct)' 지원이 필요합니다.")

R.finish(["assistant","judgment","responsible","mistake","correct","routine","unusual","acceptable","exhausted","burnout","severe","spectrum","equality","gathering","expectation","snack","advertisement","industrial","seller","appeal","shadow","volume","outline","athlete","shading","recall","recognize","review","effort","reward","force","praise","purpose","motive","digital","storage","archive","preserve","creative","develop","imagination","institution","environment","evidence","musical","perception","beat","meter","practice","pitch","uneven","landscape","livestock","shrub","organization","manager","colleague","pollution","incentive","measurement","feasible","style","unusual","depict","famine","crisis","harvest","guarantee"])
