# -*- coding: utf-8 -*-
# 초급 모의고사 1회 (수능 18~40번 유형 중 17개 유형, 1~17번)
# 마크업: {n|text} = n번 밑줄,  [[n]] = 삽입 위치 ( n ),  <<...>> = 빈칸,  ##title## = 상자 제목
import json

Q = []
def q(**k): Q.append(k)

q(type="글의 목적", orig=18,
  stem="다음 글의 목적으로 가장 적절한 것은?",
  passage="""To All Students,
I am the librarian at Green Hill Middle School. Every winter break, many of you borrow books from our library. We are happy that you enjoy reading. However, last year more than fifty books did not come back on time, and other students could not read the books they wanted. This year, please return all of your books before the winter break begins. If you need more time with a book, visit the front desk and ask us to keep it for you for one more week. This way, everyone can find the books they need. Thank you for helping us take care of our library.
Sincerely,
The School Library""",
  choices=["겨울 방학 독서 프로그램을 홍보하려고","도서관 운영 시간 변경을 알리려고","빌린 책을 기한 안에 반납해 줄 것을 요청하려고","새로 들어온 도서 목록을 소개하려고","도서관 봉사 활동 참여를 권유하려고"],
  answer=3,
  exp="글 중반 'please return all of your books before the winter break begins'이 핵심입니다. 앞부분(작년에 책이 제때 돌아오지 않음)은 요청의 이유이고, 뒷부분(한 주 더 빌리는 방법)은 부가 안내입니다. ①은 'enjoy reading'을, ⑤는 'help'를 보고 고르기 쉬운 오답입니다. 목적 유형은 'However, … please'처럼 흐름이 바뀌는 지점 뒤에 답이 나오는 경우가 많습니다.")

q(type="심경 변화", orig=19,
  stem="다음 글에 드러난 Mina의 심경 변화로 가장 적절한 것은?",
  passage="""Mina stood behind the stage and held her paper tightly. It was her turn to give a speech in front of the whole school. Her hands were cold, and her heart beat fast. "What if I forget the words?" she thought. She looked out at the seats. So many faces looked back at her. Then she saw her grandmother in the front row. Her grandmother smiled and gave her a small wave. Mina took a deep breath and began to speak. Her voice was quiet at first, but it grew stronger. When she finished, the room was silent for a moment. Then everyone started to clap. Mina let out a long breath and smiled. It was finally over, and it went well.""",
  choices=["nervous → relieved","bored → excited","calm → worried","hopeful → disappointed","angry → sorry"],
  answer=1,
  exp="앞부분의 'hands were cold', 'heart beat fast', 'What if I forget the words?'는 긴장(nervous)을, 마지막의 'let out a long breath and smiled', 'it went well'은 안도(relieved)를 보여 줍니다. ③은 순서가 거꾸로 된 오답이고, ④는 앞만 그럴듯한 오답입니다. 심경 유형은 '처음 감정'과 '마지막 감정'의 단서를 각각 찾는 것이 핵심입니다.")

q(type="필자의 주장", orig=20,
  stem="다음 글에서 필자가 주장하는 바로 가장 적절한 것은?",
  passage="""A child comes home after a hard day. You know they like ice cream, so a bowl may seem like an easy way to help. But before you offer it, ask what happened. Their knee may hurt. They may feel left out at school. They may just want someone to sit beside them and listen. A sweet snack cannot do those things for you. If you hand it over and walk away, the child may feel that you did not hear them. They might stay quiet the next time they need help. So stay with them for a little while. Listen to what they tell you, and give them time to answer. Then you can share a snack if you both want one. By taking their trouble seriously, you show them that they can ask for help again.""",
  choices=["아이에게 단 음식을 자주 주지 않도록 해야 한다.","힘든 일을 겪은 아이에게는 먼저 귀 기울여 이야기를 들어 주어야 한다.","아이가 스스로 문제를 해결할 때까지 기다려 주어야 한다.","아이의 건강을 위해 규칙적인 식사 습관을 길러 주어야 한다.","아이가 학교에서 겪은 일은 선생님과 먼저 상의해야 한다."],
  answer=2,
  exp="'before you offer it, ask what happened', 'So stay with them … Listen to what they tell you'처럼 명령문과 So 뒤에 주장이 드러납니다. ①은 간식(snack)이라는 소재만 빌린 오답입니다. 간식을 주지 말라는 것이 아니라, 들어 준 뒤에 나눌 수 있다고 했습니다. 주장 유형은 should, need to, 명령문, So/But 뒤의 문장에 주목하세요.")

q(type="글의 요지", orig=22,
  stem="다음 글의 요지로 가장 적절한 것은?",
  passage="""Words are important, but a face can tell us a lot too. When a friend says, "I am happy," we may look at the friend's eyes and smile. A real smile makes the words easy to believe. But what if the friend looks away and does not seem happy? We may start to wonder if the words are true. Our body can send a message without speaking. Think about a classmate who says, "I love working with you," but keeps looking at the door. You might feel that the classmate wants to leave. This does not mean that every quiet face is a bad sign. A shy person may smile less, even when speaking kindly. We should notice both the words and the body before we decide what someone means.""",
  choices=["친구의 기분을 알려면 직접 물어보는 것이 가장 좋다.","표정보다 말이 상대의 진심을 더 잘 보여 준다.","조용한 표정은 대부분 기분이 좋지 않다는 신호이다.","상대의 뜻을 판단할 때는 말과 함께 표정과 몸짓도 살펴야 한다.","친절한 말을 자주 하면 좋은 관계를 만들 수 있다."],
  answer=4,
  exp="마지막 문장 'We should notice both the words and the body before we decide what someone means.'가 요지입니다. ②는 글과 반대되는 내용이고, ③은 글에서 'This does not mean that every quiet face is a bad sign'이라고 직접 부정한 내용입니다. 요지 유형은 글의 마지막이나 should 문장을 우리말로 바꾼 선택지를 고르면 됩니다.")

q(type="글의 주제", orig=23,
  stem="다음 글의 주제로 가장 적절한 것은?",
  passage="""A fast bus is only useful when you can catch it. If it comes once an hour, you may wait much longer than you save on the ride. A slower bus that comes every few minutes could get you there first. You also have to know when the service starts and stops. A bus that does not run when your work ends cannot help you get home. A road is there whenever you get into a car, but a bus has to be on its way. That is why a map that tells you only how fast a bus goes can give you the wrong idea. If the bus will not come until after dark, the ride time tells only part of the story. We need to think about the time spent waiting as well as the time spent moving.""",
  choices=["ways to make buses run faster on busy roads","reasons why cars are better than buses for daily trips","how to read a bus map in a new city","the high cost of using public transport","the importance of waiting time in judging bus service"],
  answer=5,
  exp="글은 버스가 '얼마나 빨리 가는가'보다 '얼마나 자주 오는가(기다리는 시간)'가 중요하다고 말합니다. 마지막 문장 'think about the time spent waiting as well as the time spent moving'이 주제문입니다. ①은 글의 반대 방향, ②는 car라는 단어만 빌린 오답, ③은 map이라는 소재만 빌린 오답입니다.")

q(type="글의 제목", orig=24,
  stem="다음 글의 제목으로 가장 적절한 것은?",
  passage="""A town may have a small festival that means a lot to the people who live there. Leaders may want more visitors to come. The visitors can spend money on food, travel, and places to stay, so a bigger festival helps local shops and brings in money for the town. But there can be a cost. The new festival may start to look like events people can find almost anywhere. It may tell less of the story that made the old event important. Some people may stop coming or start a smaller festival on their own. A larger stage helps more people hear the story, but it can also make the story easy to miss. Growth can be good for a town only if it doesn't take away what people came to share.""",
  choices=["How to Bring More Visitors to Your Town","Bigger Festival, Smaller Story?","Local Shops: The Heart of Every Town","Why an Old Festival Should Never Change","The Best Food at a Small Festival"],
  answer=2,
  exp="축제가 커지면 돈과 방문객은 늘지만 축제의 원래 이야기(의미)는 작아질 수 있다는 글입니다. ②는 이를 대조와 물음표로 압축한 제목입니다. ①은 글의 앞부분만 반영했고, ④는 '절대 바뀌면 안 된다'로 지나치게 단정합니다. 최근 제목 유형은 이렇게 비유·대조·의문형 제목이 정답인 경우가 많습니다.")

q(type="도표 이해", orig=25,
  stem="다음 도표의 내용과 일치하지 않는 것은?",
  chart={"title":"How Students Got to School in 2016 and 2026","unit":"%","series":["2016","2026"],
         "rows":[["Walk",40,30],["Bus",25,35],["Car",15,25],["Bike",20,10]]},
  passage="""The above chart shows how students at one school got to school in 2016 and 2026. {1|In 2016, walking was the most popular way to get to school.} {2|In 2026, more students took the bus than walked to school.} {3|The percent of students who came by car was higher in 2026 than in 2016.} {4|In both years, coming by bike was the least popular way to get to school.} {5|In 2026, the percent of students who walked was three times as high as that of students who came by bike.}""",
  choices=["①","②","③","④","⑤"],
  answer=4,
  exp="2016년에 가장 낮은 것은 자전거(20%)가 아니라 자동차(15%)입니다. 따라서 '두 해 모두 자전거가 가장 인기가 없었다'는 ④는 도표와 맞지 않습니다. ⑤는 30%가 10%의 세 배이므로 맞습니다. 도표 유형은 '두 해 모두(In both years)', '세 배(three times)', '가장(most/least)' 같은 표현을 숫자로 하나씩 확인하세요.")

q(type="내용 불일치", orig=26,
  stem="Vitruvius에 관한 다음 글의 내용과 일치하지 않는 것은?",
  passage="""Vitruvius was an architect and engineer in ancient Rome. He lived more than 2,000 years ago. As a young man, he served in the army, and he built machines for war. Later, he wrote a long work about building. It was made up of ten books. In it, he said that a good building should be strong, useful, and beautiful. He also believed that an architect should study many subjects, such as mathematics, history, and music. His work is the only complete book on building that has survived from ancient times. Many years later, a famous artist made a drawing of the human body based on his ideas.""",
  choices=["고대 로마의 건축가이자 기술자였다.","젊은 시절 군대에서 전쟁용 기계를 만들었다.","건축에 관한 글을 다섯 권으로 썼다.","건축가는 여러 과목을 공부해야 한다고 믿었다.","그의 생각은 후대의 한 유명한 화가의 그림에 영향을 주었다."],
  answer=3,
  exp="'It was made up of ten books.'라고 했으므로 다섯 권이 아니라 열 권입니다. 내용 일치 유형의 선택지는 글의 순서대로 나오며, 오답은 숫자·순서·부정어를 살짝 바꾸어 만듭니다.")

q(type="안내문 일치", orig=28,
  stem="Winter Reading Camp에 관한 다음 안내문의 내용과 일치하는 것은?",
  notice={"title":"Winter Reading Camp",
          "lead":"Join us for a fun week of stories, games, and new friends!",
          "items":[["Who","Students from 10 to 13 years old"],
                   ["When","January 5 – January 9, 10:00 – 14:00"],
                   ["Where","City Library, Room 2"],
                   ["Activities",["Read a short book together and talk about it","Write and draw your own story","Act out a story with your friends on the last day"]],
                   ["Cost","$20 (Lunch is included.)"],
                   ["Notes",["Only 30 students can join.","You must sign up online by January 2.","Bring your own water bottle."]]]},
  passage="",
  choices=["10세 미만도 참가할 수 있다.","오후 4시까지 진행된다.","참가비에 점심 식사는 포함되지 않는다.","현장에서 바로 등록할 수 있다.","마지막 날에는 친구들과 이야기를 연극으로 표현한다."],
  answer=5,
  exp="Activities의 'Act out a story with your friends on the last day'와 일치합니다. ① 10~13세 ② 오후 2시까지 ③ 점심 포함(Lunch is included) ④ 1월 2일까지 온라인으로 등록해야 합니다. 안내문 유형은 선택지를 먼저 읽고, 대상·시간·비용·신청 방법을 표에서 하나씩 대조하면 빠릅니다.")

q(type="어법", orig=29,
  stem="다음 글의 밑줄 친 부분 중, 어법상 틀린 것은?",
  passage="""Staying alive was much harder for people long ago. Imagine a race in which you must jump over a new wall every year. The first walls are very tall, so many runners cannot get past {1|them}. Life was often like that race. Many babies did not live to see their first birthday. Even children who grew older still faced sickness, hunger, and danger. Wild animals also lose many of their babies before they {2|become} adults. Families could have several children, yet not all of them {3|living} long enough to have children of their own. Today, better food, clean water, and medical care help more people {4|survive} those early years. Because more children can grow up, the number of people in the world {5|has} become much larger.""",
  choices=["①","②","③","④","⑤"],
  answer=3,
  exp="③ 'not all of them'이 주어인데 문장에 동사가 없습니다. 과거의 일이므로 동사 lived가 되어야 합니다. ① them은 복수 명사 walls를 가리키므로 맞습니다. ④ help는 '목적어 + 동사원형'을 쓸 수 있으므로 survive가 맞습니다. ⑤ 'the number of + 복수명사'는 단수 취급하므로 has가 맞습니다(최근 자주 나오는 함정). 어법 유형은 '문장에 동사가 있는가', '주어와 동사의 수가 맞는가'를 먼저 확인하세요.")

q(type="어휘", orig=30,
  stem="다음 글의 밑줄 친 부분 중, 문맥상 낱말의 쓰임이 적절하지 않은 것은?",
  passage="""Bad things can happen to anyone, and it is normal to feel sad or angry. We cannot always change what happened, but we can sometimes change how we {1|think} about it. Imagine that two friends must move to a new school. One friend thinks only about leaving old friends behind. This child feels very {2|lonely} and afraid. The other friend also feels sad but thinks about meeting new people and learning new things. This child may feel a little {3|hope} as well. Both friends are facing the {4|different} change, yet their thoughts lead to different feelings. Looking at a hard event in another way does not mean saying that everything is wonderful. It means finding another part of the story that may help us move {5|forward}.""",
  choices=["①","②","③","④","⑤"],
  answer=4,
  exp="두 친구는 '같은' 일(새 학교로 전학)을 겪지만 생각이 달라 감정이 달라진다는 내용입니다. 뒤의 'yet their thoughts lead to different feelings'와 대조되려면 different가 아니라 same이 되어야 합니다. 어휘 유형은 yet, but 같은 대조 표현 앞뒤에서 반의어로 바꿔치기한 곳이 자주 정답이 됩니다.")

q(type="빈칸 추론 (낱말)", orig=31,
  stem="다음 빈칸에 들어갈 말로 가장 적절한 것을 고르시오.",
  passage="""A friend tells you how to get to a shop. You want clear steps and just enough detail to find it. If the friend talks about a different street for a long time, you may stop listening. Writing can work in much the same way. In a talk, the listener can look puzzled or ask you to explain a word, and you can change what you say. But a person reading your note may be far away and can't ask at once. So a good writer always keeps the <<>> in mind. A writer can try to imagine what that person already knows and what they will need next. They add a few words where help is needed, and they cut a part that pulls attention away from the point.""",
  choices=["reader","speed","length","title","grade"],
  answer=1,
  exp="말할 때는 듣는 사람이 바로 물어볼 수 있지만, 글은 읽는 사람이 멀리 있어 물어볼 수 없습니다. 그래서 좋은 작가는 '그 사람(읽는 사람)'이 무엇을 알고 무엇이 필요한지 상상한다고 했습니다. 빈칸 바로 뒤의 'that person'이 빈칸을 가리키는 단서입니다. 빈칸 유형은 빈칸 앞뒤 문장에서 같은 대상을 다시 가리키는 말을 찾으세요.")

q(type="빈칸 추론 (구)", orig=32,
  stem="다음 빈칸에 들어갈 말로 가장 적절한 것을 고르시오.",
  passage="""You may meet a few people from one school and have a bad time with them. It is easy to make a story in your mind about people who went there. The next person you meet from that school may fit that story before you know much about them. People often use stories to <<>>. A list of facts can be hard to remember. A story gives those facts a shape and a reason to belong together. That can help you understand an event. But it can also make you trust a broad idea based on very little. So we should notice the story we are using when we decide what new information means.""",
  choices=["forget facts they do not like","avoid people they do not know","remember long lists of numbers","share secrets with close friends","make sense of things that happen"],
  answer=5,
  exp="이야기는 흩어진 사실에 '모양과 함께 있을 이유'를 주어 사건을 이해하게 해 준다고 했습니다. 즉 사람들은 이야기를 이용해 '일어나는 일을 이해한다(make sense of)'. ③은 글에 나온 'A list of facts can be hard to remember'의 list, remember를 빌려 만든 매력적 오답입니다. 빈칸 유형에서는 글에 나온 단어를 그대로 쓴 선택지를 특히 조심하세요.")

q(type="무관한 문장", orig=35,
  stem="다음 글에서 전체 흐름과 관계 없는 문장은?",
  passage="""Water can look clear and still have things in it that people cannot see. So we cannot decide that water is safe just by looking at it. The rules for clean water change with the way we plan to use it. {1|Water for drinking must be very safe because it goes into our bodies.} {2|A farmer may need water that is safe for crops and soil.} {3|Drinking enough water every day helps you stay healthy and feel less tired.} {4|A large factory may use water to cool a machine, and that water does not always need to be as clean as drinking water.} {5|Scientists measure different things in the water and compare the results with safety limits for each use.} There is no single rule that is right for every kind of water use.""",
  choices=["①","②","③","④","⑤"],
  answer=3,
  exp="글은 '물의 쓰임에 따라 깨끗함의 기준이 다르다'는 내용입니다. ③은 물을 충분히 마시면 건강에 좋다는 내용으로, drinking이라는 같은 단어를 쓰지만 주제(용도별 수질 기준)에서 벗어납니다. 무관한 문장 유형은 '같은 단어, 다른 초점'인 문장이 정답인 경우가 많습니다.")

q(type="글의 순서", orig=36,
  stem="주어진 글 다음에 이어질 글의 순서로 가장 적절한 것을 고르시오.",
  given="History books often tell us about kings, leaders, and rich people. We know much about them because people wrote down their words and actions.",
  parts=[["A","This makes it hard to learn about the lives of workers, farmers, and people who had no power. So historians must look carefully at many kinds of records."],
         ["B","But most people in the past did not leave many letters or books. Some could not go to school, and others had little time to write. Their papers were also less likely to be kept in safe places."],
         ["C","For example, a law written by a ruler may also tell us something about the people who had to follow it. A short note, an old picture, or a story may offer another clue. By looking at these, historians can tell a fuller story about ordinary people."]],
  passage="",
  choices=["(A) − (C) − (B)","(B) − (A) − (C)","(B) − (C) − (A)","(C) − (A) − (B)","(C) − (B) − (A)"],
  answer=2,
  exp="주어진 글(왕·지도자는 기록이 많다) 뒤에는 But으로 대조하는 (B)(대부분의 사람은 기록을 남기지 못했다)가 옵니다. (A)의 'This makes it hard'의 This는 (B)의 내용을 가리키고, (A) 끝의 'many kinds of records'를 (C)가 For example로 구체화합니다. 순서 유형은 But, This, For example 같은 연결어와 지시어가 결정적 단서입니다.")

q(type="문장 삽입", orig=38,
  stem="글의 흐름으로 보아, 주어진 문장이 들어가기에 가장 적절한 곳을 고르시오.",
  given="His work helped people understand vaccines.",
  passage="""Many people once became very sick from diseases that doctors could not cure. Science has helped change this. [[1]] Doctors learned that some tiny living things can make people ill, and they also learned ways to stop these things from spreading. [[2]] Much later, a scientist named Alexander Fleming found a medicine called penicillin, which helped doctors fight some dangerous infections. [[3]] Long before Fleming, Edward Jenner learned that one illness could help protect people from a more dangerous illness. [[4]] A vaccine teaches the body how to fight certain diseases before a person becomes very sick. [[5]] Today, science, good care, and simple daily habits work together to keep people healthy.""",
  choices=["①","②","③","④","⑤"],
  answer=4,
  exp="주어진 문장의 His는 바로 앞에 나온 한 사람을 가리켜야 하고, vaccines를 처음 소개해야 합니다. ④ 앞의 Edward Jenner(병으로 더 위험한 병을 막는 방법)를 His가 받고, ④ 뒤의 'A vaccine teaches …'가 백신을 자세히 설명하므로 ④가 알맞습니다. 삽입 유형은 대명사(His, This, They)가 가리킬 대상이 바로 앞에 있는지를 확인하세요.")

q(type="요약문 완성", orig=40,
  stem="다음 글의 내용을 한 문장으로 요약하고자 한다. 빈칸 (A), (B)에 들어갈 말로 가장 적절한 것은?",
  passage="""A recording lets many people see the same show at different times. It can be cut and changed before anyone watches it. A live play or concert, however, happens while the audience is there. The people on stage can hear a laugh or feel the room grow very quiet. The people in the seats know that this evening will not happen again in exactly the same way. Something may go wrong, and something good may happen that no one planned. People in a hall can respond to what is happening that night. Watching a later recording can be enjoyable, but it offers a different experience.""",
  summary="Unlike a recording, each live show is <<(A)>> because the performers and the audience share a real place and time, and the show cannot be <<(B)>> in exactly the same way.",
  choices=["special … repeated","special … planned","perfect … repeated","boring … changed","perfect … watched"],
  choicesAB=[["special","repeated"],["special","planned"],["perfect","repeated"],["boring","changed"],["perfect","watched"]],
  answer=1,
  exp="라이브 공연은 그날 그 자리에서만 일어나고 '똑같이 다시 일어나지 않는다(will not happen again in exactly the same way)'고 했으므로 (A) special(특별한), (B) repeated(반복되는)가 알맞습니다. 글에서 '뭔가 잘못될 수도 있다'고 했으므로 perfect는 맞지 않습니다. 요약 유형은 본문의 표현을 다른 말로 바꾼(paraphrase) 단어를 고르는 것이 핵심입니다.")

assert len(Q)==17
from collections import Counter
print(Counter(x['answer'] for x in Q))
json.dump(Q,open('exam1.json','w'),ensure_ascii=False,indent=1)
