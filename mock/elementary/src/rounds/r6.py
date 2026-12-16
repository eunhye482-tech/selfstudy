# -*- coding: utf-8 -*-
# 초급 모의고사 6회 — 원본: 2025 고2 9월(2025-2-09) 지문 12개 + 새 지문 5개
import sys; sys.path.insert(0, '/home/user/work/rounds')
from lib import Round
R = Round(6)
q = R.q
S = '2025-2-09'

q(type="글의 목적", orig=18, stem="다음 글의 목적으로 가장 적절한 것은?",
  passage="""To the City Office,
I am a parent of a student at Green Hill School. Every morning, hundreds of children walk to school along Main Road. The road is wide, and many cars drive fast there. However, there is no safe place for children to cross the road near the school gate. Children have to walk a long way to the next traffic light, or they cross between moving cars. Last month, a child was almost hit by a car. I am worried that a serious accident may happen soon. I ask the city to build a safe crossing with traffic lights in front of the school gate. Thank you for reading this letter.
Sincerely,
A Green Hill Parent""",
  choices=["등굣길 교통 봉사 활동에 참여를 권유하려고","학교 앞 도로의 제한 속도를 알리려고","학교 정문 앞에 신호등이 있는 횡단 시설을 만들어 달라고 요청하려고","최근 일어난 교통사고의 원인을 설명하려고","학교 정문 위치를 옮겨 달라고 건의하려고"],
  answer=3,
  exp="'I ask the city to build a safe crossing with traffic lights in front of the school gate.'가 목적입니다. 앞의 사고 이야기는 요청의 이유이므로 ④는 오답입니다.")

q(type="심경 변화", orig=19, stem="다음 글에 드러난 Joon의 심경 변화로 가장 적절한 것은?",
  passage="""It was Joon's first week at a new school. In the classroom, the other students talked and smiled in small groups, but nobody talked to him. At lunch, he sat alone at the end of a long table and ate his food slowly. He missed his old friends and wanted to go back to his old school. After lunch, he stood by the wall and watched some classmates play soccer. Suddenly, the ball came to his feet. A tall student called out to him. "You are new, right? We need one more player. Come and play with us!" Joon passed the ball back and joined the game. For the first time that week, he could not stop smiling.""",
  choices=["excited → bored","lonely → happy","proud → worried","calm → angry","hopeful → sad"],
  answer=2,
  exp="'nobody talked to him', 'sat alone', 'missed his old friends'에서 외로움(lonely)이, 축구에 끼게 된 뒤 'he could not stop smiling'에서 즐거움(happy)이 드러납니다.")

q(type="필자의 주장", orig=20, source=(S, 20), stem="다음 글에서 필자가 주장하는 바로 가장 적절한 것은?",
  passage="""We all have to wait sometimes. The bus may be late, or a friend may take a long time to reply. We know that we only have so much time in life, and that can make every wait feel like a waste. Yet we can change how we use a wait, even when we cannot make it end sooner. While you wait for a bus, you might think of an idea for a story. You might ask why some parts of town have fewer buses. You could also notice how you feel or think about a friend you have not seen for a while. The time you spend waiting can give you a chance to look at your life and the world with fresh eyes. So do not see a wait only as lost time; use it to notice and learn something new.""",
  choices=["약속 시간에 늦지 않도록 미리 계획을 세워야 한다.","버스를 더 자주 다니게 하도록 시에 요구해야 한다.","기다리는 시간을 줄이기 위해 바쁘게 움직여야 한다.","기다리는 시간을 새로운 것을 생각하고 배우는 기회로 삼아야 한다.","친구에게 연락을 받으면 바로 답해야 한다."],
  answer=4,
  exp="마지막 문장 'do not see a wait only as lost time; use it to notice and learn something new'가 주장입니다. ③은 글과 반대이고, ②는 예시(버스가 적은 이유)를 비튼 오답입니다.")

q(type="글의 요지", orig=22, source=(S, 30), stem="다음 글의 요지로 가장 적절한 것은?",
  passage="""Many people think that sharing another person's feelings helps us get along. Some critics say it can also make a fight worse. Think of two teams at school that blame each other for a bad game. A student may feel every bit of a friend's anger but pay little attention to how the other team feels. The student might even be glad when the other team loses. It can also be tiring to keep sharing other people's pain. Critics suggest trying another way to help. A fair response can start with hearing both sides out. We can listen to what someone needs and think carefully about what would be fair to both sides. We can care about someone and help them even when we do not feel exactly what they feel.""",
  choices=["친구의 감정을 깊이 느낄수록 좋은 친구가 될 수 있다.","팀 경기에서는 우리 팀을 끝까지 응원해야 한다.","다른 사람의 고통을 나누면 피로가 줄어든다.","남의 감정을 똑같이 느낄 수 없다면 돕지 않는 것이 좋다.","다툼을 해결하려면 감정을 함께 느끼기보다 양쪽 이야기를 듣고 공정하게 판단해야 한다."],
  answer=5,
  exp="'A fair response can start with hearing both sides out.'과 이어지는 문장이 요지입니다. ④는 마지막 문장(똑같이 느끼지 못해도 도울 수 있다)과 반대입니다.")

q(type="글의 주제", orig=23, source=(S, 22), stem="다음 글의 주제로 가장 적절한 것은?",
  passage="""A new machine can change work in two ways at the same time. Think of a shop in your town that puts in machines so shoppers can pay on their own. The store may need fewer people to take payments. But it still needs people to show shoppers how to use the machines and to fix them when they break. If the store can serve more shoppers, it may also need more workers to put food on the shelves. In the past, some people worried that machines would leave too little work for humans. They saw how easily a machine could replace certain tasks, but they missed how much new work a machine might help create. The future of work depends on how these two changes act together.""",
  choices=["the two different effects of machines on human work","why shoppers like to pay on their own","the history of shops in small towns","how to fix machines that break easily","reasons why machines will take all our jobs"],
  answer=1,
  exp="기계는 어떤 일은 대신하지만 새로운 일도 만들어 낸다는 '두 가지 효과'를 다룬 글입니다. ⑤는 글이 바로잡는 과거의 걱정을 그대로 옮긴 오답입니다.")

q(type="글의 제목", orig=24, source=(S, 31), stem="다음 글의 제목으로 가장 적절한 것은?",
  passage="""Think about a day when you go somewhere new. At home, you know what most of the day will be like. In a new place, you look around more because you do not know what will happen next. Time may even seem to pass more slowly. A surprise can also make a happy moment feel even better. Imagine meeting a good friend by chance on a walk. That meeting might be more fun than one you planned. Good news or a gift can feel extra special when it comes as a surprise. A film can be fun when the story takes a turn you did not expect. We like knowing what to expect in many parts of life, yet an event we could not predict can make us feel more awake.""",
  choices=["Plan Every Day Carefully","Why Time Moves So Fast","The Unexpected Makes Life Brighter","How to Choose a Good Film","Gifts Are Better Than Good News"],
  answer=3,
  exp="예상하지 못한 일(새로운 장소, 우연한 만남, 깜짝 선물)이 우리를 더 깨어 있게 하고 기쁨을 키운다는 글입니다. ①은 글의 방향과 반대이고, ②는 '시간이 더 느리게 느껴진다'는 내용과 어긋납니다.")

q(type="도표 이해", orig=25, stem="다음 도표의 내용과 일치하지 않는 것은?",
  chart={"title": "How Many Hours Students Sleep on School Days", "unit": "%", "series": ["Middle school", "High school"],
         "rows": [["Less than 6", 10, 30], ["6 to 7", 25, 40], ["7 to 8", 40, 20], ["More than 8", 25, 10]]},
  passage="""The above chart shows how many hours middle school and high school students sleep on school days. {1|Among middle school students, 7 to 8 hours was the most common answer.} {2|Among high school students, 6 to 7 hours was the most common answer.} {3|The percent of high school students who slept less than 6 hours was three times as high as that of middle school students.} {4|More middle school students than high school students slept more than 8 hours.} {5|The percent of middle school students who slept 6 to 7 hours was higher than that of high school students.}""",
  choices=["①", "②", "③", "④", "⑤"], answer=5,
  exp="6~7시간 자는 학생은 중학생 25%, 고등학생 40%이므로 중학생이 더 높다는 ⑤는 틀립니다. ③ 30%는 10%의 세 배이므로 맞습니다.")

q(type="내용 불일치", orig=26, stem="Galileo에 관한 다음 글의 내용과 일치하지 않는 것은?",
  passage="""Galileo was born in 1564 in a city in Europe. He first studied medicine at university, but he soon became more interested in mathematics. Later, he taught mathematics and did many experiments about how things fall. In 1609, he heard about a new tool for seeing far away and made his own telescopes, which were even better. With it, he saw mountains on the Moon and four small moons going around Jupiter. His work supported the idea that the Earth moves around the Sun. Many powerful people did not like this idea. In his later years, he was not allowed to leave his home. He died in 1642.""",
  choices=["1564년에 유럽의 한 도시에서 태어났다.","대학에서 처음부터 수학을 공부했다.","물체가 떨어지는 방식에 관한 실험을 했다.","망원경으로 목성 주위를 도는 작은 위성 네 개를 보았다.","말년에는 집을 떠나는 것이 허락되지 않았다."],
  answer=2,
  exp="'He first studied medicine at university, but he soon became more interested in mathematics.'라고 했으므로 처음에는 의학을 공부했습니다.")

q(type="안내문 일치", orig=28, stem="Summer Reading Challenge에 관한 다음 안내문의 내용과 일치하는 것은?",
  notice={"title": "Summer Reading Challenge",
          "lead": "Read 10 books this summer and win a prize!",
          "items": [["Who", "Students from 7 to 13 years old"],
                    ["When", "July 1 – July 31"],
                    ["How to Join", ["Get a reading card at the front desk of Green Hill Library.", "Write the title of each book you finish on your card."]],
                    ["Prize", "Everyone who reads 10 books will get a free book."],
                    ["Notes", ["Books you read on a screen also count.", "Bring your card back to the library by July 31."]]]},
  passage="",
  choices=["14세 학생도 참가할 수 있다.","8월 한 달 동안 진행된다.","독서 카드는 온라인으로 받을 수 있다.","책 10권을 읽으면 책 한 권을 무료로 받는다.","화면으로 읽은 책은 인정되지 않는다."],
  answer=4,
  exp="Prize의 'Everyone who reads 10 books will get a free book.'과 일치합니다. ① 7~13세 ② 7월 한 달 ③ 도서관 안내 데스크에서 받음 ⑤ 화면으로 읽은 책도 인정됩니다.")

q(type="어법", orig=29, source=(S, 29), stem="다음 글의 밑줄 친 부분 중, 어법상 틀린 것은?",
  passage="""People use changes in the world to tell how much time {1|have} passed. They may watch the sun or look at the moon. What they watch {2|depends} on what they can see and what matters to them. Think of farmers in parts of Europe long ago. They could easily tell when the seasons changed. They needed to know when {3|to plant} seeds and when to pick their crops. A calendar based on the sun helped them {4|keep} track of the year. For many people who moved from place to place, the seasons did not guide daily life in the same way. The changing shape of the moon offered another way {5|to count} time.""",
  choices=["①", "②", "③", "④", "⑤"], answer=1,
  exp="① 주어 how much time은 셀 수 없는 단수이므로 has가 되어야 합니다. ② 주어 What they watch(명사절)는 단수이므로 depends, ③ when + to부정사, ④ help + 목적어 + 동사원형, ⑤ way를 꾸미는 to부정사가 맞습니다.")

q(type="어휘", orig=30, source=(S, 32), stem="다음 글의 밑줄 친 부분 중, 문맥상 낱말의 쓰임이 적절하지 않은 것은?",
  passage="""Think of a place that sells fruit. The seller may think most people want apples. But if customers buy pears and leave the apples on the table, their choices {1|show} what they want. The seller learns from what people do. Buyers learn, too. If fruit costs more one week, they may choose something {2|else}. In a market with many buyers and sellers, changes in what people buy can carry {3|information}. A seller can stop offering things that bring in too {4|little} money and start making something else. A seller who loves a product may find it hard to believe that few people want it. But a table full of goods left at the end of the day can make that fact {5|easy} to ignore.""",
  choices=["①", "②", "③", "④", "⑤"], answer=5,
  exp="팔리지 않고 남은 물건이 가득한 진열대는 '사람들이 원하지 않는다'는 사실을 무시하기 '어렵게(hard)' 만듭니다. 바로 앞 문장의 'may find it hard to believe'와 대조되는 흐름입니다.")

q(type="빈칸 추론 (낱말)", orig=31, source=(S, 34), stem="다음 빈칸에 들어갈 말로 가장 적절한 것을 고르시오.",
  passage="""Imagine a picture of a child running through water. The child could be playing in the rain or trying to get home before a storm. There are many ways to read the same picture. Now imagine seeing the line Make Every Day an Adventure under it. Those few words make the scene feel like outdoor fun. If the line were Stay Dry on Your Way Home, we might think instead about the need for a raincoat. The picture has not changed, but the <<>> guide what we think it means. Ads often use a short line to guide a person who looks at a photo. It can make one meaning stand out and make other meanings less likely to come to mind.""",
  choices=["colors","words","child","rain","photo"],
  answer=2,
  exp="같은 사진이라도 그 아래 붙은 '말(words)'에 따라 즐거운 모험이 되기도, 비를 피해야 하는 상황이 되기도 합니다. ①·④·⑤는 사진 속 요소로, 그림은 바뀌지 않았다고 했습니다.")

q(type="빈칸 추론 (구)", orig=32, source=(S, 23), stem="다음 빈칸에 들어갈 말로 가장 적절한 것을 고르시오.",
  passage="""Solar panels turn sunlight into electricity. If we put a panel high above Earth, it can get strong sunlight. That sounds like a good way to get much more power from each panel. But panels are cheap enough that we can put more of them on the ground. Even if rocket trips get much cheaper, we still have to look after the panels once they are in space. Tiny bits of old spacecraft can hit the glass, and if a panel breaks, a robot may have to fix it. On the ground, a teenager can clean a panel with a cloth. Putting a panel in space may help it collect more energy, but that gain comes with extra costs. We have to count the cost of <<>> as well as the cost of putting them up.""",
  choices=["making the panels bigger","buying the glass","keeping the panels working","sending people to the ground","collecting more sunlight"],
  answer=3,
  exp="우주 태양광 패널은 설치 비용뿐 아니라 부딪힘·고장 때문에 '계속 작동하게 유지하는 비용'까지 따져야 한다는 글입니다. ⑤는 우주에 두는 장점이므로 비용과 맞지 않습니다.")

q(type="무관한 문장", orig=35, source=(S, 39), stem="다음 글에서 전체 흐름과 관계 없는 문장은?",
  passage="""Fold a sheet of paper and press along the fold. When you open the sheet, a line stays where you pressed it. {1|Paper is made of tiny fibers, and some of them break where the paper bends the most.} {2|Enough of them stay in one piece, so the paper does not fall apart.} {3|That is why a folded sheet can keep its shape while still being strong enough to handle.} {4|Many people today choose to read on screens instead of paper to save trees.} {5|Some sheets of plastic, however, spring back when you bend them.} Paper is useful because it can keep a fold and still be strong enough to hold a shape.""",
  choices=["①", "②", "③", "④", "⑤"], answer=4,
  exp="글은 종이가 접힌 모양을 유지하는 이유(섬유 구조)에 관한 내용입니다. ④는 나무를 아끼려고 화면으로 읽는다는 이야기로 paper라는 단어만 같고 흐름에서 벗어납니다.")

q(type="글의 순서", orig=36, source=(S, 38), stem="주어진 글 다음에 이어질 글의 순서로 가장 적절한 것을 고르시오.",
  given="Think of two people who buy wheat. A baker buys it to make bread.",
  parts=[["A", "Another person might buy the same wheat without any plan to use it. Suppose this person hears that there may be little rain in places that grow wheat."],
         ["B", "If the guess is right, the buyer earns money. If the price falls, the buyer can lose money."],
         ["C", "Less rain could mean a smaller crop. Then wheat might become harder to find, and its price could go up. The buyer hopes to sell it later for more money than it cost."]],
  passage="",
  choices=["(A) − (C) − (B)", "(B) − (A) − (C)", "(B) − (C) − (A)", "(C) − (A) − (B)", "(C) − (B) − (A)"], answer=1,
  exp="빵을 만들려는 제빵사 뒤에 (A) 'Another person'이 쓰지 않을 밀을 사는 사람을 소개하고, (C)는 (A)의 '비가 적을 수 있다'를 이어받아 값이 오르리라 기대하는 내용, (B)의 'the guess'는 (C)의 기대를 가리킵니다.")

q(type="문장 삽입", orig=38, source=(S, 40), stem="글의 흐름으로 보아, 주어진 문장이 들어가기에 가장 적절한 곳을 고르시오.",
  given="She is likely to pick up a lost kitten that is crying, even if it belongs to another mother.",
  passage="""A mother cat can tell her own kittens from other kittens by smell. [[1]] If two groups of kittens are mixed together, she can pick out the ones that belong to her. [[2]] But what happens when kittens wander away from a nest and start to cry? [[3]] We might expect the mother to bring back her own kittens first. [[4]] One reason may be that the sound is hard for her to ignore. [[5]] Also, a loud cry out in the open can draw the attention of an animal that hunts kittens, so picking up the crying kitten can protect the others.""",
  choices=["①", "②", "③", "④", "⑤"], answer=4,
  exp="④ 앞은 '어미가 자기 새끼부터 데려올 것이라 예상할 수 있다'이고, 주어진 문장은 그 예상과 달리 '다른 어미의 새끼라도 우는 새끼를 데려온다'는 내용입니다. ④ 뒤의 'One reason'은 그 행동의 이유를 설명합니다.")

q(type="요약문 완성", orig=40, source=(S, 24), stem="다음 글의 내용을 한 문장으로 요약하고자 한다. 빈칸 (A), (B)에 들어갈 말로 가장 적절한 것은?",
  passage="""Think of two runners who finish a race very close together. The clock can show a tiny difference, even when the runners seem equally fast. People still like to put things into groups with clear names. A school program might take students who score 70 and turn away those who score 69. The scores are only one point apart, but the rule gives the two students very different chances. The label can affect how they are treated and what chances they get over time. The line on the chart looks clear on paper, and that can make us forget that people near it may have much in common. When a rule has a large effect on a person's life, it helps to ask what the small gap in scores really tells us.""",
  summary="A clear line between groups can give people with nearly the same scores very <<(A)>> chances, so we should ask what a <<(B)>> gap in scores really means.",
  choices=["equal … large","equal … small","different … small","different … large","fair … long"],
  choicesAB=[["equal", "large"], ["equal", "small"], ["different", "small"], ["different", "large"], ["fair", "long"]],
  answer=3,
  exp="점수가 1점 차이인데도 선 하나로 '매우 다른(different)' 기회를 얻게 되므로, '작은(small)' 점수 차이가 정말 무엇을 말하는지 따져 보아야 한다는 글입니다.")

R.finish(["gate", "traffic", "crossing", "accident", "serious", "lonely", "join", "reply", "waste", "notice", "fresh", "critic", "blame", "anger", "tiring", "fair", "payment", "replace", "task", "create", "predict", "surprise", "awake", "mathematics", "medicine", "experiment", "telescopes", "support", "allow", "challenge", "title", "season", "calendar", "crop", "track", "customer", "market", "information", "ignore", "storm", "adventure", "scene", "solar", "electricity", "cost", "fold", "fiber", "bend", "wheat", "baker", "earn", "kitten", "smell", "nest", "label", "gap", "score", "chance"],
         mean={"crossing": "횡단보도, 건너는 곳", "traffic": "교통", "telescopes": "망원경(들)", "join": "함께하다, 참여하다", "reply": "답하다", "critic": "비판하는 사람, 비평가", "blame": "탓하다", "anger": "분노", "tiring": "피곤하게 하는", "payment": "지불, 계산", "predict": "예측하다", "awake": "깨어 있는", "allow": "허락하다", "calendar": "달력", "track": "(keep track of) ~을 계속 파악하다", "solar": "태양의", "electricity": "전기", "fold": "접다; 접힌 자국", "fiber": "섬유", "bend": "구부러지다", "wheat": "밀", "baker": "제빵사", "kitten": "새끼 고양이", "smell": "냄새", "nest": "보금자리, 둥지", "label": "꼬리표, 이름표", "score": "점수", "storm": "폭풍", "scene": "장면", "season": "계절", "waste": "낭비", "fresh": "새로운, 신선한", "challenge": "도전 (과제)", "support": "뒷받침하다, 지지하다"})
