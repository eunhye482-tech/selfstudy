# -*- coding: utf-8 -*-
# 초급 모의고사 7회 — 원본: 2025 고2 6월(2025-2-06) 지문 12개 + 새 지문 5개
import sys; sys.path.insert(0, '/home/user/work/rounds')
from lib import Round
R = Round(7)
q = R.q
S = '2025-2-06'

q(type="글의 목적", orig=18, stem="다음 글의 목적으로 가장 적절한 것은?",
  passage="""To All Students,
Every day, our kitchen team works hard to make school lunch that is healthy and good. However, we have noticed that many students leave a lot of food on the table. We want to make lunch that you really enjoy. That is why we would like to hear from you. What foods do you like most? What would you like to see on the menu more often? Please write your ideas on a small card and put it in the box next to the lunch room door by the end of this week. We will read every card and use your ideas to plan the menu for next month. Thank you for helping us.
Sincerely,
The School Kitchen Team""",
  choices=["음식을 남기지 말라고 당부하려고","급식실 이용 시간 변경을 알리려고","다음 달 급식 메뉴를 소개하려고","급식 메뉴에 대한 학생들의 의견을 구하려고","급식실 봉사 활동 참여를 요청하려고"],
  answer=4,
  exp="'we would like to hear from you'와 'Please write your ideas on a small card'가 목적입니다. 음식을 많이 남긴다는 내용은 의견을 묻는 이유일 뿐이므로 ①은 오답이고, ③은 '앞으로 정할' 메뉴를 이미 정한 것처럼 바꾼 오답입니다.")

q(type="심경 변화", orig=19, stem="다음 글에 드러난 Mina의 심경 변화로 가장 적절한 것은?",
  passage="""Mina sat in the school hall with her hands together. Today, the winners of the city drawing contest would be named. She had worked on her picture of a garden in spring for a whole month. "There are so many good pictures," she thought. "Maybe mine is not good enough." The third prize went to a student from another school, and then the second prize. Mina looked down at her feet. Then the teacher on the stage said, "And the first prize goes to … Mina Park!" Everyone began to clap. Mina walked up to the stage with a big smile and held the prize high so that her parents could see it.""",
  choices=["worried → proud","bored → curious","excited → disappointed","calm → angry","happy → lonely"],
  answer=1,
  exp="발표를 기다리며 'Maybe mine is not good enough', 'looked down at her feet'에서 걱정(worried)이, 1등으로 불린 뒤 'held the prize high so that her parents could see it'에서 자랑스러움(proud)이 드러납니다.")

q(type="필자의 주장", orig=20, source=(S, 20), stem="다음 글에서 필자가 주장하는 바로 가장 적절한 것은?",
  passage="""Imagine that you want to make a cup of tea. You put some tea leaves in a small bag and drop it into hot water. If the bag has no holes, the water cannot reach the leaves, and the water will not become tea. A good tea bag lets water move in and out. In the same way, people need to be open to others. Think about a school team that is getting ready for a game. If the leader never listens to the other players, the team may have trouble. One player may know a better way to play, but the leader will never hear the idea. We cannot grow well if we build a wall around ourselves. To make a real difference, we must let other people into our lives and work with them.""",
  choices=["차를 마실 때는 좋은 재료를 골라야 한다.","다른 사람에게 마음을 열고 함께 일해야 한다.","팀의 지도자는 혼자 결정을 내릴 줄 알아야 한다.","새로운 것을 배우려면 혼자 생각할 시간이 필요하다.","경기에서 이기려면 연습 시간을 늘려야 한다."],
  answer=2,
  exp="'people need to be open to others'와 마지막 문장 'we must let other people into our lives and work with them'이 주장입니다. 차 이야기는 비유일 뿐이므로 ①은 오답입니다.")

q(type="글의 요지", orig=22, source=(S, 21), stem="다음 글의 요지로 가장 적절한 것은?",
  passage="""Two friends, Mina and Tom, each get some money for their birthdays. Mina gets ten dollars and feels very happy because she wanted a new book that costs eight dollars. Tom gets fifty dollars, but he feels sad because he wanted a bike that costs much more. Tom has more money than Mina, yet he is less happy. We often think that having more things will make us happier. But our feelings also depend on what we want. A person who has a small home may love it because it gives the family everything they need. Another person may live in a big house and still wish for a bigger one. Being happy is not simply about getting more. It is also about how much we want and how we feel about what we already have.""",
  choices=["돈을 많이 가질수록 더 행복해진다.","생일 선물로는 돈보다 물건이 낫다.","행복은 가진 것의 양뿐 아니라 원하는 것과의 관계에 달려 있다.","큰 집에 사는 사람은 작은 집에 사는 사람보다 걱정이 많다.","원하는 것을 얻으려면 돈을 모아야 한다."],
  answer=3,
  exp="'our feelings also depend on what we want'와 마지막 두 문장이 요지입니다. ①은 글이 반박하는 생각이고, ④는 예시를 지나치게 일반화한 오답입니다.")

q(type="글의 주제", orig=23, source=(S, 22), stem="다음 글의 주제로 가장 적절한 것은?",
  passage="""When you walk past a food shop, you may see a picture of a hot meal. The owner hopes that the picture will bring you inside. A flower faces a similar problem, but it cannot put a sign beside the road. It has food for small visitors, such as bees and butterflies. How can it tell them where to find that food? One answer is smell. A flower sends a sweet smell into the air, and an insect can follow it even when it cannot see the flower clearly. When the insect arrives, some tiny grains of pollen may stick to its body. The insect can carry them to another flower, helping the plant make seeds. The smell of a flower is a way for a plant to reach the animals that it needs.""",
  choices=["why people enjoy the smell of flowers","how shops use pictures to bring in customers","the reasons why bees are disappearing","how to grow flowers in a small garden","how flowers use smell to invite helpful insects"],
  answer=5,
  exp="꽃은 향기로 벌과 나비를 불러 먹이를 주고, 그 대신 꽃가루를 옮기게 한다는 글입니다. ②는 도입부의 비유(가게 사진)만 옮긴 오답이고, ①은 사람 입장으로 바꾼 오답입니다.")

q(type="글의 제목", orig=24, source=(S, 33), stem="다음 글의 제목으로 가장 적절한 것은?",
  passage="""A baby sea turtle comes out of its egg on a beach at night. It needs to reach the sea quickly. Long ago, the land was dark, but the water often looked bright because of the moon and stars. A baby turtle could move toward the light and find the ocean. Today, however, many beaches have houses, roads, and hotels nearby. Electric lights from these buildings may be brighter than the light over the sea. A young turtle may follow the wrong light and move away from the water. Its old rule worked well in the world in which its ancestors lived. The world around it has changed, but the rule has not changed with it.""",
  choices=["When an Old Rule Meets a New World","How Turtles Learn to Swim","Why Hotels Need More Lights","How to Build a House by the Sea","The Moon Is Brighter Than the Sun"],
  answer=1,
  exp="옛날에는 잘 맞던 '빛을 따라가는 규칙'이 불빛 많은 오늘날에는 위험해졌다는 글입니다. ①이 이를 잘 담습니다. ②·⑤는 글에 없는 내용입니다.")

q(type="도표 이해", orig=25, stem="다음 도표의 내용과 일치하지 않는 것은?",
  chart={"title": "Favorite School Subjects of Students", "unit": "%", "series": ["Grade 1", "Grade 3"],
         "rows": [["Math", 30, 20], ["English", 25, 35], ["Science", 20, 30], ["Music", 25, 15]]},
  passage="""The above chart shows the favorite school subjects of students in Grade 1 and Grade 3 at one school. {1|In Grade 1, math was the most popular subject.} {2|In Grade 3, science was the most popular subject.} {3|English was more popular in Grade 3 than in Grade 1.} {4|The percent of students who chose music was higher in Grade 1 than in Grade 3.} {5|In Grade 3, the percent of students who chose English was more than twice that of students who chose music.}""",
  choices=["①", "②", "③", "④", "⑤"], answer=2,
  exp="3학년에서 가장 인기 있는 과목은 과학(30%)이 아니라 영어(35%)입니다. ⑤ 35%는 15%의 두 배(30%)보다 크므로 맞습니다.")

q(type="내용 불일치", orig=26, stem="Mozart에 관한 다음 글의 내용과 일치하지 않는 것은?",
  passage="""Mozart was born in 1756 in a small city in Europe. He began to play the piano at the age of three, and he wrote his first piece of music when he was only five. As a child, he traveled across Europe with his father and sister and played for kings and other powerful people. When he grew up, he moved to a big city to work as a musician. During his short life, he wrote more than 600 works, including songs, music for the piano, and music for large groups of players. He died in 1791 when he was only 35 years old. Today, his music is still played all over the world.""",
  choices=["세 살에 피아노를 치기 시작했다.","다섯 살에 처음으로 곡을 썼다.","어린 시절 아버지, 누나와 함께 유럽을 여행했다.","어른이 되어서도 고향에서만 음악 활동을 했다.","600곡이 넘는 작품을 남겼다."],
  answer=4,
  exp="'When he grew up, he moved to a big city to work as a musician.'이라고 했으므로 고향에서만 활동한 것이 아닙니다.")

q(type="안내문 일치", orig=28, stem="Green Hill Market Day에 관한 다음 안내문의 내용과 일치하는 것은?",
  notice={"title": "Green Hill Market Day",
          "lead": "Sell what you do not need and help animals!",
          "items": [["When", "Saturday, June 13, 10:00 – 15:00"],
                    ["Where", "Green Hill Middle School, Main Hall"],
                    ["What You Can Sell", ["Used books, clothes, and games in good condition", "Things you made by hand"]],
                    ["Table Cost", "$3 for each table"],
                    ["Notes", ["All the table money will go to a local animal shelter.", "Sign up at the school office by June 5.", "You may not sell food."]]]},
  passage="",
  choices=["일요일에 열린다.","학교 운동장에서 진행된다.","직접 만든 물건도 팔 수 있다.","테이블 비용은 학교 행사비로 쓰인다.","음식을 팔 수 있다."],
  answer=3,
  exp="What You Can Sell의 'Things you made by hand'와 일치합니다. ① 토요일 ② 학교 본관 홀 ④ 동물 보호소에 기부 ⑤ 음식은 팔 수 없습니다.")

q(type="어법", orig=29, source=(S, 29), stem="다음 글의 밑줄 친 부분 중, 어법상 틀린 것은?",
  passage="""A sheet of paper is flat, but the world around us is not. Think about drawing a long road. The two sides of the road seem to come closer together far away, even though the road {1|stays} the same width. Artists use a method called perspective to make a flat picture {2|look} deep. They may draw a distant tree smaller than a nearby tree. Before you draw, choose a place to sit and look carefully at the objects in front of you. A drawing can look strange if you keep {3|changing} your position while you work. Try to stay in one place and notice the size and shape of each object. You can also look at {4|where} the light falls. With careful observation, you can make a picture look like a real space {5|which} you could almost walk into it.""",
  choices=["①", "②", "③", "④", "⑤"], answer=5,
  exp="⑤ 관계대명사 which 뒤에는 목적어가 빠진 문장이 와야 하는데 it이 남아 있습니다. 'a real space which you could almost walk into'처럼 it을 빼야 맞습니다. ① 주어 the road는 단수이므로 stays, ② make + 목적어 + 동사원형, ③ keep + -ing, ④ 간접의문문의 where가 맞습니다.")

q(type="어휘", orig=30, source=(S, 30), stem="다음 글의 밑줄 친 부분 중, 문맥상 낱말의 쓰임이 적절하지 않은 것은?",
  passage="""Many things we use every day need oil. Trucks need fuel to carry food to stores, and buses need fuel to take people to work. When the price of oil falls, many companies can spend {1|more} money on these jobs. A shop may pay less to bring boxes from a factory. These savings can help businesses make more goods or offer {2|cheaper} services. As a result, the economy may grow faster. But when there is less oil, its price can {3|rise} quickly. Many businesses have to pay more, and some may stop {4|hiring} new workers. Families may also have less money to spend after paying for fuel. This can {5|slow} down growth across the country.""",
  choices=["①", "②", "③", "④", "⑤"], answer=1,
  exp="기름값이 떨어지면 회사들은 이런 일에 돈을 '덜(less)' 쓰게 됩니다. 바로 다음 문장 'A shop may pay less …'와 'These savings'가 단서입니다.")

q(type="빈칸 추론 (낱말)", orig=31, source=(S, 31), stem="다음 빈칸에 들어갈 말로 가장 적절한 것을 고르시오.",
  passage="""Imagine that your teacher tells you a story about a person you have never met. You may forget the story by the next day. But if the story is about your best friend, you will probably remember it for a long time. You already know many things about your friend, so the new story has a place in your mind. The same idea works even better when the story is about you. A teacher may say that one out of three students will leave a difficult course. That number may not seem important at first. But the teacher can ask you to look at the two students next to you and imagine that one of you will not return next year. Suddenly, the message feels real. When information becomes <<>>, people pay more attention to it.""",
  choices=["short","difficult","personal","exciting","new"],
  answer=3,
  exp="친구나 나 자신과 관련된 이야기가 더 잘 기억되고, 옆자리 친구를 보게 하자 숫자가 실감 난다고 했습니다. 정보가 '나와 관련된(personal)' 것이 될 때 더 주의를 기울입니다. ⑤는 처음 만난 사람의 이야기가 쉽게 잊힌다는 내용과 반대입니다.")

q(type="빈칸 추론 (구)", orig=32, source=(S, 23), stem="다음 빈칸에 들어갈 말로 가장 적절한 것을 고르시오.",
  passage="""Imagine that your aunt offers you a gift. She can give you fifty dollars next June or sixty dollars next July. You may decide to wait until July because you will get ten dollars more. Now imagine a different offer. You can have fifty dollars today or sixty dollars one month from today. Many people will choose the money that they can get today. In both offers, the extra wait is one month, and the extra money is ten dollars. The difference is that the second offer lets you enjoy the gift right now. You may picture a new game that you can buy this afternoon. A reward that is far away <<>>. This feeling can lead us to make choices that do not follow the same rule.""",
  choices=["is always bigger than one that is close","makes people more patient","is easier to picture than one today","does not feel as real as one that is close","should never be chosen"],
  answer=4,
  exp="기다리는 기간과 더 받는 돈이 같은데도 '지금' 받을 수 있으면 그쪽을 고르는 것은, 먼 보상이 가까운 보상만큼 '실감 나지 않기' 때문입니다. 빈칸 앞의 'You may picture a new game that you can buy this afternoon'이 단서입니다. ③은 반대 내용입니다.")

q(type="무관한 문장", orig=35, source=(S, 34), stem="다음 글에서 전체 흐름과 관계 없는 문장은?",
  passage="""Think about how you know what is happening around you. Your eyes let you see a bird in a tree, and your ears let you hear its song. All these messages travel to your brain, and the brain uses them to make sense of the world. {1|Yet the brain itself cannot see a light or feel a finger touching its surface.} {2|Many birds sing early in the morning to call to other birds.} {3|Imagine sitting in a quiet, dark room where you can hardly feel anything around you.} {4|After a while, you might begin to see shapes or hear sounds that are not really there.} {5|This can happen because the brain is getting very few messages from outside.} Our senses give the brain the information it needs to keep our thoughts in order.""",
  choices=["①", "②", "③", "④", "⑤"], answer=2,
  exp="글은 감각이 뇌에 바깥 정보를 계속 전해 주어야 생각이 정리된다는 내용입니다. ②는 새가 아침에 노래하는 이유로, bird라는 예시 단어만 같고 흐름에서 벗어납니다.")

q(type="글의 순서", orig=36, source=(S, 36), stem="주어진 글 다음에 이어질 글의 순서로 가장 적절한 것을 고르시오.",
  given="Long ago, people shared what they knew by telling stories and singing songs. But it was hard to keep all this knowledge for the future.",
  parts=[["A", "Later, the Romans used a form with separate pages joined together, much like a modern book. Readers could find a certain page without opening a whole roll."],
         ["B", "Then people in China made paper. It was light and easy to carry, and at first, long sheets of paper could be rolled up."],
         ["C", "People wrote on stone and clay, but these materials were heavy and could break. A picture on a wall could not be carried to another place."]],
  passage="",
  choices=["(A) − (C) − (B)", "(B) − (A) − (C)", "(B) − (C) − (A)", "(C) − (A) − (B)", "(C) − (B) − (A)"], answer=5,
  exp="지식을 남기기 어려웠다는 글 뒤에 (C) 무겁고 깨지는 돌과 점토, (B) Then 가볍고 둘둘 마는 종이, (A) Later 쪽을 묶은 책(roll과 대조)이 순서대로 옵니다. Then, Later 같은 시간 표현과 roll이 단서입니다.")

q(type="문장 삽입", orig=38, source=(S, 35), stem="글의 흐름으로 보아, 주어진 문장이 들어가기에 가장 적절한 곳을 고르시오.",
  given="Long ago, this kind of quick action helped people stay alive.",
  passage="""Imagine walking across a beach on a hot summer day. If you step on very hot sand, you quickly lift your foot. [[1]] You do not need to stop and think; your body acts before you have time to make a plan. [[2]] When a wild animal came near, people had to stand still, run away, or fight. [[3]] Their legs and feet helped them get away from danger. [[4]] We still have some of these old habits today. [[5]] When we feel afraid, our feet may move even when we try to look calm. A person who wants to leave a room may turn one foot toward the door.""",
  choices=["①", "②", "③", "④", "⑤"], answer=2,
  exp="② 앞은 오늘날의 빠른 반응(뜨거운 모래에서 발을 듦)이고, ② 뒤는 옛날 사람들이 야생 동물을 만났을 때의 이야기입니다. 주어진 문장의 'Long ago, this kind of quick action'이 둘을 이어 줍니다.")

q(type="요약문 완성", orig=40, source=(S, 40), stem="다음 글의 내용을 한 문장으로 요약하고자 한다. 빈칸 (A), (B)에 들어갈 말로 가장 적절한 것은?",
  passage="""Some people think a good choice comes from calm thinking alone. They believe feelings only get in the way. But studies of people with brain damage tell a different story. Damage to brain areas that handle feelings can make it harder to decide well. Think about how you choose a bike. You can compare the prices and check the brakes. You may also feel worried about riding one that seems hard to stop. That worry can help you see why good brakes matter more than a low price. Your feelings help you notice what matters, and your thinking helps you weigh the facts. When feelings and careful thought work together, we can make better choices.""",
  summary="Good choices come not from calm thinking <<(A)>> but from feelings and thinking working <<(B)>>.",
  choices=["alone … apart","quickly … together","slowly … apart","alone … together","quickly … alone"],
  choicesAB=[["alone", "apart"], ["quickly", "together"], ["slowly", "apart"], ["alone", "together"], ["quickly", "alone"]],
  answer=4,
  exp="좋은 선택은 차분한 생각 '만으로(alone)'가 아니라 감정과 생각이 '함께(together)' 작용할 때 나온다는 글입니다. 마지막 문장을 그대로 바꿔 쓴 것입니다.")

R.finish(["kitchen", "menu", "contest", "prize", "clap", "leaves", "hole", "leader", "wall", "birthday", "dollars", "cost", "wish", "smell", "insect", "pollen", "seed", "turtle", "egg", "ocean", "electric", "ancestor", "subject", "piece", "musician", "condition", "shelter", "local", "flat", "width", "method", "distant", "position", "observation", "fuel", "price", "economy", "hiring", "growth", "information", "personal", "reward", "offer", "gift", "sense", "message", "surface", "knowledge", "clay", "material", "roll", "modern", "habit", "danger", "damage", "brake", "compare", "weigh"],
         mean={"leaves": "잎(들)", "clap": "박수 치다", "dollars": "달러", "hole": "구멍", "pollen": "꽃가루", "turtle": "거북", "electric": "전기의", "ancestor": "조상", "piece": "(음악) 작품; 조각", "musician": "음악가", "shelter": "보호소", "flat": "평평한", "width": "폭, 너비", "method": "방법", "position": "위치, 자리", "observation": "관찰", "fuel": "연료", "economy": "경제", "hiring": "고용", "reward": "보상", "clay": "점토, 찰흙", "roll": "두루마리; 말다", "modern": "현대의", "brake": "브레이크", "weigh": "따져 보다, 무게를 재다", "sense": "감각", "surface": "표면", "menu": "메뉴, 식단", "subject": "과목", "condition": "상태"})
