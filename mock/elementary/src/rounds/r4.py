# -*- coding: utf-8 -*-
# 초급 모의고사 4회 — 원본: 2026 고2 3월(2026-2-03) 지문 12개 + 새 지문 5개
import sys; sys.path.insert(0, '/home/user/work/rounds')
from lib import Round
R = Round(4)
q = R.q
S = '2026-2-03'

q(type="글의 목적", orig=18, stem="다음 글의 목적으로 가장 적절한 것은?",
  passage="""To All Students and Parents,
Our school has a sister school in a small village far from the city. The village has only one small library, and most of its shelves are empty. Many children there love reading, but they have few books to choose from. This month, our student club is collecting books to send to the village library. If you have books that you no longer read, please bring them to the box in front of the school office by the end of this week. We are looking for story books, science books, and picture books in good condition. Your old books can become someone's new favorite. Thank you for your kind help.
Sincerely,
Green Hill Middle School Student Club""",
  choices=["학교 도서관에 새로 들어온 책을 소개하려고","자매 학교 방문 일정을 안내하려고","독서 동아리 회원을 모집하려고","학교 사무실 이용 시간을 알리려고","작은 마을 도서관에 보낼 책을 기부해 달라고 부탁하려고"],
  answer=5,
  exp="'please bring them to the box in front of the school office'에서 읽지 않는 책을 가져와 달라는 부탁이 핵심입니다. 앞부분의 마을 도서관 사정은 부탁의 이유입니다. ④는 school office라는 표현만 빌린 오답입니다.")

q(type="심경 변화", orig=19, stem="다음 글에 드러난 Joon의 심경 변화로 가장 적절한 것은?",
  passage="""Joon was staying at a farm with his grandmother. He sat outside the house and looked at the empty road. There was no internet, and his phone had no signal. "There is nothing to do here," he said. The days felt long, and he missed his friends in the city. On the third morning, his grandmother called him. "Come quickly! Something special is happening," she said. Joon walked in slowly, but then he stopped. A baby horse was standing up for the first time on its weak legs. Joon's eyes grew wide. He sat down beside it and touched its soft head. "Can I give it a name?" he asked, smiling from ear to ear.""",
  choices=["calm → worried","proud → ashamed","bored → excited","hopeful → disappointed","angry → sorry"],
  answer=3,
  exp="앞부분 'There is nothing to do here', 'The days felt long'에서 지루함(bored)이, 새끼 말을 본 뒤 'eyes grew wide', 'smiling from ear to ear'에서 신남(excited)이 드러납니다.")

q(type="필자의 주장", orig=20, source=(S, 20), stem="다음 글에서 필자가 주장하는 바로 가장 적절한 것은?",
  passage="""Every child is different, just like every plant in a garden. Some flowers grow fast, but others need more time. A good gardener gives each plant water, sunlight, and good soil. The gardener does not pull on a small plant to make it taller. Parents can help children in the same way. They can give children love, time, and a safe place to learn. Sometimes children make mistakes, but mistakes can help them learn. If parents decide everything for them, children may stop making their own choices. Children are not pieces of wood, so we should not try to give them one perfect shape. Instead, we can listen to their ideas and help them find what they like. When children grow at their own speed, they can find their own way in life.""",
  choices=["아이가 실수하지 않도록 부모가 미리 이끌어 주어야 한다.","부모는 아이가 자기 속도대로 자라도록 기다리고 도와야 한다.","아이에게 정원 가꾸기를 가르치면 책임감이 길러진다.","아이의 진로는 어릴 때 정해 주는 것이 좋다.","부모는 아이와 함께 보내는 시간을 늘려야 한다."],
  answer=2,
  exp="'we should not try to give them one perfect shape'와 'When children grow at their own speed …'가 주장입니다. ①과 ④는 글이 비판하는 태도(부모가 모든 것을 정해 줌)이고, ⑤는 글에 나온 time을 빌린 너무 좁은 선택지입니다.")

q(type="글의 요지", orig=22, source=(S, 21), stem="다음 글의 요지로 가장 적절한 것은?",
  passage="""In a good classroom, every student can share an idea. Sometimes a child gives a wrong answer, but that is not a bad thing. A wrong answer can help the class learn something new. Imagine that a student says five plus four is ten. The teacher should not laugh or make the student feel small. Instead, the teacher can ask, "How did you find that answer?" Other children can listen and talk about the problem together. They may find where the mistake began. When children are afraid of being wrong, they may stop asking questions. However, when everyone feels welcome, even a mistake can open the door to a good conversation.""",
  choices=["수업 시간에는 정답을 빨리 말하는 연습이 필요하다.","조용한 학생에게는 발표 기회를 주지 않는 것이 좋다.","교사는 학생이 틀린 답을 말하면 바로 고쳐 주어야 한다.","틀린 답도 환영받는 교실에서 학생들은 함께 더 잘 배운다.","수학 문제는 혼자서 푸는 것이 실력 향상에 도움이 된다."],
  answer=4,
  exp="'A wrong answer can help the class learn something new.'와 마지막 문장이 요지입니다. ③은 '바로 고쳐 준다'는 내용으로, 글의 '어떻게 그 답을 찾았는지 묻는다'와 다릅니다.")

q(type="글의 주제", orig=23, source=(S, 24), stem="다음 글의 주제로 가장 적절한 것은?",
  passage="""A room can change the way we hear music. Think about listening to a song through headphones. The music goes straight to your ears, so it sounds almost the same in a small room or a big room. Now think about playing the same song through a speaker. The sound travels through the air and hits the walls, floor, and ceiling. Some of the sound comes back to your ears after a short time. Because rooms have different shapes and materials, the music may sound different in each place. A large empty room may make sounds stay a little longer. A room with soft chairs and curtains may make them quieter. The room is not just a place where music plays; it becomes part of the music we hear.""",
  choices=["how a room affects the music we hear","why headphones are better than speakers","ways to build a quiet music room","the history of recording music","why people enjoy listening to music alone"],
  answer=1,
  exp="방의 모양과 재료에 따라 같은 음악도 다르게 들린다는 글입니다. 마지막 문장 'it becomes part of the music we hear'가 주제문입니다. ②는 헤드폰이라는 예시를 비교 우위로 바꾼 오답입니다.")

q(type="글의 제목", orig=24, source=(S, 23), stem="다음 글의 제목으로 가장 적절한 것은?",
  passage="""Lights can help people understand a story on a stage. A play may begin in a bright room and then move to a dark street. The lights need to change so that the audience can see where the story is happening. At the end of a happy dance, the lights may grow very bright all at once. A sad scene may need soft light that changes slowly. During a scary moment, the light might become darker little by little. These changes help the audience feel what the people in the story feel. But lights should not change only because a new color looks pretty. The team must think about what each scene needs. Good lighting does more than help people see; it gives the story feeling.""",
  choices=["Bright Colors Make the Best Shows","How to Become a Stage Actor","Why Plays Are Better Than Movies","Lights That Tell a Story","Saving Energy in a Theater"],
  answer=4,
  exp="무대 조명은 단순히 보이게 하는 것을 넘어 이야기에 감정을 더한다는 글입니다. ①은 '예쁜 색이라서 바꾸면 안 된다'는 내용과 반대입니다.")

q(type="도표 이해", orig=25, stem="다음 도표의 내용과 일치하지 않는 것은?",
  chart={"title": "Favorite Seasons of Students and Parents", "unit": "%", "series": ["Students", "Parents"],
         "rows": [["Spring", 25, 35], ["Summer", 40, 15], ["Fall", 20, 40], ["Winter", 15, 10]]},
  passage="""The above chart shows the favorite seasons of students and parents at one school. {1|For students, spring was the most popular season.} {2|For parents, fall was the most popular season.} {3|The percent of students who chose summer was more than twice that of parents who chose summer.} {4|Winter was the least popular season for both students and parents.} {5|The percent of parents who chose spring was 10 percent higher than that of students who chose spring.}""",
  choices=["①", "②", "③", "④", "⑤"], answer=1,
  exp="학생들에게 가장 인기 있는 계절은 봄(25%)이 아니라 여름(40%)입니다. ③ 40%는 15%의 두 배가 넘으므로 맞고, ⑤ 35%는 25%보다 10% 높으므로 맞습니다.")

q(type="내용 불일치", orig=26, stem="Einstein에 관한 다음 글의 내용과 일치하지 않는 것은?",
  passage="""Einstein was born in Germany in 1879. As a young man, he worked in an office that checked new inventions. In his free time, he thought about light, time, and space. In 1905, he wrote several papers that changed science. One of them explained that time can pass differently for people who move at different speeds. Many scientists did not accept his ideas at first. In 1921, he received one of the most famous prizes in science. However, the prize was for his work on light, not for his theory about time and space. In 1933, he moved to the United States, and he lived there until he died in 1955.""",
  choices=["1879년에 독일에서 태어났다.","젊은 시절 새로운 발명품을 검토하는 사무실에서 일했다.","시간과 공간에 관한 이론으로 1921년에 상을 받았다.","처음에는 많은 과학자가 그의 생각을 받아들이지 않았다.","1933년에 미국으로 이주했다."],
  answer=3,
  exp="'the prize was for his work on light, not for his theory about time and space'라고 했으므로 상은 빛에 관한 연구로 받았습니다. However 뒤의 'not A but B' 구조를 바꾼 오답입니다.")

q(type="안내문 일치", orig=28, stem="Star Night at Green Hill Park에 관한 다음 안내문의 내용과 일치하는 것은?",
  notice={"title": "Star Night at Green Hill Park",
          "lead": "Look up and learn about the night sky!",
          "items": [["When", "Saturday, November 7, 19:00 – 21:00"],
                    ["Where", "Green Hill Park, next to the lake"],
                    ["Who", "Everyone is welcome. Children under 10 must come with an adult."],
                    ["Activities", ["Look at the Moon and stars through large telescopes", "Listen to a short talk by a scientist", "Make a star map to take home"]],
                    ["Cost", "Free"],
                    ["Notes", ["Bring warm clothes.", "If there is rain, the event will be held on the next Saturday."]]]},
  passage="",
  choices=["오후 9시에 시작한다.","10세 미만 어린이는 어른과 함께 와야 한다.","참가비를 내야 한다.","망원경은 각자 가져와야 한다.","비가 오면 행사가 취소된다."],
  answer=2,
  exp="Who의 'Children under 10 must come with an adult.'와 일치합니다. ① 19시(오후 7시) 시작 ③ 무료 ④ 큰 망원경으로 함께 관찰 ⑤ 비가 오면 다음 토요일로 미룹니다.")

q(type="어법", orig=29, source=(S, 29), stem="다음 글의 밑줄 친 부분 중, 어법상 틀린 것은?",
  passage="""Long ago, making a piano {1|was} a slow job. A piano has many parts, and each part must work well. Young workers learned how to make pianos from older workers. They watched, listened, and practiced for many years. Still, a shop could not make many pianos in one year, because each piano {2|took} a lot of time and care. Then factories changed the way people worked. In a factory, workers could share jobs and use tools together. Each person became good at a special task, and parts could {3|be made} in a more careful and regular way. Some factories even made their own metal parts. This helped them {4|check} the quality of the materials. They could make more pianos without {5|forget} how important good sound was.""",
  choices=["①", "②", "③", "④", "⑤"], answer=5,
  exp="⑤ 전치사 without 뒤에는 동명사가 와야 하므로 forgetting이 되어야 합니다. ① 주어 making a piano(동명사)는 단수이므로 was, ③ 부품은 '만들어지는' 것이므로 수동태 be made, ④ help + 목적어 + 동사원형이 맞습니다. 전치사 뒤 동사의 형태는 단골 출제 포인트입니다.")

q(type="어휘", orig=30, source=(S, 22), stem="다음 글의 밑줄 친 부분 중, 문맥상 낱말의 쓰임이 적절하지 않은 것은?",
  passage="""Many different people use a big train station every day. These people do not always need the {1|same} things. A person going on a long trip may carry heavy bags and look for a place to {2|rest}. This person may need help finding the right train. But a person who takes the same train each morning usually knows the station {3|well}. This person may have no bags and wants to walk quickly to the exit. If both groups use one narrow path, they can get in each other's way. A good station should give them the {4|same} paths when possible. In a small station, clear signs can show people where to go. When a station plans for {5|different} needs, everyone can move more safely and easily.""",
  choices=["①", "②", "③", "④", "⑤"], answer=4,
  exp="두 무리가 좁은 길 하나를 같이 쓰면 서로 방해가 되므로, 좋은 역은 가능하면 '서로 다른(different)' 길을 주어야 합니다. 바로 앞 문장 'If both groups use one narrow path, they can get in each other's way'가 단서입니다.")

q(type="빈칸 추론 (낱말)", orig=31, source=(S, 34), stem="다음 빈칸에 들어갈 말로 가장 적절한 것을 고르시오.",
  passage="""When people talk, they do not always speak without stopping. Sometimes they wait a moment before they answer. A short quiet time can show that someone is thinking. Now computers can speak to us, too. Some computer voices add small sounds and breaks to seem more like real people. But quiet time is not always easy for a machine to understand. A long silence may mean that someone is sad, unsure, or waiting for another person. Imagine telling a friend something sad. You may want your friend to wait and listen instead of speaking right away. If computers are to speak more naturally, they must learn when to answer, when to wait, and when silence itself has a <<>>.""",
  choices=["meaning","sound","speed","machine","price"],
  answer=1,
  exp="침묵은 슬픔, 망설임, 기다림 등 여러 뜻을 담을 수 있다고 했으므로 '침묵 자체가 의미(meaning)를 가질 때'를 알아야 합니다. ②는 침묵과 반대되는 말로, 글의 sound를 빌린 함정입니다.")

q(type="빈칸 추론 (구)", orig=32, source=(S, 40), stem="다음 빈칸에 들어갈 말로 가장 적절한 것을 고르시오.",
  passage="""A scientist wants to find out what works. Sometimes the scientist first tries a new idea on himself or herself. For example, a person may want to know whether a short walk before studying helps memory. The person can try walking on some days and sitting still on other days, and then write down what happens. This kind of test can help someone find a good idea quickly. But a test with only one person cannot show that the idea will help everyone. So the scientist needs a second kind of test. More people take part, and the scientist compares their results carefully. The first test helps us discover a possible answer. The second helps us check whether the answer is true for many people. Finding an idea and <<>> are not the same thing, but both are important.""",
  choices=["walking before studying","writing down results","proving that it works for many people","trying it on yourself","changing the time of the test"],
  answer=3,
  exp="첫 번째 시험은 답을 '찾고', 두 번째 시험은 그것이 많은 사람에게 맞는지 '증명'합니다. 빈칸은 '아이디어를 찾는 것'과 짝이 되는 '많은 사람에게 효과가 있음을 증명하는 것'입니다. ④는 첫 번째 시험 방법을 말한 오답입니다.")

q(type="무관한 문장", orig=35, source=(S, 36), stem="다음 글에서 전체 흐름과 관계 없는 문장은?",
  passage="""People have grown food for thousands of years. Today, many farmers use machines and new ideas to grow more food. These changes are important because the number of people in the world keeps growing. {1|But farmers cannot plant crops everywhere.} {2|Many people today enjoy growing flowers in small pots at home.} {3|Some places are too cold or too dry, and other places have mountains or poor soil.} {4|Even when land is good for farming, people may need it for homes or roads.} {5|So farmers must learn how to grow more food in the space they already have.} If people use land carefully and share good ideas, they can help feed more families without using every open field.""",
  choices=["①", "②", "③", "④", "⑤"], answer=2,
  exp="글은 '농사지을 땅이 한정되어 있으니 이미 가진 땅에서 더 많은 식량을 길러야 한다'는 내용입니다. ②는 집에서 화분에 꽃을 기르는 취미 이야기로, grow라는 단어만 같고 흐름에서 벗어납니다.")

q(type="글의 순서", orig=36, source=(S, 35), stem="주어진 글 다음에 이어질 글의 순서로 가장 적절한 것을 고르시오.",
  given="Long ago, people shared stories by writing them by hand. Making a new book took a lot of time, because a person had to copy every word, one page after another.",
  parts=[["A", "When another person copied that book, the mistake could travel into the next copy. After many copies, two books about the same journey might tell different stories."],
         ["B", "Later, people learned to print books. A printer could make many copies with the same words, so readers in different towns could look at the same story."],
         ["C", "Sometimes the person made a small mistake. A name might change, or a sentence might be left out."]],
  passage="",
  choices=["(A) − (C) − (B)", "(B) − (A) − (C)", "(B) − (C) − (A)", "(C) − (A) − (B)", "(C) − (B) − (A)"], answer=4,
  exp="손으로 베끼다 보면 (C) 작은 실수가 생기고, (A)의 'the mistake'가 그 실수를 받아 다음 사본으로 퍼진다고 이어집니다. 마지막으로 (B) Later, 인쇄가 이 문제를 줄였다는 내용이 옵니다.")

q(type="문장 삽입", orig=38, source=(S, 39), stem="글의 흐름으로 보아, 주어진 문장이 들어가기에 가장 적절한 곳을 고르시오.",
  given="A high mountain is different.",
  passage="""We often think that heat is the only thing that changes ice into water or water into gas. But there is another important thing: pressure. Pressure is a push on something. Air pushes on us all the time, even when we do not feel it. [[1]] Near our homes, this push stays almost the same, so we do not think much about it. [[2]] Now think about swimming deep under water. [[3]] The water above you pushes on your body. [[4]] The deeper you go, the stronger the push becomes. [[5]] There is less air above you, so the air pushes less. To understand ice, water, gas, and other kinds of matter, we must look at both heat and pressure.""",
  choices=["①", "②", "③", "④", "⑤"], answer=5,
  exp="⑤ 앞은 물속 깊이 들어갈수록 누르는 힘이 커진다는 내용이고, ⑤ 뒤 'There is less air above you'는 높은 산의 이야기입니다. 그 사이에 '높은 산은 다르다'는 전환 문장이 와야 합니다.")

q(type="요약문 완성", orig=40, source=(S, 31), stem="다음 글의 내용을 한 문장으로 요약하고자 한다. 빈칸 (A), (B)에 들어갈 말로 가장 적절한 것은?",
  passage="""By the age of three, many children know the difference between things they imagine and things they can touch. If a child pictures a pencil inside an empty box, the child knows that the box is still empty. But feelings can make this simple idea harder to use. At night, a child may picture a monster under the bed. The child may know that monsters are not real and still feel afraid. This does not always mean the child truly believes in monsters. It may mean that fear is stronger than calm thinking for a short time. Adults have similar moments when a scary movie makes a quiet house feel strange. A kind adult can help by listening, turning on a light, and giving the child time to feel calm again.""",
  summary="Even when children know that something they imagine is not <<(A)>>, strong <<(B)>> such as fear can still be stronger than calm thinking.",
  choices=["real … rules","new … feelings","real … feelings","safe … lights","safe … rules"],
  choicesAB=[["real", "rules"], ["new", "feelings"], ["real", "feelings"], ["safe", "lights"], ["safe", "rules"]],
  answer=3,
  exp="아이들은 괴물이 '진짜(real)'가 아니라는 것을 알아도, 두려움 같은 '감정(feelings)'이 차분한 생각보다 강해 무서워할 수 있다는 글입니다.")

R.finish(["sister school", "village", "shelf", "condition", "favorite", "farm", "signal", "weak", "gardener", "soil", "mistake", "perfect", "shape", "speed", "welcome", "conversation", "headphones", "speaker", "material", "ceiling", "curtain", "audience", "scene", "bright", "season", "invention", "theory", "accept", "space", "telescope", "lake", "adult", "piano", "instrument", "task", "quality", "metal", "exit", "narrow", "heavy", "silence", "naturally", "memory", "prove", "discover", "result", "crop", "feed", "copy", "print", "journey", "pressure", "matter", "push", "imagine", "monster", "scary"],
         mean={"sister school": "자매 학교", "shelf": "선반, 책꽂이", "condition": "상태", "signal": "신호", "gardener": "정원사", "headphones": "헤드폰", "speaker": "스피커", "ceiling": "천장", "curtain": "커튼", "theory": "이론", "telescope": "망원경", "lake": "호수", "instrument": "악기", "task": "일, 과제", "quality": "품질", "exit": "출구", "narrow": "좁은", "prove": "증명하다", "print": "인쇄하다", "pressure": "압력", "matter": "물질", "push": "밀다; 미는 힘", "monster": "괴물", "copy": "베끼다; 사본", "naturally": "자연스럽게", "material": "재료, 소재", "scene": "장면", "season": "계절", "favorite": "가장 좋아하는 것", "feed": "먹이다, 먹여 살리다"})
