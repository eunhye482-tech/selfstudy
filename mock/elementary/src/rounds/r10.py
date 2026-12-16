# -*- coding: utf-8 -*-
# 초급 모의고사 10회 — 원본: 2024 고2 9월(2024-2-09) 지문 12개 + 새 지문 5개
import sys; sys.path.insert(0, '/home/user/work/rounds')
from lib import Round
R = Round(10, allow=['Pablo', 'Paris', 'Kroeber', 'Han', 'Yuna', 'Minho'])
q = R.q
S = '2024-2-09'

q(type="글의 목적", orig=18, stem="다음 글의 목적으로 가장 적절한 것은?",
  passage="""To the Driver of the Green Hill School Bus,
We are the parents of Yuna, a student who takes your bus to Green Hill Middle School every morning. Last Tuesday, Yuna left her school bag on the bus. Her books, her homework, and the phone she uses to call us were all inside. She was very worried when she got home. That evening, you came to our house and brought the bag back to her. Nothing was missing. You did not have to do this after a long day of work, but you did. Yuna now says that you are the best driver in the town. We want to thank you from our hearts for your kindness.
Best wishes,
The Parents of Yuna""",
  choices=["버스에서 잃어버린 물건을 신고하려고","버스 노선의 변경을 요청하려고","버스 기사의 근무 시간을 문의하려고","잃어버린 가방을 찾아 준 것에 감사하려고","학생들의 버스 이용 예절을 안내하려고"],
  answer=4,
  exp="마지막 문장 'We want to thank you ... for your kindness.'가 목적입니다. 가방을 잃어버린 일은 감사하게 된 배경이므로 ①은 오답입니다.")

q(type="심경 변화", orig=19, stem="다음 글에 드러난 Mina의 심경 변화로 가장 적절한 것은?",
  passage="""Mina came home from school and went straight to her room. On her desk, the model house she had worked on for two weeks was broken. The roof was lying on the floor. "Minho!" she called to her little brother. "Did you do this? You know that was for the science contest!" Her face turned hot, and she did not want to look at him. Minho came in slowly with something behind his back. "I wanted to make a little garden for your house," he said in a small voice. "But I hit the roof by mistake." He showed her a tiny paper tree with green leaves. Mina looked at the tree, and then at his sad face. She sat down next to him. "Sorry, I should not have spoken like that," she said quietly.""",
  choices=["angry → sorry","calm → excited","proud → bored","worried → relieved","happy → lonely"],
  answer=1,
  exp="망가진 모형을 보고 동생에게 소리치며 'Her face turned hot'에서 화(angry)가, 동생이 선물을 만들려다 실수했다는 걸 알고 'Sorry, I should not have spoken like that'에서 미안함(sorry)이 드러납니다.")

q(type="필자의 주장", orig=20, source=(S, 20), stem="다음 글에서 필자가 주장하는 바로 가장 적절한 것은?",
  passage="""Telling a worried child that there is nothing to worry about may not help at all. The child may still feel the same way after hearing those words. Think of a student who keeps thinking about a talk they have to give at school. Instead of saying "Don't worry," an adult can ask what small part of the talk the student could practice now. The student might choose to read the first few lines aloud. For a few minutes, the student has a job to do besides thinking about what might go wrong. This shows that a person can take a step without waiting for the feeling to change first. Adults should help children see that they can do the next helpful thing even while the worry is still there.""",
  choices=["아이에게 걱정할 필요가 없다고 분명히 말해 주어야 한다.","발표를 잘하려면 원고를 처음부터 끝까지 외워야 한다.","걱정이 사라질 때까지 기다린 후에 행동해야 한다.","어른은 아이가 걱정하는 이유를 자세히 물어야 한다.","어른은 아이가 걱정 속에서도 작은 행동을 하도록 도와야 한다."],
  answer=5,
  exp="마지막 문장 'Adults should help children see that they can do the next helpful thing ...'이 주장입니다. ①은 글이 효과가 없다고 한 방법이고, ③은 'without waiting for the feeling to change'와 반대입니다.")

q(type="글의 요지", orig=22, source=(S, 22), stem="다음 글의 요지로 가장 적절한 것은?",
  passage="""When something unusual happens, people want to know what is going on. Imagine waiting for a train that is very late. People who usually sit quietly may begin to ask one another why it has not come. If a station worker gives a clear answer, everyone can relax. But if there is no announcement, people may share whatever they have heard. Someone may say the line is closed even though nobody has checked. Another person may pass that story on to help a friend get home. The story can reach many people long before a true answer comes. The same thing can happen at school or at work. When people cannot find an answer they trust, a story that nobody has checked can spread very quickly.""",
  choices=["기차가 늦을 때는 다른 교통수단을 이용해야 한다.","낯선 사람과 대화하면 새로운 정보를 얻을 수 있다.","믿을 만한 답이 없을 때 확인되지 않은 이야기가 빠르게 퍼진다.","역 직원은 승객에게 친절하게 대해야 한다.","친구를 돕기 위한 거짓말은 이해할 수 있다."],
  answer=3,
  exp="마지막 문장이 요지입니다. 기차 지연은 예시일 뿐이므로 ①·④는 예시에서 빌린 함정이고, ⑤는 글이 평가하지 않은 내용입니다.")

q(type="글의 주제", orig=23, source=(S, 36), stem="다음 글의 주제로 가장 적절한 것은?",
  passage="""Imagine a group trying to solve a problem at school. One person sees a solution before anyone else and explains it well. The group is glad to have the help. But some members may also feel nervous about making a mistake in front of that person. The person may seem too good at everything to understand their trouble. Later, the same person makes a small mistake and laughs about it. The mistake does not change what the group thinks about the person's ability. But it changes how others feel when they talk to that person. They begin to feel more comfortable and ask questions more freely. Being good at something helps a group, and showing an ordinary mistake can make a capable person easier to be with.""",
  choices=["why capable people should never make mistakes","how a small mistake can make a capable person easier to approach","the best way to solve a problem in a group","why people laugh at others' mistakes","how to choose a good leader for a team"],
  answer=2,
  exp="능력 있는 사람의 작은 실수가 다른 사람들을 편하게 만들어 다가가기 쉽게 한다는 글입니다. ①은 글과 반대이고, ③은 예시의 상황만 옮긴 오답입니다.")

q(type="글의 제목", orig=24, source=(S, 21), stem="다음 글의 제목으로 가장 적절한 것은?",
  passage="""A factory often needs to make the same thing in the same way every time. But a team trying to invent something new may need room to try different ways. Imagine a group asked to design a new kind of school bag. If everyone just follows the first plan, they may finish quickly without seeing how the bag could be better. One person might try a different handle, and another might move a pocket. Some ideas may fail when the group tests them, but a failed test can show what needs to change. In a large orchestra, players follow the notes written for them. In a jazz band, players listen and respond to one another while the music is happening. A creative team works best when it plays more like a jazz band.""",
  choices=["Follow the Plan and Finish Fast","Why Factories Need Strict Rules","How to Design a School Bag","Play Like a Jazz Band to Find New Ideas","Why an Orchestra Makes the Best Music"],
  answer=4,
  exp="새로운 것을 만드는 팀은 재즈 밴드처럼 서로 듣고 반응하며 여러 시도를 할 여지가 필요하다는 글입니다. ①은 글이 한계로 지적한 방식이고, ③은 예시에서 빌린 함정입니다.")

q(type="도표 이해", orig=25, stem="다음 도표의 내용과 일치하지 않는 것은?",
  chart={"title": "What Students Eat for Breakfast in 2016 and 2026", "unit": "%", "series": ["2016", "2026"],
         "rows": [["Rice", 45, 30], ["Bread", 25, 30], ["Fruit", 10, 15], ["Milk", 8, 5], ["Nothing", 12, 20]]},
  passage="""The above chart shows what students at one school ate for breakfast in 2016 and 2026. {1|In 2016, rice was the most popular breakfast.} {2|In 2026, the percent of students who ate bread was lower than that of students who ate rice.} {3|The percent of students who ate fruit was higher in 2026 than in 2016.} {4|Milk was the only breakfast below 8 percent in 2026.} {5|The percent of students who ate nothing for breakfast went up from 12 percent to 20 percent.}""",
  choices=["①", "②", "③", "④", "⑤"], answer=2,
  exp="2026년에는 빵과 밥이 모두 30%로 같으므로 '빵이 밥보다 낮았다'는 틀립니다. ④ 2026년 8% 미만은 우유(5%)뿐이므로 맞습니다.")

q(type="내용 불일치", orig=26, stem="Pablo Picasso에 관한 다음 글의 내용과 일치하지 않는 것은?",
  passage="""Pablo Picasso was born in 1881 in Spain. His father was an art teacher, and Pablo began to paint when he was a young child. At the age of 19, he went to Paris, the center of the art world at that time. For a few years, he painted sad pictures in many shades of blue. Later, he and another painter created a new style of art that showed things from many sides at once. Picasso did not stop at painting. He also made objects from metal and other materials. He kept working until he was over 90 years old, and he created many thousands of works of art. He died in France in 1973.""",
  choices=["아버지가 미술 교사였다.","19세에 Paris로 갔다.","한동안 푸른색으로 슬픈 그림을 그렸다.","다른 화가와 함께 새로운 화풍을 만들었다.","90세가 되기 전에 작품 활동을 그만두었다."],
  answer=5,
  exp="'He kept working until he was over 90 years old'라고 했으므로 90세가 넘도록 작업했습니다. 숫자 정보를 반대로 바꾼 오답입니다.")

q(type="안내문 일치", orig=28, stem="Green Hill Garden Day에 관한 다음 안내문의 내용과 일치하는 것은?",
  notice={"title": "Green Hill Garden Day",
          "lead": "Grow your own vegetables with your family!",
          "items": [["When", "Saturday, May 9, 10:00 – 12:00"],
                    ["Where", "Green Hill Community Garden"],
                    ["Who", "Children 7 to 12 years old with an adult"],
                    ["What We Do", ["Plant seeds of tomatoes in the soil", "Learn how to take care of plants"]],
                    ["Cost", "3 dollars for each child"],
                    ["Notes", ["Wear clothes that can get dirty.", "Each child can take home one small plant."]]]},
  passage="",
  choices=["오후에 진행된다.","어린이 혼자 참가할 수 있다.","토마토 씨앗을 심는다.","어른도 참가비를 내야 한다.","아이마다 화분 두 개를 가져갈 수 있다."],
  answer=3,
  exp="What We Do의 'Plant seeds of tomatoes in the soil'과 일치합니다. ① 오전 ② 어른과 함께 ④ 아이 1명당 3달러 ⑤ 작은 식물 하나를 가져갈 수 있습니다.")

q(type="어법", orig=29, source=(S, 34), stem="다음 글의 밑줄 친 부분 중, 어법상 틀린 것은?",
  passage="""A person can do a difficult move without being able to explain every part of it. Think of a person who {1|have tied} their shoes since they were very young. They can do it quickly without {2|saying} each step to themselves. If a child asks how to do it, the answer may leave out what one hand is doing. The person may have to slow down and watch their own hands to see what they {3|left} out. This is because many small choices have become habits through practice. A skilled person often lets the practiced pattern run on {4|its} own. So a short answer from an expert may work well for someone who already knows the skill, but a beginner still needs to see the parts and practice them one by one, {5|which} takes time.""",
  choices=["①", "②", "③", "④", "⑤"], answer=1,
  exp="① 주어 a person이 단수이므로 has tied가 되어야 합니다. ② 전치사 without 뒤 동명사 ③ 과거 left ④ pattern을 받는 its ⑤ 앞 절 전체를 받는 계속적 용법 which가 맞습니다.")

q(type="어휘", orig=30, source=(S, 31), stem="다음 글의 밑줄 친 부분 중, 문맥상 낱말의 쓰임이 적절하지 않은 것은?",
  passage="""Losing a contest feels bad. Imagine taking part in a contest where several students give short speeches. You hope to win, but the judges choose another student. If you learn that one judge {1|ignored} the rules, you may feel angry. You may also tell yourself that you lost because the contest was {2|unfair}. Now imagine the same result, but every judge followed the rules {3|carefully}. You might think the other speech really was {4|better} that day. That can be harder to accept, because you have less reason to blame the rules. So a fair process can be even more {5|comfortable} for the loser, since the result may seem to say something about themselves.""",
  choices=["①", "②", "③", "④", "⑤"], answer=5,
  exp="공정한 과정에서는 규칙 탓을 할 수 없어 결과를 받아들이기 '더 어렵다(harder to accept)'고 했으므로, 패자에게 더 '고통스러울(painful)' 수 있다고 해야 합니다.")

q(type="빈칸 추론 (낱말)", orig=31, source=(S, 37), stem="다음 빈칸에 들어갈 말로 가장 적절한 것을 고르시오.",
  passage="""A bee can dance to tell other bees where it found food. The movements can show the direction of the food and how far away it is. But the other bees do not all have to follow it. A bee that sees the dance may already know of another place to find food. It may use what it knows to decide whether the new trip is worth making. Some bees may go, and others may stay. A computer rule takes a set of numbers and returns an answer, but it does not decide whether the answer is good for its own life. For a bee, the dance is a message to consider, not an order. In the end, each bee makes its own <<>>.""",
  choices=["dance","food","hive","choice","rule"],
  answer=4,
  exp="춤은 '명령이 아닌 고려할 메시지'이고 어떤 벌은 가고 어떤 벌은 남으므로, 벌은 각자 '선택(choice)'을 합니다. ①·⑤는 글에 나온 낱말을 빌린 함정입니다.")

q(type="빈칸 추론 (구)", orig=32, source=(S, 40), stem="다음 빈칸에 들어갈 말로 가장 적절한 것을 고르시오.",
  passage="""Imagine hearing someone close by make a sound as if they need help. If you are alone, it may be difficult to decide what the sound means. With a friend there, you may feel braver about going to see what happened. In one study, children heard another child in trouble, either alone or with someone their age. The younger children were more likely to help when they were with another child. But the older children were less likely to help when someone their age was there. They talked less about the sound and showed less of their feelings. For younger children, a friend felt like support. For older children, a friend felt more like an audience. In short, <<>>.""",
  choices=["children always help more when they are alone","age can change how a friend nearby affects helping","older children do not care about others in trouble","friends make every child braver","children cannot hear sounds well when they are with friends"],
  answer=2,
  exp="같은 친구가 어린아이에게는 지지가, 큰 아이에게는 관중이 되므로 '나이에 따라 친구의 존재가 돕는 행동에 미치는 영향이 달라진다'가 결론입니다. ①·④는 한쪽 결과만 일반화한 오답입니다.")

q(type="무관한 문장", orig=35, source=(S, 38), stem="다음 글에서 전체 흐름과 관계 없는 문장은?",
  passage="""People can pick up habits from the people near them, but seeing something can also make people move away. {1|Solar panels can save a family a lot of money over many years.} {2|Think of a house with solar panels that the neighbors can see from the road.} {3|Someone who sees them may ask how they work and decide to get some too.} {4|But if a person looks ill, others may choose to stay farther away.} {5|That choice can reduce the chances for an illness to spread.} Seeing a new practice can make people want to try it, while seeing signs of an illness can make people keep their distance.""",
  choices=["①", "②", "③", "④", "⑤"], answer=1,
  exp="글은 '남의 모습을 보고 따라 하거나 멀리하게 되는 것'에 관한 내용입니다. ①은 태양광 패널이라는 같은 소재를 썼지만 비용 절약에 관한 이야기라 흐름에서 벗어납니다.")

q(type="글의 순서", orig=36, source=(S, 32), stem="주어진 글 다음에 이어질 글의 순서로 가장 적절한 것을 고르시오.",
  given="A style of clothes can look new every year and still follow a pattern across many years. Alfred Kroeber wanted to find this pattern.",
  parts=[["A", "Across many years, the skirt moved from a long style to a short one and then back again. The longest and shortest points were about fifty years apart."],
         ["B", "To do this, he collected pictures of evening clothes from many different years. He brought the pictures to the same scale so that he could compare the lengths."],
         ["C", "Then he measured parts such as the skirt and the line at the waist. His records covered nearly three hundred years, and they showed a slow pattern."]],
  passage="",
  choices=["(A) − (C) − (B)", "(B) − (A) − (C)", "(B) − (C) − (A)", "(C) − (A) − (B)", "(C) − (B) − (A)"], answer=3,
  exp="주어진 글의 '패턴을 찾고 싶었다' 다음에 (B) 'To do this' 사진을 모음, (C) 'Then' 측정하고 느린 패턴을 발견, (A) 그 패턴의 구체적 내용 순서입니다.")

q(type="문장 삽입", orig=38, source=(S, 35), stem="글의 흐름으로 보아, 주어진 문장이 들어가기에 가장 적절한 곳을 고르시오.",
  given="When those parts are removed to make white flour, the flour can lose fiber and other helpful material.",
  passage="""Food can lose some of what makes it healthy when it is processed. [[1]] Think of a grain before it is made into flour. [[2]] Different parts of the grain contain different amounts of helpful material. [[3]] Some of these parts are especially rich in what our bodies need. [[4]] So making food easier to use can also take something away. [[5]] Older ways of preparing food, such as letting grains sprout before they are eaten, can keep more of what is good in them.""",
  choices=["①", "②", "③", "④", "⑤"], answer=4,
  exp="④ 앞에서 곡물의 일부분이 몸에 필요한 것이 풍부하다고 했고, 주어진 문장의 'those parts'가 이를 받습니다. ④ 뒤 'So ... take something away'는 그 결론입니다.")

q(type="요약문 완성", orig=40, source=(S, 33), stem="다음 글의 내용을 한 문장으로 요약하고자 한다. 빈칸 (A), (B)에 들어갈 말로 가장 적절한 것은?",
  passage="""New tools can help a society produce far more than it did before. But that does not tell us who will get what it produces. Imagine a town where a new machine makes it possible to produce more goods each week. The owners of the machine may earn more when they sell what it makes. Some people may still have jobs that allow them to buy the goods. But other people may find that their kind of work is needed less. They can have less money even when the town is producing more. For many people, getting paid for work is the main way they can share in the town's wealth. More wealth can be good news, but we should also ask whether people still have a way to earn enough.""",
  summary="Even when new machines help a town <<(A)>> more goods, people need a way to <<(B)>> money in order to share in that wealth.",
  choices=["buy … spend","sell … save","use … borrow","need … find","produce … earn"],
  choicesAB=[["buy", "spend"], ["sell", "save"], ["use", "borrow"], ["need", "find"], ["produce", "earn"]],
  answer=5,
  exp="기계 덕분에 마을이 더 많이 '생산(produce)'해도, 사람들이 일해서 돈을 '벌(earn)' 방법이 없으면 그 부를 나누지 못한다는 글입니다.")

R.finish(["kindness", "missing", "model", "roof", "brother", "worry", "practice", "aloud", "unusual", "announcement", "spread", "solution", "capable", "ability", "comfortable", "factory", "invent", "design", "handle", "pocket", "respond", "creative", "breakfast", "percent", "style", "create", "material", "seed", "soil", "skilled", "habit", "beginner", "judge", "ignore", "unfair", "accept", "blame", "direction", "consider", "support", "audience", "illness", "distance", "measure", "scale", "grain", "flour", "remove", "produce", "goods", "earn", "wealth"],
         mean={"roof": "지붕", "announcement": "안내 방송, 발표", "capable": "유능한", "audience": "관중, 청중", "flour": "밀가루", "grain": "곡물"})
