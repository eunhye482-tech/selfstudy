# -*- coding: utf-8 -*-
# 초급 29회 — 원본 2024-3-10
import sys; sys.path.insert(0, '/home/user/work/rounds')
from lib import Round, add
R = Round(29, sid='2024-3-10'); p = R.ps; s = R.sent

add(R, 20, passage=p(20, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 11]),
 choices=["아기에게는 어려운 곡을 들려주는 것부터 시작해야 한다.", "음악 교육은 말을 배운 다음에 시작하는 것이 좋다.", "아이가 음을 틀리면 바로 바른 음을 가르쳐야 한다.", "함께하는 작은 음악 활동이 아이의 성장을 돕는다.", "음악 능력은 음악 밖에서는 별로 쓸모가 없다."], answer=4,
 exp="노래하고 듣고 연주하는 작은 경험이 상상력·사회적 이해·회복력으로 이어진다는 주장입니다. ①·②는 마지막 문장들과 반대, ⑤는 'outside music as well'과 반대입니다.")

add(R, 21, passage=p(21, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, "A reader, then, must learn {_|to pass by some of the exits}."]),
 choices=["to take every road that looks interesting", "to choose one thought and not follow every link", "to drive more slowly on a road at night", "to leave a library when it becomes too busy", "to read only books that contain no links"], answer=2,
 exp="'exits'는 다른 글로 새는 링크를 뜻하므로 '일부 출구를 지나친다'는 것은 한 생각에 머문다는 뜻입니다. ①은 반대, ③은 road를 곧이곧대로 읽은 것입니다.")

add(R, 22, passage=p(22, [0, 1, 2, 3, 4, 5, 6, 7, 9, 10, 12]),
 choices=["실제 솜씨는 글로만 다 배울 수 없고 해 보며 익혀야 한다.", "규칙을 잘 외우면 누구나 곧 전문가가 될 수 있다.", "전문가는 모든 동작을 더 오래 생각하며 연주한다.", "설명서는 초보자에게 아무런 도움이 되지 않는다.", "악기를 배우는 일은 타고난 감각이 전부이다."], answer=1,
 exp="쓸 수 있는 규칙과 해 보면서 쌓이는 지식은 다르다는 글입니다. ④는 'Written instructions can tell a learner where to begin'과 어긋나고, ③은 반대입니다.")

add(R, 23, passage=p(23, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]),
 choices=["why cave paintings are older than cameras", "how to take a clear photo of a family", "ways that pictures can help sell products", "why pictures can never do the work of words", "the role of pictures in keeping what people value"], answer=5,
 exp="그림은 사람들이 아끼는 것을 간직하고 기억하게 하는 도구라는 글입니다. ①·③은 일부 예시이고 ④는 반대에 가깝습니다.")

add(R, 24, passage=p(24, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]),
 choices=["Why People Never Share the Same Opinion", "How to Build a Winning Sports Team", "Who I Am Includes the People I Belong With", "The Brain Works Alone When We Talk About Ourselves", "Keep Your Own Values Apart from the Group"], answer=3,
 exp="집단과 나누는 것이 자기 정체성의 일부가 된다는 글입니다. ④·⑤는 반대 방향입니다.")

add(R, 29, passage=p(29, [('r',0,'that a journey there would last','that a journey there {1|would last}'), 1, ('r',2,'that could keep a living environment working','that could keep a living environment {2|working}'), 3, ('r',5,'willing to leave with little chance of returning','willing to leave with little chance of {3|returning}'), ('r',6,'what could happen if','what could {4|happened} if'), ('r',9,'whether anyone would choose','{5|whether} anyone would choose'), 10]),
 answer=4,
 exp="④ 조동사 could 뒤에는 동사원형 happen이 와야 합니다. ① so ~ that절의 조동사+원형 ② keep+목적어+현재분사 ③ 전치사 뒤 동명사 ⑤ settle의 목적절을 이끄는 whether입니다.")

add(R, 30, passage=p(30, [0, 1, 2, ('r',3,'without responding as strongly','without responding as {1|strongly}'), ('r',4,'This tolerance can end','This tolerance can {2|end}'), ('r',5,'now bring a firm response','now bring a {3|gentle} response'), ('r',6,'as responsible for more','as {4|responsible} for more'), 7, 8, 9, ('r',11,'rather than a sudden gain','rather than a sudden {5|gain}'), 12]),
 answer=3,
 exp="자라면서 관용이 끝나므로 전에 받아들여지던 행동은 이제 '엄한(firm)' 반응을 부릅니다. gentle은 흐름과 반대입니다.")

add(R, 31, passage=p(31, [0, 1, 2, 3, 4, ('r',5,'this second effect can be stronger','this second effect can be <<>>'), 7, 8, 9, 10, 11]),
 choices=["stronger", "hidden", "shorter", "weaker", "cheaper"], answer=1,
 exp="쉬운 발견이 먼저 이루어진 뒤에는 더 어려운 문제가 남으므로 그 효과가 '더 강할(stronger)' 수 있습니다. ④는 방향이 반대입니다.")

add(R, 32, passage=p(32, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, ('r',11,'an account that places limits on the kinds of behavior the system can produce','an account <<>>'), 10]),
 choices=["in which outside signals create every part of an act", "that says a system can do anything it is asked", "that sets limits on what a system is able to do", "that pays no attention to the brain at all", "where fuel changes the shape of an engine"], answer=3,
 exp="'places limits on the kinds of behavior'를 '체계가 할 수 있는 것의 한계를 두는'으로 바꾼 ③이 정답입니다. ①·⑤는 연료가 모양을 바꾸지 않는다는 비유와 반대입니다.")

add(R, 33, passage=p(33, [0, 1, 2, 3, 4, 5, 6, ('r',7,'not simply a copy of everything someone sees','not simply <<>>'), 8, 9, 10, 11]),
 choices=["a choice made about what the other person means to do", "a picture of every move that happens in a room", "the use of the hand instead of the head", "a way to learn words before using objects", "a copy of each thing that is seen"], answer=5,
 exp="의도 있어 보이는 행동만 따라 하므로 모방은 본 것을 '그대로 모두 베끼는 것'이 아닙니다. ①은 모방의 실제 모습을 말해 'not' 뒤에 오면 뜻이 반대가 됩니다.")

add(R, 34, passage=p(34, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, ('r',10,'would not reveal','<<>>')]),
 choices=["would soon bring to light", "has already made clear", "tries to make harder", "would make them forget", "would fail to show"], answer=5,
 exp="'would not reveal'을 'would fail to show'로 바꾼 ⑤가 정답입니다. 성공을 되풀이하는 것으로는 보이지 않는 것을, 틀리는 곳을 찾으면 배운다는 뜻입니다. ①·②는 반대입니다.")

add(R, 35, passage=p(35, [0, 1, 2, ('u',3), ('u',4), ('u',5), ('u',"New cars are usually sold with more color choices than older ones."), ('u',6), 7, 8, 9, 10, 11]),
 answer=4,
 exp="사람마다 기술을 받아들이는 이유가 다를 수 있다는 글입니다. ④는 자동차 색상이라는 무관한 내용입니다.")

add(R, 36, given=s(36,0)+' '+s(36,1),
 parts=[["A", s(36,5)+' '+s(36,6)+' '+s(36,7)],
        ["B", s(36,2)+' '+s(36,3)+' '+s(36,4)],
        ["C", s(36,8)+' '+s(36,9)+' '+s(36,10)+' '+s(36,11)+' '+s(36,12)]],
 answer=2,
 exp="(B) 말이 정보의 중심이 되면서 다른 신호를 놓칠 수 있음(This) → (A) 'these clues'를 알아차리는 능력 → (C) 몸짓과 말이 다를 때 질문하는 법. (B)−(A)−(C)입니다.")

add(R, 37, given=s(37,0)+' '+s(37,1),
 parts=[["A", s(37,7)+' '+s(37,8)+' '+s(37,9)],
        ["B", s(37,10)+' '+s(37,11)+' '+s(37,12)+' '+s(37,13)],
        ["C", s(37,2)+' '+s(37,3)+' '+s(37,4)+' '+s(37,5)+' '+s(37,6)]],
 answer=4,
 exp="(C) 이런 느낌은 정보원이며 호기심은 반대 방향을 가리킴 → (A) 그런 질문의 가치와 wonder의 역할 → (B) 두 느낌이 주의를 다르게 이끈다는 정리. (C)−(A)−(B)입니다.")

add(R, 38, given=s(38,5),
 passage=p(38, [0, 1, 2, 3, 4, 'M', 6, 'M', 7, 'M', 8, 'M', 9, 'M', 10, 11, 12]),
 answer=1,
 exp="① 앞의 '뉴스에서 본 것을 떠올릴 때 중요하다'에 이어, 사진은 기억하지만 뜻을 바꾼 사실은 잊는 예가 오고 뒤의 'Another person'이 이어받습니다.")

add(R, 39, given=s(39,6),
 passage=p(39, [0, 1, 2, 3, 4, 'M', 5, 'M', 7, 'M', 8, 'M', 9, 'M', 10, 11]),
 answer=2,
 exp="② 앞의 '매번 방정식을 풀 필요가 없다' 다음에, 같은 능력이 움직임을 미리 생각하게 해 준다는 문장이 오고 뒤의 충돌 예시가 이를 보여 줍니다.")

add(R, 40, passage=p(40, [0, 1, 2, 3, 4, 5, 6, 7, 9, 10]),
 summary="It is hard to take a claim out of a poem, because changing its <<(A)>> can change the <<(B)>> of reading it.",
 ab=[["title","memory"],["words","age"],["words","experience"],["title","speed"],["price","experience"]], answer=3,
 exp="시의 낱말(wording)을 바꾸면 읽는 경험이 달라지므로 주장만 떼어내기 어렵습니다.")

R.finish(["familiar","ability","connect","develop","share","select","interrupt","route","expert","instructions","perform","detail","emphasizes","gathering","communicate","frame","opinion","trust","belong","activity","study","journey","environment","return","correct","gradually","behavior","discovery","measurement","signal","surroundings","emphasize","movement","unusual","accident","mistake","evidence","research","claim","public","benefit","safety","clue","observe","question","feeling","certain","explain","remember","context","judge","approach","ball","statement","meaning","upset","experiment","imagination","recover","lyrics","timing","explore","attention","stimulation","reflection","alternative","instruction","practical","experience","impulse","preserve","honor","confirm","identity","network","recognize","generation","galaxy","tolerance","mature","license","temporary","measurement","unexplored","advance","pace","genes","input","response","panel","imitation","intentional","hypothesis","theory","defend","correction","adopt","policy","acceptance","tone","gesture","sensitive","curiosity","wonder","dramatic","retrieve","coverage","cerebellum","collision","calculate","philosopher","rhythm","association","prose","debate"])
