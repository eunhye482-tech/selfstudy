# -*- coding: utf-8 -*-
# 초급 모의고사 9회 — 원본: 2024 고2 10월(2024-2-10) 지문 12개 + 새 지문 5개
import sys; sys.path.insert(0, '/home/user/work/rounds')
from lib import Round
R = Round(9, allow=['William', 'Stratford', 'Globe', 'Sora'])
q = R.q
S = '2024-2-10'

q(type="글의 목적", orig=18, stem="다음 글의 목적으로 가장 적절한 것은?",
  passage="""To All Neighbors,
Green Hill Park is a place where our children play and our families walk every day. After the summer, the park is full of trash. Plastic bags are caught in the trees, and bottles lie on the grass near the river. We cannot wait for someone else to fix this problem. On Saturday, November 14, from 9:00 to 12:00, our community will clean the park together. We are asking you to join us. Please meet us at the main gate and bring a hat and some water. Bags will be provided. Even one hour of your time can make a big difference.
Best wishes,
Green Hill Community Group""",
  choices=["공원 이용 규칙이 바뀌었음을 알리려고","새로 생긴 공원의 개장을 축하하려고","공원 청소 활동에 함께해 달라고 요청하려고","공원에 쓰레기를 버린 사람들에게 항의하려고","공원 시설의 수리를 시청에 요청하려고"],
  answer=3,
  exp="'We are asking you to join us.'가 핵심입니다. 쓰레기 문제는 청소를 하게 된 배경이고, ④처럼 누군가에게 항의하는 글이 아닙니다.")

q(type="심경 변화", orig=19, stem="다음 글에 드러난 Sora의 심경 변화로 가장 적절한 것은?",
  passage="""Sora folded a paper airplane for the science class contest. She held it high and let it go, but it hit the floor after only a second. She folded the wings again and tried once more. Again, it fell to the floor. "Why doesn't it work?" she said, and she almost gave up. Then her teacher pointed to the front of the airplane. "Maybe it needs a little more weight here." Sora added a small piece of paper to the front and let it go again. This time the airplane moved smoothly through the air all the way across the classroom. Her classmates looked at her in surprise. "You made that?" one of them asked. Sora picked up her airplane and smiled. "Yes! I made it without any help!\"""",
  choices=["calm → nervous","happy → lonely","excited → bored","frustrated → proud","relieved → worried"],
  answer=4,
  exp="종이비행기가 계속 떨어지자 'Why doesn't it work?'라며 거의 포기하려는 모습에서 답답함(frustrated)이, 직접 만든 비행기가 교실을 가로질러 날자 'I made it without any help!'라고 말하는 데서 자랑스러움(proud)이 드러납니다.")

q(type="필자의 주장", orig=20, source=(S, 35), stem="다음 글에서 필자가 주장하는 바로 가장 적절한 것은?",
  passage="""A new path can help many people enjoy the river. But if everyone tries to use it at once, it can become so crowded that the benefit disappears. Imagine a town opening a new path along a river. At first, people can walk there without getting in one another's way. Soon more people hear about the path and decide to go there. At busy times, walkers have very little room to move. Some people step off the path and damage the plants along its edges. If many people do that every day, the area becomes less pleasant for everyone. One walker alone cannot repair the whole path or solve the problem. So when we use a shared place, we should think about how our own choices, added together with many others, affect everyone.""",
  choices=["새 산책로는 가능한 한 많이 만들어야 한다.","공유 공간을 쓸 때 내 선택이 모두에게 미치는 영향을 생각해야 한다.","길이 붐빌 때는 길 밖으로 걸어야 한다.","망가진 산책로는 즉시 닫아야 한다.","개인의 문제는 각자 스스로 해결해야 한다."],
  answer=2,
  exp="마지막 문장 'we should think about how our own choices ... affect everyone'이 주장입니다. ③은 글에서 문제로 지적한 행동이고, ④는 글이 주장하지 않은 극단적 해결책입니다.")

q(type="글의 요지", orig=22, source=(S, 31), stem="다음 글의 요지로 가장 적절한 것은?",
  passage="""A good project idea can be difficult to carry out if you do not know what it needs. Imagine a student who wants to compare how plants grow in different places. The student needs pots, plants, a place to put them, and enough days to watch them grow. Before making a final plan, the student can check whether the school has those things. A teacher can help the student choose a way to measure growth. If there is no place for a large group of plants, a smaller test may still answer part of the question. Changing the question is not a sign of failure. It is a thoughtful choice. When you check your tools, time, money, and help first, your plan becomes stronger and easier to carry out.""",
  choices=["과학 프로젝트는 큰 규모로 해야 의미가 있다.","계획을 바꾸는 것은 프로젝트가 실패했다는 뜻이다.","식물의 성장은 장소에 따라 크게 달라진다.","프로젝트는 다른 사람의 도움 없이 해야 한다.","필요한 도구·시간·도움을 먼저 확인하면 더 나은 계획을 세울 수 있다."],
  answer=5,
  exp="마지막 문장이 요지입니다. ②는 'Changing the question is not a sign of failure'와 반대이고, ③은 예시 속 실험 주제일 뿐입니다.")

q(type="글의 주제", orig=23, source=(S, 34), stem="다음 글의 주제로 가장 적절한 것은?",
  passage="""One candle can light up a dark room, but one more candle may make little difference in a room full of candles. Why? Imagine two short lines on a piece of paper. One is two millimeters long and the other is three. You can see the difference easily. Now imagine two lines that are both almost half a meter long. If they differ by one millimeter, that same difference is hard to see. The change is the same, but it is a much smaller part of a long line. Sound works in the same way. A little extra sound stands out in a quiet room, but in a loud room the increase must be larger for you to notice it. To know whether a change will stand out, look at what was already there.""",
  choices=["how the starting amount affects whether we notice a change","why candles give more light than a lamp","ways to measure short lines correctly","the danger of loud sounds in a small room","why small changes are always easy to see"],
  answer=1,
  exp="같은 크기의 변화라도 처음에 있던 양(starting amount)에 따라 알아차리기 쉬운 정도가 다르다는 글입니다. ⑤는 글과 반대이고, ②·③·④는 예시의 낱말을 빌린 함정입니다.")

q(type="글의 제목", orig=24, source=(S, 24), stem="다음 글의 제목으로 가장 적절한 것은?",
  passage="""Your phone can work just as well today as it did yesterday. It can still make calls and run the apps you use. But when a new model comes out, an ad can make your old phone look too old to use. The ad shows what the newer model can do, and you begin to notice the things your phone does not have. The things it can still do have not changed. When you see other people get the new phone, keeping the old one may feel like falling behind. So you might spend money on a new phone before asking whether it will really help you. The same thing can happen with a television or a fridge. A new feature can be useful, but its arrival does not mean that your old device has stopped working.""",
  choices=["How to Choose the Best Phone Ad","Old Phones Are Always Better","When a Want Starts to Look Like a Need","Why Phones Break So Easily","Save Money by Sharing Devices"],
  answer=3,
  exp="잘 작동하는 물건도 광고와 주변 사람 때문에 '바꿔야 할 것(need)'처럼 느껴진다는 글입니다. ②는 '항상'이라는 지나친 일반화이고, ④는 'stopped working'에서 빌린 함정입니다.")

q(type="도표 이해", orig=25, stem="다음 도표의 내용과 일치하지 않는 것은?",
  chart={"title": "Favorite Animals of Students and Teachers", "unit": "%", "series": ["Students", "Teachers"],
         "rows": [["Dog", 40, 35], ["Cat", 25, 30], ["Fish", 15, 20], ["Bird", 12, 5], ["Rabbit", 8, 10]]},
  passage="""The above chart shows the favorite animals of students and teachers at one school. {1|Among students, the dog was the most popular animal.} {2|Among teachers, the cat was more popular than the fish.} {3|The percent of students who chose the bird was more than twice that of teachers.} {4|The fish was chosen by a higher percent of teachers than students.} {5|The rabbit was the least popular animal among both students and teachers.}""",
  choices=["①", "②", "③", "④", "⑤"], answer=5,
  exp="토끼는 학생들 사이에서는 가장 낮지만(8%), 교사들 사이에서 가장 낮은 것은 새(5%)입니다. ③ 12%는 5%의 두 배가 넘으므로 맞습니다.")

q(type="내용 불일치", orig=26, stem="William Shakespeare에 관한 다음 글의 내용과 일치하지 않는 것은?",
  passage="""William Shakespeare was born in 1564 in Stratford, a small town in England. When he was 18 years old, he married, and later he had three children. As a young man, he left his family in Stratford and moved to London alone. There he worked as an actor and began to write plays. He wrote about 37 plays and more than 150 poems. Many of his plays were shown at a theater called the Globe. Shakespeare also gave the English language many new words and expressions that people still use today. Later in his life, he went back to Stratford, and he died there in 1616.""",
  choices=["1564년 영국의 작은 마을에서 태어났다.","가족과 함께 London으로 이사했다.","London에서 배우로 일했다.","150편이 넘는 시를 썼다.","말년에 Stratford로 돌아갔다."],
  answer=2,
  exp="'he left his family in Stratford and moved to London alone'이라고 했으므로 가족을 두고 혼자 갔습니다. 동반 여부를 바꾼 오답입니다.")

q(type="안내문 일치", orig=28, stem="Green Hill Music Night에 관한 다음 안내문의 내용과 일치하는 것은?",
  notice={"title": "Green Hill Music Night",
          "lead": "Come and enjoy music with your neighbors!",
          "items": [["When", "Saturday, July 18, 18:00 – 20:00"],
                    ["Where", "Green Hill Park, Main Stage"],
                    ["Program", ["Students will sing songs and play instruments.", "Each team can play for up to 5 minutes."]],
                    ["Tickets", "Free for everyone"],
                    ["Notes", ["In case of rain, the event will move to the school hall.", "Please bring your own chair."]]]},
  passage="",
  choices=["토요일 저녁에 열린다.","원래 장소는 학교 강당이다.","각 팀은 10분까지 공연할 수 있다.","입장료를 내야 한다.","의자가 제공된다."],
  answer=1,
  exp="When의 'Saturday, July 18, 18:00 – 20:00'과 일치합니다. ② 원래 장소는 공원 무대이고 비가 오면 강당 ③ 5분까지 ④ 무료 ⑤ 의자는 직접 가져와야 합니다.")

q(type="어법", orig=29, source=(S, 36), stem="다음 글의 밑줄 친 부분 중, 어법상 틀린 것은?",
  passage="""You can know who someone is even when you see their face in a different light. Your brain does not need {1|to keep} a perfect picture of every time you saw them. Imagine seeing a friend across a room in the afternoon. The next day you see the same friend from the side on a cloudy street. The light and the view have changed, but you can still tell who it {2|is}. You do not have to find a picture in your mind {3|that} matches every shadow. Instead, the brain keeps a pattern that works for more than one view. This pattern leaves out many things the eyes {4|seeing} at a specific moment. Still, the details it keeps are enough for the job of {5|knowing} who is there. Keeping every detail would take much more work.""",
  choices=["①", "②", "③", "④", "⑤"], answer=4,
  exp="④ 'the eyes ___ at a specific moment'는 앞의 things를 꾸미는 관계절의 동사 자리이므로 saw가 되어야 합니다. ① need to부정사 ② 간접의문문 who it is ③ 주격 관계대명사 that ⑤ 전치사 of 뒤 동명사가 맞습니다.")

q(type="어휘", orig=30, source=(S, 30), stem="다음 글의 밑줄 친 부분 중, 문맥상 낱말의 쓰임이 적절하지 않은 것은?",
  passage="""Birds do not all raise their young at the same time of year. In colder places, there may be only a {1|short} time when plenty of food is available. A change in the length of the day can come before that supply of food. Birds that respond to it can have young ready to feed when food is {2|plentiful}. Outside the breeding season, parts of the body used for breeding become smaller. This helps a flying bird carry {3|more} weight when those parts are not needed. In deserts, rain may bring food after a long {4|dry} period, and some birds begin to breed soon after that change. In this way, a bird's breeding time {5|fits} the time when food becomes available where it lives.""",
  choices=["①", "②", "③", "④", "⑤"], answer=3,
  exp="번식기가 아닐 때 번식에 쓰이는 몸의 부분이 작아지므로, 나는 새는 '더 적은(less)' 무게를 지니게 됩니다. 'become smaller'가 단서입니다.")

q(type="빈칸 추론 (낱말)", orig=31, source=(S, 21), stem="다음 빈칸에 들어갈 말로 가장 적절한 것을 고르시오.",
  passage="""If a friend gives you a gift, you can be glad to receive it. But one kind act does not always tell you what the friend is like. Think of a friend who rarely shares what they have. One day the friend gives you a gift that you really like. You can feel pleased and say thank you honestly. Now think of another friend who has spent years noticing what others need and offering help. This friend's <<>> of kind acts tells you much more about how they are likely to act next time. Being kind once and becoming a kind person are different things. A person can build a habit by doing something good again and again. Being generous is about more than what someone does on one special day.""",
  choices=["gift","pattern","secret","thanks","dream"],
  answer=2,
  exp="한 번의 친절이 아니라 여러 해 동안 반복된 친절한 행동의 '패턴(pattern)'이 그 사람을 더 잘 보여 준다는 글입니다. ①은 앞에 나온 낱말을 빌린 함정입니다.")

q(type="빈칸 추론 (구)", orig=32, source=(S, 40), stem="다음 빈칸에 들어갈 말로 가장 적절한 것을 고르시오.",
  passage="""Two shapes can be cut from the same piece of colored card and still look different to people. In one study, researchers cut an apple shape and a bell shape out of the same red-orange card. They put each shape against a background that could be made more or less red. Then they asked people to choose a background that looked like the same color as each shape. An apple often makes people think of red, but a bell does not. People chose a redder background for the apple. The color of the card did not change from one shape to the next. What changed was the idea each shape suggested. The study shows that <<>>.""",
  choices=["people cannot see the color red well","bells are usually red and orange","the card changed color under the light","backgrounds are more important than shapes","what we expect can affect the color we see"],
  answer=5,
  exp="같은 색 종이인데도 사과 모양은 더 빨갛게 보였으므로, 우리가 '기대하는 것'이 보이는 색에 영향을 준다는 결론입니다. ③은 'did not change'와 반대입니다.")

q(type="무관한 문장", orig=35, source=(S, 20), stem="다음 글에서 전체 흐름과 관계 없는 문장은?",
  passage="""Math can help us make a choice about a problem in our town or school. {1|Imagine a school deciding where to put a new water fountain.} {2|Students can count how many people pass through different parts of the school.} {3|They can also measure how far people have to walk to reach a fountain.} {4|Drinking enough water is important for students' health.} {5|Then they can use the numbers to explain why they chose one place over another.} In this way, students learn that math is not just about adding numbers correctly but about making and explaining a choice.""",
  choices=["①", "②", "③", "④", "⑤"], answer=4,
  exp="글은 '수학(숫자)을 이용해 선택하고 설명하기'에 관한 내용입니다. ④는 물(water)이라는 같은 소재를 썼지만 건강에 관한 이야기라 흐름에서 벗어납니다.")

q(type="글의 순서", orig=36, source=(S, 29), stem="주어진 글 다음에 이어질 글의 순서로 가장 적절한 것을 고르시오.",
  given="An animal cannot tell a researcher in words whether it liked an experience. But it may show something through the place it chooses to return to.",
  parts=[["A", "Imagine two places that are easy for an animal to tell apart. First, a researcher observes how much time the animal spends in each place."],
         ["B", "If it spends more time where it found food, this change may show that the food mattered to it. In this way, a change in where it stays tells us something about its experience."],
         ["C", "Then, in one place the animal finds food, and in the other nothing special happens. Later, the researcher watches which place the animal chooses when it can enter either one."]],
  passage="",
  choices=["(A) − (C) − (B)", "(B) − (A) − (C)", "(B) − (C) − (A)", "(C) − (A) − (B)", "(C) − (B) − (A)"], answer=1,
  exp="(A) 두 장소와 'First' 관찰, (C) 'Then' 한 곳에서 먹이를 찾고 'Later' 선택을 지켜봄, (B) 'where it found food'로 결과를 해석하는 순서입니다. First → Then → Later 연결어가 단서입니다.")

q(type="문장 삽입", orig=38, source=(S, 32), stem="글의 흐름으로 보아, 주어진 문장이 들어가기에 가장 적절한 곳을 고르시오.",
  given="That choice depends on who will read or hear the story.",
  passage="""A person may sit alone to translate a book, but the work can draw on many other people. [[1]] Think of someone trying to translate a story for a friend. [[2]] One sentence may have a word with more than one meaning, and the translator must decide which one to use. The translator may also choose a different expression for a child than for an adult. [[3]] So the readers of the new work also affect how it is written. [[4]] Earlier translations, dictionaries, and people who know the language well can help, too. [[5]] One person may write the last words on a page, but those words show what the person has learned from others.""",
  choices=["①", "②", "③", "④", "⑤"], answer=3,
  exp="③ 앞에서 아이와 어른에게 다른 표현을 고른다고 했고, 주어진 문장의 'That choice'가 이를 받습니다. ③ 뒤의 'So the readers ... affect'는 그 결론입니다.")

q(type="요약문 완성", orig=40, source=(S, 38), stem="다음 글의 내용을 한 문장으로 요약하고자 한다. 빈칸 (A), (B)에 들어갈 말로 가장 적절한 것은?",
  passage="""A book can give someone a quiet place to think. It can also make the reader angry about something unfair and ready to act. Imagine someone reading a story about a family they have never met. The reader might learn that a problem is more difficult than it first seemed. That can make the reader slower to judge people in the story. It can also make the reader want to help people facing a similar problem. Reading takes time that could be spent with other people, but a story can give people something new to talk about when they meet. Readers who see a life unlike their own may feel closer to people outside their group. What happens next depends on what the book helps a person see.""",
  summary="Reading may seem to be a <<(A)>> activity, but it can help readers understand others and even <<(B)>> for them.",
  choices=["shared … act","quiet … act","quiet … wait","noisy … judge","quick … decide"],
  choicesAB=[["shared", "act"], ["quiet", "act"], ["quiet", "wait"], ["noisy", "judge"], ["quick", "decide"]],
  answer=2,
  exp="책은 혼자 생각하는 '조용한(quiet)' 활동처럼 보이지만, 다른 사람을 이해하고 그들을 위해 '행동하게(act)' 만들 수 있다고 했습니다. ④ judge는 오히려 'slower to judge'라고 했습니다.")

R.finish(["trash", "provide", "community", "airplane", "fold", "wing", "frustrated", "proud", "crowded", "benefit", "damage", "pleasant", "repair", "shared", "carry out", "measure", "growth", "failure", "thoughtful", "candle", "difference", "increase", "notice", "ad", "feature", "device", "popular", "percent", "actor", "poem", "theater", "expression", "instrument", "shadow", "pattern", "detail", "breed", "supply", "available", "desert", "generous", "habit", "honestly", "background", "expect", "fountain", "researcher", "experience", "translate", "judge", "unfair"],
         mean={"trash": "쓰레기", "airplane": "비행기", "fold": "접다", "wing": "날개", "carry out": "수행하다, 실행하다", "breed": "번식하다", "ad": "광고"})
