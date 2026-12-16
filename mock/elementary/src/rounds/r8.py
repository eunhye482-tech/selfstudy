# -*- coding: utf-8 -*-
# 초급 모의고사 8회 — 원본: 2025 고2 3월(2025-2-03) 지문 12개 + 새 지문 5개
import sys; sys.path.insert(0, '/home/user/work/rounds')
from lib import Round
R = Round(8)
q = R.q
S = '2025-2-03'

q(type="글의 목적", orig=18, stem="다음 글의 목적으로 가장 적절한 것은?",
  passage="""To All Students and Parents,
We hope you are excited about our school sports day. It was planned for this Monday, May 11. However, heavy rain is expected all day on Monday, and the school field is already very wet. To keep everyone safe, we have decided to hold sports day next Monday, May 18, instead. The time and the events will stay the same. Students should come to school in sports clothes and bring water and a hat. If the weather is bad again, we will send another message. Thank you for your understanding.
Sincerely,
Green Hill Middle School""",
  choices=["체육 대회 경기 종목을 소개하려고","체육 대회 날짜가 바뀌었음을 알리려고","운동장 공사 일정을 안내하려고","체육 대회 준비물을 사 달라고 부탁하려고","날씨에 따른 등교 시간 변경을 알리려고"],
  answer=2,
  exp="'we have decided to hold sports day next Monday, May 18, instead'가 핵심입니다. 비와 젖은 운동장은 날짜를 바꾼 이유이고, 시간과 종목은 그대로라고 했으므로 ①은 오답입니다.")

q(type="심경 변화", orig=19, stem="다음 글에 드러난 Joon의 심경 변화로 가장 적절한 것은?",
  passage="""The class game was almost over, and Joon's team needed only one more point to win. The teacher read the last question: "Are whales fish?" Joon knew the answer at once. He stood up before anyone else and called out, "Yes, they are!" He looked around, sure that his team was the winner. But the teacher moved her head from side to side. "Not quite. Whales breathe air like us, so they are not fish." The other team began to clap, and a few students began to laugh. Joon's face turned red. He sat down slowly and looked at his desk. "I should have thought for one more second,he said quietly.""",
  choices=["bored → excited","nervous → relieved","angry → calm","sad → happy","confident → ashamed"],
  answer=5,
  exp="'Joon knew the answer at once', 'sure that his team was the winner'에서 자신감(confident)이, 틀린 뒤 'face turned red', 'looked at his desk'에서 부끄러움(ashamed)이 드러납니다.")

q(type="필자의 주장", orig=20, source=(S, 20), stem="다음 글에서 필자가 주장하는 바로 가장 적절한 것은?",
  passage="""A sports fan may expect a player to work hard and treat the crowd well. But a fan also has a part to play. Think of two friends who sometimes help each other. If one friend always asks for help and never offers any, the friendship can feel unfair. The same question can come up when people follow a team. A fan might want a player to thank the crowd after a game. The fan can also give the player space when the player needs to leave. If the team loses, a fan can talk about the game without being cruel to anyone. A player is still a person after stepping off the field. Being a better fan begins with asking what a fan can give as well as what one hopes to get.""",
  choices=["선수는 경기 후 관중에게 감사 인사를 해야 한다.","팀이 졌을 때는 선수에게 분명히 실망을 표현해야 한다.","표를 산 팬은 선수에게 원하는 것을 요구할 수 있다.","팬도 선수를 한 사람으로 존중하며 자신의 역할을 다해야 한다.","친구 사이에는 도움을 주고받는 균형이 필요하다."],
  answer=4,
  exp="'a fan also has a part to play'와 마지막 문장이 주장입니다. ①은 팬이 바라는 것일 뿐 글의 주장이 아니고, ⑤는 비유로 든 예시입니다.")

q(type="글의 요지", orig=22, source=(S, 22), stem="다음 글의 요지로 가장 적절한 것은?",
  passage="""People often make promises so that they can do things together. Imagine that you and a friend plan to meet at the park on Saturday. You can make your plans because you believe your friend will come, even if something more fun comes up. Promises help people know what to expect from each other. A taxi driver takes a person to a place because the person agrees to pay at the end of the ride. A worker goes to work every day because the boss promises to pay at the end of the month. Without this trust, it would be much harder to plan a trip, do a job, or buy things. Our wishes may change from day to day, but a promise gives others a reason to count on us.""",
  choices=["약속을 지키는 믿음이 있기에 사람들은 함께 계획하고 일할 수 있다.","약속은 마음이 바뀌면 언제든 취소할 수 있다.","돈을 받기 전에 일을 해서는 안 된다.","친구와의 약속은 일보다 중요하다.","여행 계획은 미리 세울수록 좋다."],
  answer=1,
  exp="약속에 대한 믿음 덕분에 친구와의 계획, 택시, 직장 같은 일이 가능하다는 글입니다. 마지막 문장 'a promise gives others a reason to count on us'가 요지를 정리합니다.")

q(type="글의 주제", orig=23, source=(S, 23), stem="다음 글의 주제로 가장 적절한 것은?",
  passage="""You are walking in a park when a man smiles at you. You know his face, but you cannot think of his name. Why does this happen? Your brain can use memory in two different ways. First, it can tell you that something is not new to you. You may see a woman in a shop and feel sure that you have seen her before. This feeling is called recognition. It does not always bring back the whole story. The second way is called recall. When you recall something, you can remember details about it. You may suddenly remember that the woman was your music teacher and even remember her name. So knowing a face and remembering a name are not quite the same thing.""",
  choices=["ways to remember people's names","why faces are easier to forget than names","the difference between knowing something and remembering details","how music teachers help students remember","the reasons we feel shy with strangers"],
  answer=3,
  exp="얼굴을 '알아보는 것(recognition)'과 이름 같은 세부를 '떠올리는 것(recall)'이 다르다는 글입니다. ②는 글과 반대이고, ①은 글이 다루지 않는 방법을 묻습니다.")

q(type="글의 제목", orig=24, source=(S, 24), stem="다음 글의 제목으로 가장 적절한 것은?",
  passage="""Many people enjoy watching funny stories about families on television. These shows do more than make people laugh. They also show how life in society is changing. In some stories, a father thinks that only men should work outside the home. His daughter or wife may show him that women can do the same jobs as men. Sometimes a character says something unkind about a group of people. The other characters may point out his mistake, or his own actions may make him look silly. The audience laughs at his unfair ideas rather than at the people he dislikes. Instead of giving a long, serious lesson, the show uses humor to help people understand and respect others.""",
  choices=["Why Television Is Bad for Families","How to Write a Funny Story","Parents Know Best","Serious Lessons Work Better Than Jokes","Laugh Your Way to Respect"],
  answer=5,
  exp="가족 코미디는 웃음을 통해 사람들이 서로를 이해하고 존중하게 돕는다는 글입니다. ④는 글과 반대이고, ③은 예시 속 아버지의 잘못된 생각을 옮긴 오답입니다.")

q(type="도표 이해", orig=25, stem="다음 도표의 내용과 일치하지 않는 것은?",
  chart={"title": "Where Students Study", "unit": "%", "series": ["School days", "Saturday"],
         "rows": [["Home", 30, 50], ["Library", 15, 25], ["Cafe", 10, 20], ["School", 45, 5]]},
  passage="""The above chart shows where students at one school study on school days and on Saturday. {1|On school days, home was the most popular place to study.} {2|On Saturday, home was the most popular place to study.} {3|The percent of students who studied at the library was higher on Saturday than on school days.} {4|The percent of students who studied at a cafe on Saturday was twice as high as that on school days.} {5|The percent of students who studied at school on school days was nine times as high as that on Saturday.}""",
  choices=["①", "②", "③", "④", "⑤"], answer=1,
  exp="학교 가는 날 가장 많이 공부하는 장소는 집(30%)이 아니라 학교(45%)입니다. ⑤ 45%는 5%의 아홉 배이므로 맞습니다.")

q(type="내용 불일치", orig=26, stem="Aristotle에 관한 다음 글의 내용과 일치하지 않는 것은?",
  passage="""Aristotle was born in Greece more than 2,300 years ago. When he was 17 years old, he went to Athens to study with Plato, a famous thinker. He studied there for about 20 years. Later, he became the teacher of a young child from the family of a king who grew up to be Alexander the Great. After that, Aristotle started his own school in Athens. He and his students often walked around while they talked about ideas. Aristotle wrote about many subjects, such as science, animals, politics, and poetry. He watched animals carefully and described hundreds of them. His ideas shaped how people in Europe thought for more than a thousand years.""",
  choices=["17세에 Plato에게 배우러 Athens에 갔다.","약 20년 동안 Plato 밑에서 공부했다.","젊은 시절 Alexander 대왕에게 가르침을 받았다.","Athens에 자신의 학교를 세웠다.","과학, 동물, 정치, 시 등 여러 주제에 대해 글을 썼다."],
  answer=3,
  exp="'he became the teacher of a young child from the family of a king who grew up to be Alexander the Great'라고 했으므로 Aristotle이 Alexander를 가르쳤습니다. 가르친 사람과 배운 사람을 뒤바꾼 오답입니다.")

q(type="안내문 일치", orig=28, stem="Green Hill Science Fair에 관한 다음 안내문의 내용과 일치하는 것은?",
  notice={"title": "Green Hill Science Fair",
          "lead": "Show us your best science idea!",
          "items": [["When", "Monday, June 15, 9:00 – 16:00"],
                    ["Where", "Green Hill Middle School, Main Hall"],
                    ["Who", "All students at Green Hill Middle School"],
                    ["How to Join", ["Work alone or in a team of up to three students.", "Send your plan to your science teacher by June 1."]],
                    ["Prizes", "Prizes will be given to the top five ideas."],
                    ["Notes", ["Parents are welcome to visit from 14:00.", "Do not bring anything that uses fire."]]]},
  passage="",
  choices=["일요일에 열린다.","네 명이 한 팀으로 참가할 수 있다.","계획서는 6월 15일까지 내야 한다.","상위 다섯 개 작품에 상을 준다.","부모님은 오전부터 관람할 수 있다."],
  answer=4,
  exp="Prizes의 'Prizes will be given to the top five ideas.'와 일치합니다. ① 월요일 ② 최대 세 명 ③ 6월 1일까지 ⑤ 14시(오후 2시)부터 관람할 수 있습니다.")

q(type="어법", orig=29, source=(S, 29), stem="다음 글의 밑줄 친 부분 중, 어법상 틀린 것은?",
  passage="""When people meet for a meal, they often care more about being together than about the taste of the food. Think about a family dinner on a Sunday. Everyone {1|sits} around a table and shares stories about the week. The soup may be too hot, but the family can still have a wonderful time. At a birthday party, the cake helps {2|bringing} friends together. Yet the most important part of the party is not how sweet the cake {3|is}. It is the chance to show love and enjoy the company of others. One guest may love a dish {4|that} another guest does not like. Still, both can feel welcome at the same table. If we worry only about flavor, we may miss the real meaning of {5|sharing} food with others.""",
  choices=["①", "②", "③", "④", "⑤"], answer=2,
  exp="② help 뒤에는 (to) 동사원형이 오므로 bring이 되어야 합니다. ① Everyone은 단수이므로 sits, ③ 간접의문문 'how sweet the cake is', ④ 목적격 관계대명사 that, ⑤ 전치사 of 뒤 동명사 sharing이 맞습니다.")

q(type="어휘", orig=30, source=(S, 21), stem="다음 글의 밑줄 친 부분 중, 문맥상 낱말의 쓰임이 적절하지 않은 것은?",
  passage="""A small garden is a place where many living things share the same space. A person who grows food wants most of that space to be used for fruit and vegetables. But nature does not have the {1|same} goal. Grass and other plants can grow among the tomatoes and take some of their water and light. The gardener pulls out {2|unwanted} plants and puts up a fence to {3|protect} the food. This work must be done again and again. Think of a ball that you hold on the side of a hill. As soon as you let go, the ball begins to {4|roll} down. A garden is much like that ball. If the gardener stops working, the garden slowly changes on its own. A garden full of vegetables needs {5|little} care because nature moves toward a different balance when people leave it alone.""",
  choices=["①", "②", "③", "④", "⑤"], answer=5,
  exp="정원사가 손을 놓으면 정원이 저절로 바뀌므로, 채소밭은 '꾸준한(regular)' 돌봄이 필요합니다. 'This work must be done again and again'이 단서입니다.")

q(type="빈칸 추론 (낱말)", orig=31, source=(S, 35), stem="다음 빈칸에 들어갈 말로 가장 적절한 것을 고르시오.",
  passage="""When you find a new word in a book, you may look it up in a dictionary. The dictionary tells you what the word means by using other words. Imagine that you see the word giant for the first time. Your dictionary says that a giant is a very large person. If you know the words large and person, you can understand the new word. But what happens if you do not know those words? You may have to look them up too. Sometimes the next page gives you even more words that you do not know. A dictionary works best when you already know many common <<>>. It helps you move from something you know to something new.""",
  choices=["words","books","pictures","people","pages"],
  answer=1,
  exp="사전은 낱말을 다른 낱말로 설명하므로, 이미 흔한 '낱말(words)'을 많이 알아야 제대로 쓸 수 있습니다. ⑤는 'the next page'에서 빌린 함정입니다.")

q(type="빈칸 추론 (구)", orig=32, source=(S, 32), stem="다음 빈칸에 들어갈 말로 가장 적절한 것을 고르시오.",
  passage="""Many great scientists make more than one important discovery. Why do some people succeed again and again? One possible answer is that an early success makes later work easier. When a scientist makes a great discovery, other people begin to trust that scientist. It may become easier to get money, find good tools, and work with helpful partners. However, there is another possible answer. Some scientists may simply have a special talent. Their first discovery shows that they are very good at their work. Both ideas can explain why the same people often succeed. It is hard to tell whether success itself opens the next door or <<>>.""",
  choices=["makes scientists slow","helps them find partners","depends on money alone","shows a skill that was already there","comes only once in a life"],
  answer=4,
  exp="성공이 다음 성공의 문을 '열어 주는' 것인지, 아니면 원래 있던 '재능을 보여 줄' 뿐인지 구별하기 어렵다는 글입니다. ②는 첫 번째 설명(성공이 돕는다)의 내용이라 빈칸의 대조와 맞지 않습니다.")

q(type="무관한 문장", orig=35, source=(S, 36), stem="다음 글에서 전체 흐름과 관계 없는 문장은?",
  passage="""Every country wants its people to have enough food. Some countries try to grow most of their food on their own farms. But this is not the only way to make sure that people can eat well. {1|Plants need the right kind of weather and soil to grow.} {2|A hot country may grow bananas easily but have trouble growing other plants.} {3|Eating fruit every day is a good way to stay healthy.} {4|Even a country with many large farms cannot grow every kind of food well.} {5|It can buy food from other countries instead.} By growing the foods that do well at home and buying other foods from abroad, a country can keep enough food available.""",
  choices=["①", "②", "③", "④", "⑤"], answer=3,
  exp="글은 '모든 음식을 직접 기를 필요 없이 다른 나라에서 사 올 수 있다'는 내용입니다. ③은 과일을 먹으면 건강해진다는 이야기로 흐름에서 벗어납니다.")

q(type="글의 순서", orig=36, source=(S, 38), stem="주어진 글 다음에 이어질 글의 순서로 가장 적절한 것을 고르시오.",
  given="Science begins with a question. Imagine that you want to know why one plant grows faster than another.",
  parts=[["A", "You could grow two plants with the same soil and water but give them different amounts of light. Then you can measure their growth and compare the results."],
         ["B", "You may think that the amount of light is the reason. This idea is a guess, and you need to test it before you can trust it."],
         ["C", "If the results do not support your idea, you may need to change it. Perhaps the temperature also matters, so you can make a new plan and try again."]],
  passage="",
  choices=["(A) − (C) − (B)", "(B) − (A) − (C)", "(B) − (C) − (A)", "(C) − (A) − (B)", "(C) − (B) − (A)"], answer=2,
  exp="질문 뒤에 (B) 추측(빛 때문일 것)과 시험이 필요하다는 말, (A) 그 시험 방법과 결과 비교, (C) 'the results'가 맞지 않으면 생각을 바꾼다는 순서입니다.")

q(type="문장 삽입", orig=38, source=(S, 33), stem="글의 흐름으로 보아, 주어진 문장이 들어가기에 가장 적절한 곳을 고르시오.",
  given="The words may come more slowly when you cannot show the turns as you speak.",
  passage="""Watch what your hands do when you tell a story. You may move them before you have found the next word. [[1]] Imagine telling a friend how to find a room at school. [[2]] Your hand may show a turn before you say which way to go. [[3]] Hands do not think by themselves, but moving them can help you find a word. [[4]] Try explaining the way again while keeping your hands still. [[5]] Moving your hands may help you remember the order of the turns. A hand movement can do part of the work of thinking, though we hardly notice it.""",
  choices=["①", "②", "③", "④", "⑤"], answer=5,
  exp="⑤ 앞은 '손을 움직이지 말고 다시 설명해 보라'는 제안이고, 주어진 문장은 그 결과(말이 더 느리게 나옴)입니다. ⑤ 뒤 문장은 그 이유를 설명합니다.")

q(type="요약문 완성", orig=40, source=(S, 31), stem="다음 글의 내용을 한 문장으로 요약하고자 한다. 빈칸 (A), (B)에 들어갈 말로 가장 적절한 것은?",
  passage="""Music is not just for people who can play very well. In the 1950s, friends could start a band without buying expensive things. They could use old pans, spoons, or a used guitar to make a beat. They did not need years of lessons to enjoy playing together. This new way of thinking gave ordinary people a chance to share their ideas. In the 1970s, some bands showed that a simple song could be powerful even when the players were not experts. People who once felt left out could now join in and create something new. Making music gave them freedom and confidence. Music became a door that more people could open.""",
  summary="As music became <<(A)>> to ordinary people, it gave them a chance to express themselves and the <<(B)>> to feel that their voices mattered.",
  choices=["open … confidence","closed … confidence","open … money","expensive … lessons","difficult … freedom"],
  choicesAB=[["open", "confidence"], ["closed", "confidence"], ["open", "money"], ["expensive", "lessons"], ["difficult", "freedom"]],
  answer=1,
  exp="비싼 악기나 오랜 수업 없이도 누구나 음악을 할 수 있게 되었으니 음악이 '열려(open)' 있었고, 사람들은 '자신감(confidence)'을 얻었다고 했습니다.")

R.finish(["heavy", "field", "event", "understanding", "whales", "confident", "ashamed", "fan", "crowd", "treat", "cruel", "unfair", "promise", "trust", "count on", "recognition", "recall", "detail", "society", "character", "unkind", "silly", "humor", "respect", "percent", "politics", "poetry", "describe", "fair", "prize", "fire", "taste", "company", "guest", "flavor", "vegetable", "fence", "roll", "balance", "dictionary", "giant", "discovery", "succeed", "talent", "partner", "abroad", "available", "temperature", "measure", "movement", "order", "freedom", "confidence", "expert", "create"],
         mean={"understanding": "이해", "unkind": "불친절한", "vegetable": "채소", "whales": "고래(복수)", "cheer": "환호하다", "fan": "팬, 지지자", "treat": "대하다", "cruel": "잔인한", "count on": "~을 믿다, 의지하다", "recognition": "알아봄, 인식", "recall": "기억해 내다", "character": "등장인물", "silly": "어리석은, 우스운", "humor": "유머", "prince": "왕자", "politics": "정치", "poetry": "시", "company": "함께 있음; 회사", "guest": "손님", "flavor": "맛, 풍미", "fence": "울타리", "roll": "구르다", "balance": "균형", "giant": "거인", "talent": "재능", "partner": "동료, 협력자", "abroad": "해외에서", "available": "구할 수 있는", "expert": "전문가", "order": "순서", "fire": "불", "event": "행사, 일"})
