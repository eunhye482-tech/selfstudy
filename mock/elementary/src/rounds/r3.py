# -*- coding: utf-8 -*-
# 초급 모의고사 3회 — 원본: 2026 고2 6월(2026-2-06) 지문 12개 + 새 지문 5개
import sys; sys.path.insert(0, '/home/user/work/rounds')
from lib import Round
R = Round(3)
q = R.q
S = '2026-2-06'

q(type="글의 목적", orig=18, stem="다음 글의 목적으로 가장 적절한 것은?",
  passage="""To All Dog Owners,
Green Hill Park is a place for everyone. Many families come here to walk, run, and play. We are happy that many of you also enjoy the park with your dog. However, some visitors have told us that their children were afraid when a dog came too close. Other people found dog waste on the paths. To keep the park safe and clean, please keep your dog close to you at all times. Also, bring a bag and clean up after your dog. A sign with these rules will be placed at every gate next week. Thank you for helping us make the park a nice place for all.
Sincerely,
The Park Manager""",
  choices=["공원에 새로 생긴 반려견 놀이터를 소개하려고","공원 운영 시간이 바뀌었음을 알리려고","공원 청소 봉사 활동에 참여를 권유하려고","공원에서 반려견과 함께 지켜야 할 규칙을 지켜 달라고 요청하려고","공원에 안내판을 세울 장소에 대한 의견을 구하려고"],
  answer=4,
  exp="'please keep your dog close to you at all times. Also, bring a bag and clean up after your dog.'가 요청의 핵심입니다. 앞의 불만 사례는 요청의 이유이고, 안내판(sign)은 부가 정보이므로 ⑤는 오답입니다.")

q(type="심경 변화", orig=19, stem="다음 글에 드러난 Mina의 심경 변화로 가장 적절한 것은?",
  passage="""Mina got up early on Saturday. Today was the day of the class picnic at the beach. She had made sandwiches with her mother the night before, and she could not wait to play in the sand with her friends. She put on her favorite hat and went to the window. Then her smile disappeared. Dark clouds covered the sky, and heavy rain was falling. A moment later, a message arrived from her teacher: "Because of the rain, there will be no picnic today." Mina sat down on her bed and looked at the box of sandwiches. "I was looking forward to this day all week," she said quietly.""",
  choices=["excited → disappointed","bored → curious","nervous → relieved","angry → calm","sad → proud"],
  answer=1,
  exp="소풍 날 'could not wait to play'에서 들뜬 마음(excited)이, 비 때문에 소풍이 취소된 뒤 'Her smile disappeared', 'I was looking forward to this day all week'에서 실망(disappointed)이 드러납니다. ③은 긍정적으로 끝나는 반대 방향 오답입니다.")

q(type="필자의 주장", orig=20, source=(S, 20), stem="다음 글에서 필자가 주장하는 바로 가장 적절한 것은?",
  passage="""A school music club had six very good players. Each child could play a song well alone. But when they played together, the music sounded strange. One child played too fast, and another started too late. The teacher said, "Being good alone is not the same as being good together." The children made a plan. They chose one leader, agreed on a speed, and practiced starting at the same time. Soon their music became much better. A soccer team can have the same problem. Every player may run fast, but the team will lose if no one passes the ball. Good people need a shared plan and clear jobs. When you work with others, do not look only at what each person can do. Look at how everyone works together.""",
  choices=["실력을 키우려면 혼자 연습하는 시간을 늘려야 한다.","팀의 성공을 위해서는 가장 뛰어난 사람을 지도자로 뽑아야 한다.","운동과 음악을 함께 배우면 협동심이 길러진다.","어려운 일은 실력 있는 몇 사람에게 맡기는 것이 효율적이다.","함께 일할 때는 개인의 능력보다 서로 어떻게 협력하는지를 보아야 한다."],
  answer=5,
  exp="마지막 두 문장 'do not look only at what each person can do. Look at how everyone works together.'가 주장입니다. ②는 leader라는 단어만 빌린 오답이고, 글에서 지도자를 뽑은 것은 '함께 하기 위한 계획'의 일부입니다.")

q(type="글의 요지", orig=22, source=(S, 22), stem="다음 글의 요지로 가장 적절한 것은?",
  passage="""Mina saw a poster for a school prize game. Only one student out of a hundred could win, but she felt sure that she might be the lucky one. A chance can feel bigger than it really is. We remember exciting stories about winners, but we rarely hear about the many people who lose. This makes a rare event seem common. Imagine a box with one red ball and ninety-nine blue balls. If you pick one ball without looking, you might get red, but blue is much more likely. Before making a choice, ask how often something really happens. A story that is easy to remember is not the same as good evidence. You can still hope for a happy surprise, but it is wise to make plans based on the real chance.""",
  choices=["행운을 바라는 마음은 도전하는 용기를 준다.","결정을 내릴 때는 기억에 남는 이야기보다 실제 확률에 근거해야 한다.","당첨된 사람들의 이야기를 들으면 희망을 얻을 수 있다.","작은 숫자는 계산하기 어려우니 큰 숫자로 바꾸어 생각해야 한다.","놀이에서 이기려면 여러 번 도전해야 한다."],
  answer=2,
  exp="'Before making a choice, ask how often something really happens.'와 'it is wise to make plans based on the real chance'가 요지입니다. ③은 글이 경계하는 태도(기억에 남는 당첨 이야기)를 오히려 긍정한 오답입니다.")

q(type="글의 주제", orig=23, source=(S, 24), stem="다음 글의 주제로 가장 적절한 것은?",
  passage="""When we look up at the stars at night, we see tiny lights in the dark sky. But the light does not reach our eyes at once. It travels through space, and this trip can take a very long time. The light we see today began its journey long ago. Even light from a nearby star needs several years to arrive. A star far away may show us what it looked like hundreds of years ago. When we watch those lights, we are looking at an old picture of space. We cannot visit the distant past with a machine, but we can learn about it by studying light. Looking farther into space can mean looking farther into the past.""",
  choices=["ways to find stars in a dark sky","why some stars are brighter than others","machines that help us travel through space","how the light of stars lets us see into the past","the reasons why the night sky is dark"],
  answer=4,
  exp="별빛은 오랜 시간 우주를 지나 도착하므로, 별을 보는 것은 '과거의 모습'을 보는 것이라는 글입니다. 마지막 문장이 주제문입니다. ③은 machine이라는 단어를 빌린 오답으로, 글은 기계로는 과거에 갈 수 없다고 했습니다.")

q(type="글의 제목", orig=24, source=(S, 31), stem="다음 글의 제목으로 가장 적절한 것은?",
  passage="""A town has an old square in its center. Many years ago, people came there to buy bread, cloth, and tools. Today, they buy coffee, flowers, and phone cases. The goods have changed, but the square is still busy. Why does this place last so long? A square is an open space where people can meet, walk, talk, and sell things. A shop that once sold books might become a small restaurant. Later, it might turn into a repair shop. The building stays, but its use changes with people's needs. A city does not have to know exactly what people will want in the future. It needs places that can be used in many ways. That is one reason old squares can remain useful for hundreds of years.""",
  choices=["Old Squares: Open to Every Change","Why Online Shopping Is Taking Over","The Best Coffee Shops in Town","How to Build a Modern City Center","Old Buildings Should Be Taken Down"],
  answer=1,
  exp="광장은 여러 용도로 쓰일 수 있는 열린 공간이라 시대가 바뀌어도 오래 쓰인다는 글입니다. ①이 이를 압축합니다. ⑤는 글과 반대(건물은 그대로 두고 쓰임만 바뀜)이고, ③은 coffee라는 소재만 빌린 오답입니다.")

q(type="도표 이해", orig=25, stem="다음 도표의 내용과 일치하지 않는 것은?",
  chart={"title": "Where Students Want to Go on a School Trip", "unit": "%", "series": ["Class 1", "Class 2"],
         "rows": [["Beach", 35, 25], ["Museum", 15, 30], ["Mountain", 30, 20], ["Zoo", 20, 25]]},
  passage="""The above chart shows where students in Class 1 and Class 2 want to go on a school trip. {1|In Class 1, the beach was the most popular place.} {2|The percent of students who chose the museum in Class 2 was twice as high as that in Class 1.} {3|The percent of students who chose the mountain was higher in Class 1 than in Class 2.} {4|In Class 2, the zoo was less popular than the mountain.} {5|In Class 1, the percent of students who chose the zoo was lower than that in Class 2.}""",
  choices=["①", "②", "③", "④", "⑤"], answer=4,
  exp="2반에서 동물원(Zoo)은 25%, 산(Mountain)은 20%이므로 동물원이 산보다 인기가 적다는 ④는 틀립니다. ② 15%와 30%는 두 배이므로 맞습니다. 어느 반(Class 1/Class 2)에 대한 비교인지 먼저 확인하세요.")

q(type="내용 불일치", orig=26, stem="Isaac Newton에 관한 다음 글의 내용과 일치하지 않는 것은?",
  passage="""Isaac Newton was born in England in 1643. When he was a university student, a serious sickness spread, and his university was closed for a while. During that time, Newton studied at home and worked on many new ideas. Later, he explained how things move and why things fall to the ground. He also built new telescopes that were smaller than older ones. In 1687, he wrote a famous book about motion and gravity. His ideas changed the way people understood the Earth, the Moon, and the stars. Newton later became the president of an important science society in England. He died in 1727.""",
  choices=["1643년에 영국에서 태어났다.","대학생 때 대학이 문을 닫자 고향에서 연구를 이어 갔다.","기존의 것보다 더 큰 새로운 망원경을 만들었다.","1687년에 운동과 중력에 관한 책을 썼다.","영국의 한 중요한 과학 단체의 회장이 되었다."],
  answer=3,
  exp="'new telescopes that were smaller than older ones'라고 했으므로 '더 큰'이 아니라 '더 작은' 망원경입니다. 내용 일치 유형은 비교 표현(smaller/bigger)을 바꿔 오답을 자주 만듭니다.")

q(type="안내문 일치", orig=28, stem="Green Hill Photo Contest에 관한 다음 안내문의 내용과 일치하는 것은?",
  notice={"title": "Green Hill Photo Contest",
          "lead": "Show us the beauty of our town!",
          "items": [["Who", "Middle school students who live in Green Hill"],
                    ["Theme", "Your Favorite Place in Our Town"],
                    ["How to Join", ["Take one photo by yourself.", "Write a short story about your photo.", "Send them on our website by May 31."]],
                    ["Prizes", ["First place: $100", "Second place: $50", "Third place: a book"]],
                    ["Notes", ["Each student can send only one photo.", "Winners will be shown on our website on June 15."]]]},
  passage="",
  choices=["Green Hill에 사는 고등학생도 참가할 수 있다.","사진은 다른 사람이 찍어 준 것도 된다.","사진과 함께 학교 추천서를 내야 한다.","3등에게는 상금 50달러를 준다.","수상자는 6월 15일에 웹사이트에 발표된다."],
  answer=5,
  exp="Notes의 'Winners will be shown on our website on June 15.'와 일치합니다. ① 중학생만 ② 직접 찍은 사진 ③ 사진에 대한 짧은 글 ④ 3등은 책, 50달러는 2등입니다.")

q(type="어법", orig=29, source=(S, 29), stem="다음 글의 밑줄 친 부분 중, 어법상 틀린 것은?",
  passage="""People like to save money when they shop. That is why many stores give customers coupons. A coupon is a small paper or message that {1|promises} a lower price. Imagine that a shoe shop sends two kinds of coupons. One really takes money off the price. The other has a mistake and gives no discount at all. You might think that nobody would use the second one. But some people may still visit the shop because they see the word coupon and {2|expect} a good deal. This happens because our brains like easy rules. We learn that coupons usually mean savings, so we act {3|quick}. Easy rules help us {4|make} many choices during a busy day. Still, before buying something, we should ask {5|whether} we truly need the item.""",
  choices=["①", "②", "③", "④", "⑤"], answer=3,
  exp="③ 동사 act를 꾸미므로 부사 quickly가 되어야 합니다. ① 주어 a small paper or message(단수)를 받는 관계절이므로 promises, ② see와 병렬이므로 expect, ④ help + 목적어 + 동사원형, ⑤ '~인지 아닌지'를 뜻하는 whether가 맞습니다. 형용사/부사 유형은 꾸미는 대상이 명사인지 동사인지 확인하세요.")

q(type="어휘", orig=30, source=(S, 34), stem="다음 글의 밑줄 친 부분 중, 문맥상 낱말의 쓰임이 적절하지 않은 것은?",
  passage="""In a big city, land is very expensive. A small food seller needs a place to work, but renting a shop can cost a lot of money. This is why some people sell food from a cart on the street. A cart is small, and the seller can move it to a place where many people walk. Imagine two people who sell the same sandwiches. One pays high rent for a large shop. The other uses a small cart. Both must buy bread and spend time preparing meals. Yet the cart seller spends much {1|more} money on space. That saving can help the seller keep prices {2|low} or earn more from each sale. Of course, a cart has {3|limits}. It cannot hold many tables, and bad weather may {4|stop} sales. Still, when city land is {5|costly}, a small cart can be a smart choice.""",
  choices=["①", "②", "③", "④", "⑤"], answer=1,
  exp="수레로 파는 사람은 비싼 가게를 빌리지 않으므로 공간에 '훨씬 적은(less)' 돈을 씁니다. 바로 뒤의 'That saving(그 절약)'이 단서입니다. 어휘 유형은 앞뒤 문장과 논리가 맞는지 확인하세요.")

q(type="빈칸 추론 (낱말)", orig=31, source=(S, 21), stem="다음 빈칸에 들어갈 말로 가장 적절한 것을 고르시오.",
  passage="""Close your eyes and think of a big red apple. You may see it in your mind even though there is no apple in front of you. This is useful. Before you cross a busy road, you can imagine what might happen if a car comes. You can practice an idea without taking a real risk. But the pictures in your head are not the same as real life. Think about a day when you are very hungry. You can imagine a large table full of warm bread and soup, but it cannot fill your stomach. If thinking about food made you feel full, you might forget to eat and become sick. Our imagination helps us make plans, but it also leaves us with a reason to <<>>. We can dream about learning to swim, yet we must enter the water to learn.""",
  choices=["rest","dream","act","wait","forget"],
  answer=3,
  exp="머릿속 음식은 배를 채우지 못하므로 실제로 먹어야 하고, 수영도 물에 들어가야 배울 수 있습니다. 상상은 계획을 돕지만 '행동할(act)' 이유를 남겨 둔다는 뜻입니다. ②는 바로 뒤 문장의 dream을 빌린 함정입니다.")

q(type="빈칸 추론 (구)", orig=32, source=(S, 33), stem="다음 빈칸에 들어갈 말로 가장 적절한 것을 고르시오.",
  passage="""Imagine a group of rabbits living in a cold place. Rabbits with thicker fur may stay warm more easily. They may have a better chance to live and raise young. After many generations, thick fur may become common in that group. But the weather does not stay the same forever. Suppose the area becomes warmer over many years. Now rabbits with very thick fur may get too hot, and rabbits with lighter fur may do better. Over many generations, the group may change again. This shows that evolution does not always <<>>. A feature that helps today may become less useful later.""",
  choices=["take a long time","move in one direction","happen to small animals","depend on the weather","make animals stronger"],
  answer=2,
  exp="추운 곳에서는 두꺼운 털이, 따뜻해지면 얇은 털이 유리해져 무리가 다시 변합니다. 즉 진화는 '한 방향으로만' 가지 않습니다. ④는 글의 내용(날씨가 영향을 줌)과 어긋나며, ①은 글에 나온 사실이지만 빈칸 뒤 문장과 이어지지 않습니다.")

q(type="무관한 문장", orig=35, source=(S, 37), stem="다음 글에서 전체 흐름과 관계 없는 문장은?",
  passage="""Imagine walking in a quiet park when you suddenly hear a loud sound. You may stop moving, hold your breath, and look around. Your body is trying to keep you safe. {1|Staying still can help you hide from danger, while listening carefully can help you find where the sound came from.} {2|People learned these quick reactions long ago, and our bodies still use them today.} {3|When you see that the sound came from a falling branch, you can relax.} {4|This short response is useful because it ends when the danger is gone.} {5|Parks with many trees give people cool air and a good place to walk.} The goal is not to stop feeling fear. What matters is being able to feel safe again after the danger has passed.""",
  choices=["①", "②", "③", "④", "⑤"], answer=5,
  exp="글은 갑작스러운 소리에 대한 몸의 두려움 반응과 그 반응이 위험이 사라지면 끝나는 것이 중요하다는 내용입니다. ⑤는 공원이 주는 좋은 점으로, park라는 소재만 같고 흐름에서 벗어납니다.")

q(type="글의 순서", orig=36, source=(S, 36), stem="주어진 글 다음에 이어질 글의 순서로 가장 적절한 것을 고르시오.",
  given="Wild animals work hard every day just to stay alive. They must find food and water, stay safe, and care for their young.",
  parts=[["A", "Over many years, however, people learned better ways to hunt. They watched animals closely, worked together, and made useful tools."],
         ["B", "Long ago, early humans faced the same problem. They walked far to find animals and plants to eat, and their days were filled with work and worry."],
         ["C", "Thanks to these clever ideas, they could find food with less effort. Families could then rest, talk, teach children, and enjoy games."]],
  passage="",
  choices=["(A) − (C) − (B)", "(B) − (A) − (C)", "(B) − (C) − (A)", "(C) − (A) − (B)", "(C) − (B) − (A)"], answer=2,
  exp="(B)의 'the same problem'은 주어진 글의 동물들이 겪는 어려움을 가리킵니다. (A)는 however로 사람들이 더 나은 사냥법을 배웠다고 전환하고, (C)의 'these clever ideas'가 (A)의 방법들을 받습니다. 그래서 (B)−(A)−(C)입니다.")

q(type="문장 삽입", orig=38, source=(S, 32), stem="글의 흐름으로 보아, 주어진 문장이 들어가기에 가장 적절한 곳을 고르시오.",
  given="They used a soft brush to touch small plants in a lab.",
  passage="""Plants may look quiet, but they notice when something touches them. A small plant cannot run away from danger. Instead, it can change the way it grows. [[1]] Imagine a young plant beside a busy path, where people brush its leaves each day. The plant may use more of its energy to stay safe and less to grow tall. [[2]] Scientists wanted to learn how this works. [[3]] Then they looked inside the plants to see what had changed. [[4]] Even a gentle touch could send a message through the plant. [[5]] When the plants were touched again and again, they grew upward more slowly.""",
  choices=["①", "②", "③", "④", "⑤"], answer=3,
  exp="주어진 문장의 They는 바로 앞의 Scientists를 가리키고, ③ 뒤의 'Then they looked inside the plants'는 붓으로 만진 '다음' 단계입니다. 그래서 ③이 알맞습니다. 삽입 유형은 Then, They 같은 연결 단서를 앞뒤로 확인하세요.")

q(type="요약문 완성", orig=40, source=(S, 39), stem="다음 글의 내용을 한 문장으로 요약하고자 한다. 빈칸 (A), (B)에 들어갈 말로 가장 적절한 것은?",
  passage="""A company can tell customers that it wants to make the world better. These promises can sound wonderful. But words and actions are not the same thing. Imagine a shoe company that puts a message about helping nature on every box. It spends a lot of money on posters, yet it does little to reduce waste in its factories. People may like the message at first, but they may later ask what the company has really done. A more responsible company starts by changing how it works. If customers discover that a brand only wanted attention, they may stop trusting it. Trust grows when a company's behavior matches the story it tells.""",
  summary="People <<(A)>> a company that promises to do good only when its <<(B)>> match its words.",
  choices=["trust … actions","trust … posters","doubt … actions","ignore … prices","ignore … posters"],
  choicesAB=[["trust", "actions"], ["trust", "posters"], ["doubt", "actions"], ["ignore", "prices"], ["ignore", "posters"]],
  answer=1,
  exp="'Trust grows when a company's behavior matches the story it tells.'를 요약하면 (A) trust, (B) actions(행동)입니다. ②의 posters는 글에서 '말뿐인 홍보'의 예이므로 반대 의미입니다.")

R.finish(["owner", "waste", "gate", "picnic", "disappointed", "look forward to", "favorite", "leader", "agree", "practice", "shared", "chance", "rare", "common", "evidence", "wise", "journey", "distant", "past", "square", "cloth", "goods", "remain", "percent", "museum", "university", "sickness", "explain", "telescopes", "motion", "gravity", "society", "contest", "prize", "theme", "coupon", "discount", "expect", "rule", "rent", "seller", "earn", "limit", "costly", "imagine", "risk", "imagination", "fur", "generation", "evolution", "direction", "branch", "reaction", "response", "hunt", "effort", "gentle", "energy", "responsible", "reduce", "behavior", "trust"],
         mean={"look forward to": "~을 기대하다, 고대하다", "favorite": "가장 좋아하는", "shared": "함께 나누는, 공동의", "square": "광장", "goods": "상품, 물건", "telescopes": "망원경(들)", "motion": "운동, 움직임", "gravity": "중력", "society": "협회, 사회", "theme": "주제", "coupon": "쿠폰, 할인권", "discount": "할인", "rent": "집세, 임대료; 빌리다", "costly": "값비싼", "fur": "털", "generation": "세대", "evolution": "진화", "branch": "나뭇가지", "hunt": "사냥하다", "behavior": "행동", "past": "과거", "risk": "위험", "reaction": "반응", "rule": "규칙", "chance": "가능성, 기회", "practice": "연습하다", "cloth": "천, 옷감", "contest": "대회", "sickness": "병, 질병"})
