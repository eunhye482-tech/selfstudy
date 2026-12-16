# -*- coding: utf-8 -*-
# 초급 모의고사 2회 — 원본: 2026 고2 9월(2026-2-09) 지문 12개 + 새 지문 5개
import sys; sys.path.insert(0, '/home/user/work/rounds')
from lib import Round
R = Round(2, allow=['Gregor', 'Mendel'])
q = R.q
S = '2026-2-09'

q(type="글의 목적", orig=18, stem="다음 글의 목적으로 가장 적절한 것은?",
  passage="""To All Parents,
This is a message from Green Hill Middle School. As you may know, a new road is being built near our school. Because of this work, the school bus will take a different way for the next two months. The new way is longer, so the bus will leave each stop fifteen minutes earlier than before. For example, if your child usually gets on the bus at 7:40, they should be at the stop by 7:25. The bus will bring students home at the same time as before. Please help your child get to the bus stop on time. Thank you for your help.
Sincerely,
Green Hill Middle School""",
  choices=["새 도로 공사에 대한 의견을 구하려고","통학 버스가 정류장을 출발하는 시간이 앞당겨짐을 알리려고","학교 버스 노선을 늘려 달라고 요청하려고","등하교 안전 교육 일정을 안내하려고","방과 후 귀가 시간이 바뀌었음을 알리려고"],
  answer=2,
  exp="'the bus will leave each stop fifteen minutes earlier than before'가 핵심입니다. 도로 공사는 이유일 뿐이고, 집에 데려다주는 시간은 '전과 같다(at the same time as before)'고 했으므로 ⑤는 오답입니다. 목적 유형은 'Please …' 요청 문장과 바뀐 내용을 함께 확인하세요.")

q(type="심경 변화", orig=19, stem="다음 글에 드러난 Joon의 심경 변화로 가장 적절한 것은?",
  passage="""Joon got off the bus and walked toward the school gate. Suddenly, he stopped. His science project was not in his hands. He had worked on it for three weeks, and he had to show it to the class that morning. He went back to the street, but the bus was already gone. His face turned white, and his legs felt weak. "What am I going to do now?" he said to himself. Just then, a car stopped beside him. The bus driver got out, holding Joon's project carefully. "I think you left this behind," she said with a smile. Joon took it and said thank you again and again. "You saved the day!" he said. He could finally breathe again.""",
  choices=["excited → bored","proud → ashamed","calm → angry","worried → relieved","hopeful → disappointed"],
  answer=4,
  exp="과제를 버스에 두고 내린 뒤 'His face turned white', 'What am I going to do now?'에서 걱정(worried)이, 운전기사가 가져다준 뒤 'You saved the day!', 'He could finally breathe again'에서 안도(relieved)가 드러납니다. 심경 유형은 처음과 끝의 감정 단서를 따로 찾으세요.")

q(type="필자의 주장", orig=20, source=(S, 20), stem="다음 글에서 필자가 주장하는 바로 가장 적절한 것은?",
  passage="""Mina wrote a short story about a lost dog. She wanted to know what other people thought of it. First, she showed it to her brother. He smiled and said, "It is great!" Mina felt happy, but she did not learn how to make the story better. Next, she asked a friend who enjoyed writing stories. Her friend said that the dog's return happened too quickly. She also asked why the dog had left home. These questions helped Mina see a problem she had missed. People who love us may want to protect our feelings. That does not mean their ideas are bad. Still, when we want to improve our work, we should choose readers who can explain what works and what needs to change. A good reader helps a writer grow, not just feel proud.""",
  choices=["글에 대한 의견을 구할 때는 고칠 점을 설명해 줄 수 있는 독자를 골라야 한다.","가족의 칭찬은 글을 쓰는 데 가장 큰 힘이 된다.","다른 사람의 의견보다 자신의 판단을 믿어야 한다.","이야기를 쓸 때는 결말을 먼저 정해야 한다.","친구의 글을 읽을 때는 좋은 점을 먼저 말해 주어야 한다."],
  answer=1,
  exp="'Still, … we should choose readers who can explain what works and what needs to change.'가 주장입니다. ②는 칭찬(It is great!)이라는 소재만 빌린 오답이고, 글은 오히려 칭찬만으로는 나아지지 않는다고 말합니다. Still, should 뒤의 문장에 주목하세요.")

q(type="글의 요지", orig=22, source=(S, 22), stem="다음 글의 요지로 가장 적절한 것은?",
  passage="""Joon eats lunch with his friends at school. One day, he looks at his phone while he eats. He reads messages and watches short videos. Soon his lunch is gone, but he cannot remember how the soup tasted. He also misses a funny story from the friend beside him. The next day, Joon puts his phone in his bag. He looks at his food and eats slowly. He notices the warm soup and the sweet fruit. He also talks and laughs with his friends. When we try to do many things at once, we may eat too fast and fail to listen to people at the table. Phones are useful, but they do not need to be part of every meal. A short break from a screen can help us notice our food, our feelings, and the people around us.""",
  choices=["친구와 점심을 먹으며 대화하면 학교생활이 즐거워진다.","휴대전화로 짧은 영상을 보는 것은 휴식에 도움이 된다.","식사할 때는 화면에서 벗어나 음식과 함께한 사람에게 집중하는 것이 좋다.","천천히 먹으려면 먹을 양을 미리 정해야 한다.","학교에서는 휴대전화 사용을 금지해야 한다."],
  answer=3,
  exp="마지막 두 문장 'Phones … do not need to be part of every meal. A short break from a screen can help us notice our food, our feelings, and the people around us.'가 요지입니다. ⑤는 '금지'로 지나치게 단정한 오답입니다. 글은 휴대전화가 유용하다고도 인정합니다.")

q(type="글의 주제", orig=23, source=(S, 24), stem="다음 글의 주제로 가장 적절한 것은?",
  passage="""Joon opens a video app to watch one short lesson. Soon he sees a bright picture and a message about a funny clip. He taps it. After the clip ends, another video begins without asking him. Twenty minutes pass, but he has not watched his lesson. The app did not simply show information. Its design helped keep his eyes on the screen. Some websites use exciting titles to make people click. Others send alerts with sounds and colors that are hard to ignore. These details may be planned to win our attention. Once we understand this, we can turn off alerts, choose a stopping time, and return to our first goal.""",
  choices=["the importance of watching short lessons online","ways to make videos more exciting","why students should stop using the internet","how teachers can use apps in class","how screen design is planned to hold our attention"],
  answer=5,
  exp="다음 영상이 저절로 시작되고, 눈에 띄는 제목과 알림이 쓰이는 것은 우리의 주의를 붙잡도록 '계획된' 디자인이라는 글입니다. ③은 'stop using'으로 지나치게 나간 오답이고, ②는 글의 소재(exciting titles)를 비튼 오답입니다.")

q(type="글의 제목", orig=24, source=(S, 23), stem="다음 글의 제목으로 가장 적절한 것은?",
  passage="""When Mina listens to music, she likes a steady beat. It helps her feel calm. Yet a song with the same beat from beginning to end can become boring. Good music often makes us wonder what will happen next. Imagine that a piano plays slowly, without a clear beat. Mina waits for the music to find its way. Then a drum begins to play a regular beat, and the music feels safe again. But the song does not stop changing. A surprising new sound suddenly appears and raises another question. Mina wants to hear how the music will answer it. Later, the familiar sound returns, and she feels relief. A song can move between questions and answers, and these changes keep the listener interested.""",
  choices=["Why a Steady Beat Is All We Need","How to Play the Piano Slowly","Questions and Answers: How Music Keeps Us Listening","The Drum: The Heart of Every Song","Happy Songs Make Happy People"],
  answer=3,
  exp="음악은 기다림(질문)과 익숙한 소리의 귀환(답)을 오가며 듣는 사람의 흥미를 붙잡는다는 글입니다. ①은 '같은 박자만 계속되면 지루하다'는 내용과 반대이고, ④는 drum이라는 소재만 빌린 오답입니다.")

q(type="도표 이해", orig=25, stem="다음 도표의 내용과 일치하지 않는 것은?",
  chart={"title": "How Students Spent Their Free Time in 2016 and 2026", "unit": "%", "series": ["2016", "2026"],
         "rows": [["Sports", 35, 25], ["Reading", 30, 15], ["Games", 20, 40], ["Music", 15, 20]]},
  passage="""The above chart shows how students at one school spent their free time in 2016 and 2026. {1|In 2016, sports was the most popular way to spend free time.} {2|In 2026, the percent of students who chose reading was higher than that of students who chose music.} {3|The percent of students who chose games was twice as high in 2026 as in 2016.} {4|In both years, the percent of students who chose music was 20 percent or lower.} {5|The percent of students who chose sports in 2026 was 10 percent lower than in 2016.}""",
  choices=["①", "②", "③", "④", "⑤"], answer=2,
  exp="2026년에 독서(Reading)는 15%, 음악(Music)은 20%이므로 독서가 음악보다 높다는 ②는 틀립니다. ③ 20%→40%는 두 배, ⑤ 35%→25%는 10% 감소로 맞습니다. '두 배', '~보다 높다' 같은 비교 표현을 숫자로 확인하세요.")

q(type="내용 불일치", orig=26, stem="Gregor Mendel에 관한 다음 글의 내용과 일치하지 않는 것은?",
  passage="""Gregor Mendel was a scientist and teacher who lived in Europe about 200 years ago. For about eight years, he grew thousands of plants in a garden. He studied how features such as color and size passed from parent plants to young plants. He found that these features followed clear rules. In 1866, he shared his results in a paper. However, few people paid attention to his work while he was alive. He died in 1884. In 1900, other scientists found his paper again and saw how important it was. Today, he is remembered as one of the first people to explain how features pass from parents to children.""",
  choices=["약 200년 전 유럽에 살았던 과학자이자 교사였다.","약 8년 동안 정원에서 수천 그루의 식물을 길렀다.","식물의 특징이 분명한 규칙을 따른다는 것을 발견했다.","살아 있는 동안 그의 연구는 큰 주목을 받았다.","1900년에 다른 과학자들이 그의 논문을 다시 찾아냈다."],
  answer=4,
  exp="'few people paid attention to his work while he was alive'라고 했으므로 살아 있는 동안 주목받지 못했습니다. 내용 일치 유형에서는 However 뒤에 나오는 반전 내용을 바꿔 오답을 만드는 경우가 많습니다.")

q(type="안내문 일치", orig=28, stem="Family Cooking Class에 관한 다음 안내문의 내용과 일치하는 것은?",
  notice={"title": "Family Cooking Class",
          "lead": "Cook, learn, and have fun with your family!",
          "items": [["Who", "Students and their parents"],
                    ["When", "Saturday, January 17, 10:00 – 12:00"],
                    ["Where", "Green Hill Middle School, Room 105"],
                    ["What You Will Do", ["Make sandwiches with fresh vegetables", "Learn how to keep food safe", "Take home what you make"]],
                    ["Cost", "$10 for each family"],
                    ["Notes", ["Only 15 families can join.", "Sign up at the school office by January 10.", "Children must come with a parent."]]]},
  passage="",
  choices=["학생은 반드시 부모와 함께 참가해야 한다.","오후에 진행된다.","만든 음식은 교실에서 함께 먹는다.","참가 가족 수에는 제한이 없다.","온라인으로 신청할 수 있다."],
  answer=1,
  exp="Notes의 'Children must come with a parent.'와 일치합니다. ② 오전 10시~12시 ③ 만든 것은 집에 가져감(Take home) ④ 15가족만 참가 ⑤ 학교 사무실에서 신청입니다.")

q(type="어법", orig=29, source=(S, 29), stem="다음 글의 밑줄 친 부분 중, 어법상 틀린 것은?",
  passage="""A town has a large factory that makes clothes. To keep prices low, the factory needs workers, water, energy, and cotton. At first, these things are easy {1|to find} and do not cost much. But the town changes over time. Workers ask for fair pay because food and housing {2|have} become expensive. After several dry summers, clean water is harder to get. Some businesses look for another place {3|where} land and workers cost less. This may help them for a while, but the same problems can appear there later. A low price in a shop does not tell the whole story. Someone has to grow the cotton, carry the goods, and {4|protect} the water. A strong economy must care about those hidden costs, not only the money {5|paying} at the counter.""",
  choices=["①", "②", "③", "④", "⑤"], answer=5,
  exp="⑤ 돈은 '지불되는' 것이므로 과거분사 paid가 되어야 합니다(the money paid at the counter). ② 주어 food and housing은 복수이므로 have, ③ 뒤에 완전한 문장(land and workers cost less)이 오므로 관계부사 where, ④ has to grow, carry, and protect로 병렬 구조이므로 동사원형이 맞습니다. 분사 유형은 꾸밈을 받는 명사가 '하는' 것인지 '되는' 것인지 따져 보세요.")

q(type="어휘", orig=30, source=(S, 30), stem="다음 글의 밑줄 친 부분 중, 문맥상 낱말의 쓰임이 적절하지 않은 것은?",
  passage="""Mina buys a reusable cup because she wants to help the Earth. She feels {1|proud} when she carries it to school. Later that day, she leaves the lights on in an empty room. She thinks, "I already did something good today, so this small mistake is fine." Her good choice has become an excuse for a careless one. Another day, Mina throws away a plastic bottle instead of recycling it. She feels sorry when she notices what she has done. To feel better, she picks up litter in the park. Both days show how our feelings can change our actions. Pride can sometimes make us {2|more} careful, while guilt can push us to {3|repair} a mistake. But one good act cannot {4|erase} every harmful act. Buying a green product is useful only when we also try to build better {5|habits}.""",
  choices=["①", "②", "③", "④", "⑤"], answer=2,
  exp="자랑스러운 마음 때문에 불을 켜 둔 채 두는 '부주의한' 행동을 했으므로, 자부심은 우리를 '덜(less)' 조심하게 만들 수 있다고 해야 합니다. 바로 앞의 'an excuse for a careless one'이 단서입니다. 어휘 유형은 while 같은 대조 표현 앞뒤를 비교하세요.")

q(type="빈칸 추론 (낱말)", orig=31, source=(S, 32), stem="다음 빈칸에 들어갈 말로 가장 적절한 것을 고르시오.",
  passage="""People do not like feeling lost or unsure. Think about a student who has just started college. The school has too many students for its rooms, so some must sleep in a hotel near the school. A hotel room may be large and clean. It can even be nicer than a small room in a student building. Still, the student may feel unhappy and alone there. Other students in the building see the same neighbors every day and slowly become friends. They know who lives beside them and where they belong. The student in the hotel does not know who will live nearby next month. The hardest part is not the bed or the size of the room. It is having no clear place in a <<>>.""",
  choices=["room","hotel","city","group","school"],
  answer=4,
  exp="기숙사 학생들은 이웃과 친구가 되어 '어디에 속하는지(where they belong)' 알지만, 호텔의 학생은 그렇지 못합니다. 가장 힘든 것은 방의 크기가 아니라 '집단(group)' 속에 분명한 자리가 없는 것입니다. ①·②는 글에 나온 단어를 그대로 쓴 함정입니다.")

q(type="빈칸 추론 (구)", orig=32, source=(S, 34), stem="다음 빈칸에 들어갈 말로 가장 적절한 것을 고르시오.",
  passage="""When people get a new tool, they often notice what it can do right away. Think about the microwave oven. Before it became common, a parent might spend a long afternoon making dinner. Later, families could heat food much faster. This saved time and gave people more freedom during the day. But something else slowly happened in some homes. Each family member could heat a different meal at a different time. Soon, fewer people needed to sit down together in the evening. A family dinner that had once been part of every day became a special event. The microwave did not tell families to stop eating together. It simply made another way of eating possible. A new tool may make one job easier while quietly <<>>.""",
  choices=["making food taste better","saving money for every family","changing the way people spend time with one another","teaching parents how to cook","giving families more time to eat dinner together"],
  answer=3,
  exp="전자레인지는 요리 시간을 줄였지만, 가족이 함께 저녁을 먹는 생활 방식까지 조용히 바꾸었습니다. ⑤는 글의 내용(함께 먹는 저녁이 줄었다)과 반대인 오답입니다. 빈칸이 마지막 문장에 있으면 글 전체의 예시를 일반화한 선택지를 고르세요.")

q(type="무관한 문장", orig=35, source=(S, 38), stem="다음 글에서 전체 흐름과 관계 없는 문장은?",
  passage="""A place can be full of people without always feeling bad. Crowding is the feeling that there is not enough room for us, and it depends on more than numbers. {1|Many big cities build tall buildings because land is very expensive.} {2|A packed train may make us tired and worried because we cannot move easily.} {3|But a busy concert can feel exciting when we love the singer and enjoy the people around us.} {4|If we already feel happy, a crowd can make the good feeling stronger.} {5|If we feel angry or afraid, the same crowd may make us feel worse.} So we should not judge every crowded place by numbers alone. We also need to ask how people feel and what they are doing there.""",
  choices=["①", "②", "③", "④", "⑤"], answer=1,
  exp="글은 '사람이 많은 곳에서 느끼는 감정은 숫자가 아니라 상황과 기분에 달려 있다'는 내용입니다. ①은 도시에 높은 건물을 짓는 이유로, city라는 소재는 비슷하지만 주제에서 벗어납니다.")

q(type="글의 순서", orig=36, source=(S, 39), stem="주어진 글 다음에 이어질 글의 순서로 가장 적절한 것을 고르시오.",
  given="Everyone wants to feel that they belong to a group. But sometimes a person is left out of talks, meetings, or group activities. This is called exclusion.",
  parts=[["A", "The group may then see this silence as a reason to leave the person out even more. Over time, both the person and the team can suffer."],
         ["B", "Still, these efforts do not always work. If people continue to ignore the person, he or she may stop talking and taking part."],
         ["C", "At first, someone who feels left out may try harder to be friendly and join the group. Smiling, listening, and helping others can sometimes make it easier to build good relationships."]],
  passage="",
  choices=["(A) − (C) − (B)", "(B) − (A) − (C)", "(B) − (C) − (A)", "(C) − (A) − (B)", "(C) − (B) − (A)"], answer=5,
  exp="소외(exclusion) 뒤에는 처음 반응을 말하는 (C) 'At first'가 옵니다. (B)의 'these efforts'는 (C)의 노력(웃기, 듣기, 돕기)을 가리키고, (A)의 'this silence'는 (B)의 '말하기를 멈춤'을 가리킵니다. 지시어(these, this)가 가리키는 대상을 찾으세요.")

q(type="문장 삽입", orig=38, source=(S, 36), stem="글의 흐름으로 보아, 주어진 문장이 들어가기에 가장 적절한 곳을 고르시오.",
  given="This choice may seem strange at first.",
  passage="""Animals need a good place to live. They look for food, shelter, and a safe space to raise their young. [[1]] Some animals seem to choose places that will be useful later, not only places that look good today. [[2]] A small bird in North America builds its nest in a forest. Early in summer, it often chooses a red spruce tree, even though a nearby white spruce tree may offer more food at that time. [[3]] But when the bird's babies hatch and become hungry, the red spruce forest offers food that is easier to find. [[4]] The bird's early choice can therefore help its young grow. [[5]] A good home is not always the place with the most food today; sometimes it is the place that will meet tomorrow's needs.""",
  choices=["①", "②", "③", "④", "⑤"], answer=3,
  exp="'This choice'는 먹이가 더 많은 나무 대신 red spruce를 고른 선택을 가리킵니다. 그 선택이 '처음엔 이상해 보인다'고 한 뒤, ③ 다음의 But이 '하지만 새끼가 태어나면 먹이를 찾기 쉽다'고 이유를 밝힙니다. 주어진 문장과 But이 짝을 이루는 자리를 찾으세요.")

q(type="요약문 완성", orig=40, source=(S, 40), stem="다음 글의 내용을 한 문장으로 요약하고자 한다. 빈칸 (A), (B)에 들어갈 말로 가장 적절한 것은?",
  passage="""Doing one good thing can help us want to do another. Researchers asked college students to think about things they had done in the past. Some students wrote down good actions, and others remembered bad ones. After that, the students had a chance to give some of their study money to a charity. The students who remembered their good actions gave more money on average. But another detail was interesting. Students who wrote a lot about how other people praised them often gave less than those who focused on the actions themselves. This suggests that wanting to look good is different from wanting to help.""",
  summary="Remembering our past good actions can <<(A)>> us to help others, but this works better when we focus on the action itself rather than on how others <<(B)>> us.",
  choices=["force … help", "encourage … praise", "encourage … ignore", "stop … praise", "stop … help"],
  choicesAB=[["force", "help"], ["encourage", "praise"], ["encourage", "ignore"], ["stop", "praise"], ["stop", "help"]],
  answer=2,
  exp="좋은 행동을 떠올린 학생들이 기부를 더 많이 했으므로 (A) encourage(북돋우다), 남이 칭찬한 것(praised)에 집중한 학생은 덜 기부했으므로 (B) praise가 알맞습니다. 요약 유형은 본문의 단어(praised)가 형태를 바꿔 쓰이는 경우가 많습니다.")

R.finish(["gate", "suddenly", "weak", "driver", "relieved", "ashamed", "breathe", "improve", "protect", "explain", "notice", "screen", "design", "attention", "alert", "ignore", "steady", "beat", "familiar", "relief", "percent", "twice", "plant", "feature", "rule", "paper", "alive", "sign up", "fresh", "factory", "cotton", "fair", "expensive", "hidden", "cost", "reusable", "excuse", "careless", "guilt", "repair", "erase", "habit", "belong", "neighbor", "common", "freedom", "crowd", "judge", "exclusion", "silence", "suffer", "relationship", "nest", "raise", "hatch", "charity", "praise", "encourage", "on average"],
         mean={"relieved": "안도하는", "breathe": "숨 쉬다", "alert": "알림, 경보", "beat": "박자", "feature": "특징", "sign up": "등록하다, 신청하다", "fair": "공정한, 정당한", "reusable": "재사용할 수 있는", "excuse": "변명, 핑계", "guilt": "죄책감", "erase": "지우다, 없애다", "exclusion": "배제, 따돌림", "hatch": "(알에서) 깨어나다", "on average": "평균적으로", "paper": "논문; 종이", "relief": "안도, 안심", "steady": "꾸준한, 일정한", "rule": "규칙", "screen": "화면", "praise": "칭찬하다", "twice": "두 배; 두 번", "charity": "자선 단체"})
