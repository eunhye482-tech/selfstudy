# -*- coding: utf-8 -*-
# 초급 모의고사 5회 — 원본: 2025 고2 10월(2025-2-10) 지문 12개 + 새 지문 5개
import sys; sys.path.insert(0, '/home/user/work/rounds')
from lib import Round
R = Round(5)
q = R.q
S = '2025-2-10'

q(type="글의 목적", orig=18, stem="다음 글의 목적으로 가장 적절한 것은?",
  passage="""To All Members of the Green Hill Swimming Pool,
Thank you for using our pool. We know that many of you swim here every morning before work or school. We are writing to let you know that the pool will be closed from July 1 to July 14. During this time, workers will repair the floor of the pool and change the old lights. We understand that this may be a problem for some of you. Members can use the pool at the City Sports Center for free during these two weeks. Just show your member card at the front desk. We will open again on July 15 with a cleaner and brighter pool.
Sincerely,
The Pool Manager""",
  choices=["수영장 보수 공사로 인한 임시 휴장을 알리려고","수영장 회원 카드 발급 방법을 안내하려고","새로 생긴 수영 강좌를 홍보하려고","수영장 이용 시간 연장을 요청하려고","시 체육 센터의 회원 모집을 알리려고"],
  answer=1,
  exp="'the pool will be closed from July 1 to July 14'가 핵심이고, 수리 내용과 다른 수영장 이용 방법은 덧붙인 안내입니다. ⑤는 City Sports Center를 빌린 오답입니다.")

q(type="심경 변화", orig=19, stem="다음 글에 드러난 Mina의 심경 변화로 가장 적절한 것은?",
  passage="""Mina walked along a quiet path in the forest. Birds were singing, and soft light came through the trees. She stopped to take a picture of a small yellow flower and smiled. "This is the perfect way to spend a Sunday," she thought. She walked a little farther and sat on a rock to enjoy the cool air. When she stood up again, the sky had turned dark. Strong wind began to shake the trees, and she could no longer see the path. Every way looked the same. Her heart beat fast, and her hands were cold. "Which way did I come from?" she said in a small voice.""",
  choices=["bored → excited","nervous → relieved","angry → calm","proud → ashamed","calm → frightened"],
  answer=5,
  exp="앞부분 'Birds were singing', 'the perfect way to spend a Sunday'에서 평온함(calm)이, 하늘이 어두워지고 길을 잃은 뒤 'Her heart beat fast', 'Which way did I come from?'에서 두려움(frightened)이 드러납니다. ②는 감정의 방향이 반대인 오답입니다.")

q(type="필자의 주장", orig=20, source=(S, 20), stem="다음 글에서 필자가 주장하는 바로 가장 적절한 것은?",
  passage="""A nurse can be kind to a patient without becoming a close friend. The patient comes for care and needs to feel free to talk about health. Imagine a patient who comes to the same clinic each week. Both people soon know each other well, and a friendly hello can help a worried patient relax. But if the nurse shares too much about their own life, the patient may feel a need to give support in return. The next time the patient has an embarrassing problem, they might keep it to themselves. Then the nurse could miss a detail that would help explain why the patient feels ill. A nurse should be warm and polite but also set limits on what they share. The point of the limit is to make it easier for the patient to ask for help.""",
  choices=["간호사는 환자와 가까운 친구가 되도록 노력해야 한다.","환자는 병원에 자주 방문해 건강을 확인해야 한다.","간호사는 친절하되 환자와의 관계에 적절한 선을 지켜야 한다.","환자는 부끄러운 문제도 숨기지 말고 말해야 한다.","병원은 환자가 편히 쉴 수 있는 공간을 마련해야 한다."],
  answer=3,
  exp="'A nurse should be warm and polite but also set limits on what they share.'가 주장입니다. ①은 글과 반대이고, ④는 환자에게 하는 말로 주체가 바뀐 오답입니다.")

q(type="글의 요지", orig=22, source=(S, 22), stem="다음 글의 요지로 가장 적절한 것은?",
  passage="""A scientist can have a good idea about what will happen and still be wrong. An experiment gives the world a chance to answer. Think of putting two paper shapes in front of a fan to see which one travels farther. You can make a guess first and check whether it is right. You can also try a shape simply because you are curious about what it will do. Perhaps neither shape goes far, but one turns over in a way you did not expect. That result gives you something new to look at. If you only go ahead when you feel sure, you may miss the chance to find such things. Many tests might teach us very little, but some may make us ask a question we never would have asked.""",
  choices=["실험 결과를 정확히 예측해야 좋은 과학자가 될 수 있다.","결과를 확신하지 못해도 호기심으로 시도해 보면 새로운 것을 발견할 수 있다.","실험은 실패를 줄이기 위해 여러 번 반복해야 한다.","과학자의 추측은 대부분 틀리기 때문에 믿을 수 없다.","종이로 만든 모형은 실험 도구로 알맞지 않다."],
  answer=2,
  exp="'If you only go ahead when you feel sure, you may miss the chance to find such things.'가 요지입니다. ④는 '대부분 틀린다'로 지나치게 일반화한 오답입니다.")

q(type="글의 주제", orig=23, source=(S, 24), stem="다음 글의 주제로 가장 적절한 것은?",
  passage="""When the middle of the day feels long, a short break can help you start again. Try doing a familiar task in a slightly different way, such as using the hand you do not normally use. Think of how easy it is to write your name with the hand you use every day. Now try to write it with your other hand and notice how slowly you move. You have to look more closely at the shape of each letter. A simple change turns a small job into something that needs your attention. You can do it during a lunch break without any special tools. The letters do not have to look good. The aim is to pay attention for a few short minutes and return to your work feeling ready.""",
  choices=["the importance of writing clearly","why lunch breaks should be longer","ways to become good with both hands","tools that help people write faster","using a small new challenge to wake up the mind"],
  answer=5,
  exp="쓰지 않던 손으로 이름을 써 보는 것처럼 익숙한 일을 살짝 바꾸면 주의가 새로워져 일로 돌아갈 준비가 된다는 글입니다. ③은 '잘하게 될 필요는 없다'는 내용과 반대입니다.")

q(type="글의 제목", orig=24, source=(S, 34), stem="다음 글의 제목으로 가장 적절한 것은?",
  passage="""Saying what you think is easier if you expect others to agree with you. When you think you will be alone, you may stay quiet. Think of a class that is choosing between two activities. A few people speak up for a sports day, and nobody says they would rather have a show. Someone who wants a show might hear the first comments and decide to keep quiet. The next person who likes the show now has even less reason to think others agree. The class may soon sound as if nearly everyone supports the sports day, although nobody has counted the votes. What a group hears depends on who feels able to speak. Quiet people may still hold their own views, even when those views are hard to see.""",
  choices=["Sports Day or Show Day?","Why Some Voices Grow Quiet","How to Win a Class Vote","Loud Students Are Always Right","The Best Activities for a Class"],
  answer=2,
  exp="혼자일 것 같으면 말을 하지 않게 되고, 그래서 한쪽 의견만 크게 들린다는 글입니다. ②가 이를 압축합니다. ①은 예시 속 선택지만 옮긴 오답이고, ④는 글과 맞지 않는 단정입니다.")

q(type="도표 이해", orig=25, stem="다음 도표의 내용과 일치하지 않는 것은?",
  chart={"title": "How Students Read: Paper Books or Screens", "unit": "%", "series": ["Paper books", "Screens"],
         "rows": [["2020", 60, 40], ["2022", 50, 50], ["2024", 45, 55], ["2026", 35, 65]]},
  passage="""The above chart shows how students at one school read in four different years. {1|In 2020, the percent of students who read paper books was higher than that of students who read on screens.} {2|In 2022, the percent of students who read paper books was the same as that of students who read on screens.} {3|The percent of students who read on screens in 2026 was twice as high as that in 2020.} {4|The percent of students who read paper books went down every time.} {5|In 2026, the gap between the two groups was 30 percent.}""",
  choices=["①", "②", "③", "④", "⑤"], answer=3,
  exp="화면으로 읽는 학생은 2020년 40%에서 2026년 65%가 되었으므로 두 배(80%)가 아닙니다. ⑤ 65%−35%=30%는 맞습니다. '두 배'는 늘 직접 곱해서 확인하세요.")

q(type="내용 불일치", orig=26, stem="Darwin에 관한 다음 글의 내용과 일치하지 않는 것은?",
  passage="""Darwin was born in England in 1809. As a young man, he traveled around the world on a ship for five years. During the trip, he collected many plants, animals, and rocks. He was especially interested in birds that looked a little different from place to place. After he came home, he spent more than twenty years studying his notes and thinking about what he had seen. In 1859, he published a book that explained how living things can change over a long time. The book quickly became popular, and it also caused many arguments. Darwin died in 1882, and he was buried in London.""",
  choices=["1809년에 영국에서 태어났다.","젊은 시절 배를 타고 5년 동안 세계를 여행했다.","여행 중 식물, 동물, 돌을 모았다.","집에 돌아온 뒤 20년 넘게 자신의 기록을 연구했다.","그의 책은 출판 당시 거의 관심을 받지 못했다."],
  answer=5,
  exp="'The book quickly became popular, and it also caused many arguments.'라고 했으므로 출판 당시 큰 관심을 받았습니다.")

q(type="안내문 일치", orig=28, stem="Green Hill Children's Run에 관한 다음 안내문의 내용과 일치하는 것은?",
  notice={"title": "Green Hill Children's Run",
          "lead": "Run, have fun, and stay healthy!",
          "items": [["When", "Sunday, May 10, 9:00 – 11:00"],
                    ["Where", "Green Hill Park (The run starts and ends next to the lake.)"],
                    ["Who", "Children from 8 to 15 years old"],
                    ["Course", "Around the lake (3,000 meters)"],
                    ["Cost", "$5 (Every runner will get a shirt and a bottle of water.)"],
                    ["Notes", ["Sign up online by May 3.", "The top three runners in each group will get a prize.", "Parents can run with children under 10."]]]},
  passage="",
  choices=["오후에 열린다.","16세 학생도 참가할 수 있다.","코스는 호수 주변 5킬로미터이다.","참가자 모두 티셔츠와 물 한 병을 받는다.","현장에서 신청할 수 있다."],
  answer=4,
  exp="Cost의 'Every runner will get a shirt and a bottle of water.'와 일치합니다. ① 오전 9시~11시 ② 8~15세 ③ 3,000미터(3킬로미터) ⑤ 5월 3일까지 온라인 신청입니다.")

q(type="어법", orig=29, source=(S, 29), stem="다음 글의 밑줄 친 부분 중, 어법상 틀린 것은?",
  passage="""When a cell divides, it copies the instructions it carries. Think of a cell {1|making} a fresh copy of a long book of instructions. Most of the words stay the same, but a small copying mistake can change a sentence. If an important part {2|changes} and the cell can no longer work properly, the cell may die. Another change may leave the cell working about as well as before. Once in a while, a change helps a cell do something useful in the place {3|which} it lives. If the cell makes more copies, the helpful change can become more common. The effect of a change depends in part on the conditions {4|around} the cell. Over many rounds, changes that last can give living things new ways {5|to survive}.""",
  choices=["①", "②", "③", "④", "⑤"], answer=3,
  exp="③ 뒤에 완전한 문장(it lives)이 오고 장소를 나타내므로 관계부사 where(또는 in which)가 되어야 합니다. ① 명사 cell을 꾸미는 현재분사 making, ② 주어 an important part는 단수이므로 changes, ⑤ ways를 꾸미는 to부정사가 맞습니다.")

q(type="어휘", orig=30, source=(S, 39), stem="다음 글의 밑줄 친 부분 중, 문맥상 낱말의 쓰임이 적절하지 않은 것은?",
  passage="""When something breaks and cannot be fixed, a customer may have to buy another one. A company can sell more products that way. Think of a washing machine with one small part that wears out. If the part is {1|difficult} to find, a family might give up and buy a new machine. The old one becomes {2|waste} even though many of its parts still work. Now think of a family that pays to use the machine while the company still owns it. If the machine stops working, the company sends someone to {3|break} it. A repair is now part of the service the family pays for. A machine designed to {4|last} can save the company the cost of frequent repairs. The family gets clean clothes, and the machine may stay in use {5|longer}.""",
  choices=["①", "②", "③", "④", "⑤"], answer=3,
  exp="기계가 멈추면 회사가 사람을 보내 '고쳐야(fix)' 합니다. 바로 다음 문장 'A repair is now part of the service'가 단서입니다.")

q(type="빈칸 추론 (낱말)", orig=31, source=(S, 35), stem="다음 빈칸에 들어갈 말로 가장 적절한 것을 고르시오.",
  passage="""You can say a road is one hundred meters long or give its length in feet. The numbers will be different, but no part of the road has become longer or shorter. Think of two people who stand at opposite ends of the same room. One person measures with a tape marked in feet. The other uses a tape marked in meters. Neither tape moves the people or changes the gap between them. The same idea applies when we say how hot or cold something is. The same water does not change temperature just because two thermometers give different numbers. We are free to use the numbers that make a job easier. But when we compare two numbers, we need to know the <<>> before we can tell what the numbers say about the world.""",
  choices=["road","length","price","room","unit"],
  answer=5,
  exp="미터와 피트, 섭씨와 화씨처럼 같은 것도 '단위(unit)'가 다르면 숫자가 달라집니다. 그러니 숫자를 비교하려면 먼저 단위를 알아야 합니다. ②는 글의 length를 빌린 함정입니다.")

q(type="빈칸 추론 (구)", orig=32, source=(S, 23), stem="다음 빈칸에 들어갈 말로 가장 적절한 것을 고르시오.",
  passage="""A new idea in science has an important job. Newton's ideas about gravity worked very well for many things people could see and measure. Over time, scientists found a few cases in which the results were a little different from what Newton's rules said. Einstein gave a new account of how gravity works. His theory fit the hard cases and also explained the results Newton had explained. Think of a map that is useful in most parts of town but leaves out a few streets. A better map still shows the known streets while adding the ones that were missing. So a new idea must explain the evidence the old idea could not handle, and it must also <<>>.""",
  choices=["show that the old idea was always wrong","explain what the old idea got right","be easier to understand than the old one","use the same rules as the old idea","be checked by only a few scientists"],
  answer=2,
  exp="새 이론은 옛 이론이 설명하지 못한 경우뿐 아니라, 옛 이론이 '잘 설명하던 것'도 함께 설명해야 합니다. 지도 비유에서 '알려진 길은 그대로 보여 주며' 빠진 길을 더한다는 것과 같습니다. ①은 글과 반대입니다.")

q(type="무관한 문장", orig=35, source=(S, 37), stem="다음 글에서 전체 흐름과 관계 없는 문장은?",
  passage="""A moth can be as bright as a butterfly, and a butterfly can be brown. Color alone will not tell you which one you are looking at. There are a few better clues. {1|Look at the end of each feeler if you can see it clearly.} {2|A butterfly often has a small knob at the end, while a moth may have feelers that look like feathers.} {3|Next, watch what the insect does when it stops moving.} {4|Many butterflies need flowers to drink from, so people plant flowers near their homes.} {5|A butterfly often brings its wings together above its body, but many moths rest with the tops of their wings easy to see.} The next time you see one of these insects, look closely at more than its color.""",
  choices=["①", "②", "③", "④", "⑤"], answer=4,
  exp="글은 나방과 나비를 구별하는 단서(더듬이 끝, 쉬는 자세)에 관한 내용입니다. ④는 나비를 위해 꽃을 심는 이야기로, butterfly라는 소재만 같고 흐름에서 벗어납니다.")

q(type="글의 순서", orig=36, source=(S, 21), stem="주어진 글 다음에 이어질 글의 순서로 가장 적절한 것을 고르시오.",
  given="Try comparing a few tastes with a friend. You can use salt, sugar, lemon juice, and coffee.",
  parts=[["A", "Start with a clean wet swab and touch it to a little salt. Tap several places on the tongue gently and write down what you notice."],
         ["B", "Do the same with lemon juice and then with coffee. When you compare notes, a friend may say the coffee seems more bitter than it does to you."],
         ["C", "Then wash away the salt with water before you try sugar in the same places."]],
  passage="",
  choices=["(A) − (C) − (B)", "(B) − (A) − (C)", "(B) − (C) − (A)", "(C) − (A) − (B)", "(C) − (B) − (A)"], answer=1,
  exp="실험 순서대로 (A) 소금으로 시작하고, (C) 소금을 씻어 낸 뒤 설탕, (B) 레몬주스와 커피를 같은 방법(Do the same)으로 해 본 뒤 비교합니다. Start, Then, Do the same 같은 순서 표현이 단서입니다.")

q(type="문장 삽입", orig=38, source=(S, 40), stem="글의 흐름으로 보아, 주어진 문장이 들어가기에 가장 적절한 곳을 고르시오.",
  given="But changes in wind can affect how fast Earth turns by a small amount.",
  passage="""A clock can count each second in the same way, but Earth does not always turn at the same speed. [[1]] Think of a clock that keeps counting steady seconds all day long. [[2]] Now think of Earth turning, so that the sun seems to move across the sky. [[3]] The two ways of keeping track can agree quite well for a while. [[4]] The pull of the Moon also helps slow the turning of Earth over a very long time. [[5]] That makes the length of a day change by a very small amount. People have sometimes added one extra second to the time we use.""",
  choices=["①", "②", "③", "④", "⑤"], answer=4,
  exp="④ 앞은 '두 방식이 한동안 잘 맞는다'는 내용이고, 주어진 문장은 But으로 '바람이 지구의 회전 속도를 바꿀 수 있다'고 전환합니다. ④ 뒤 'The pull of the Moon also …'의 also는 앞에 다른 원인(바람)이 나왔음을 보여 줍니다.")

q(type="요약문 완성", orig=40, source=(S, 31), stem="다음 글의 내용을 한 문장으로 요약하고자 한다. 빈칸 (A), (B)에 들어갈 말로 가장 적절한 것은?",
  passage="""A number in a government report can look like a simple fact. Yet someone has to decide which things to count together before the report can be made. Imagine a town that wants to count the things people buy each week. Milk and bread can both go into a group called food. Someone must choose whether a meal bought at a cafe belongs in that same group. That choice changes what the final number includes. The events in the shops are the same, but two reports can tell different stories. A table can look very clear even when the choices behind it are hard to see. So it helps to ask what was counted, what was grouped together, and who decided how to do it.""",
  summary="A number in a report may look like a simple <<(A)>>, but it depends on people's <<(B)>> about what to count.",
  choices=["fact … choices","fact … prices","story … meals","price … feelings","rule … meals"],
  choicesAB=[["fact", "choices"], ["fact", "prices"], ["story", "meals"], ["price", "feelings"], ["rule", "meals"]],
  answer=1,
  exp="보고서의 숫자는 단순한 '사실(fact)'처럼 보이지만, 무엇을 함께 셀지 정하는 사람들의 '선택(choices)'에 따라 달라진다는 글입니다.")

R.finish(["member", "repair", "manager", "path", "forest", "frightened", "patient", "clinic", "relax", "embarrassing", "support", "polite", "limit", "experiment", "curious", "expect", "result", "familiar", "slightly", "attention", "comment", "vote", "support", "view", "percent", "gap", "collect", "published", "argument", "course", "cell", "instruction", "properly", "condition", "survive", "customer", "product", "waste", "last", "frequent", "measure", "temperature", "unit", "gravity", "theory", "evidence", "insect", "feather", "clue", "taste", "tongue", "bitter", "speed", "extra", "report", "include", "decide"],
         mean={"member": "회원", "path": "(좁은) 길", "frightened": "겁먹은", "patient": "환자", "clinic": "병원, 진료소", "embarrassing": "부끄러운, 난처한", "polite": "예의 바른", "slightly": "약간", "comment": "의견, 말", "vote": "투표; 표", "view": "견해, 의견", "gap": "차이, 틈", "published": "출판했다", "argument": "논쟁", "course": "(경주) 코스, 경로", "cell": "세포", "instruction": "지시, 설명", "properly": "제대로", "condition": "조건, 환경", "product": "제품", "last": "오래가다, 지속되다", "frequent": "잦은", "unit": "단위", "insect": "곤충", "feather": "깃털", "tongue": "혀", "bitter": "쓴", "extra": "추가의", "report": "보고서", "measure": "재다, 측정하다", "support": "지지하다; 도움"})
