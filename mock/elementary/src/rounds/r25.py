# -*- coding: utf-8 -*-
# 초급 25회 — 원본 2024-3-05
import sys; sys.path.insert(0, '/home/user/work/rounds')
from lib import Round, add
R = Round(25, allow=('encountering',), sid='2024-3-05'); p = R.ps; s = R.sent

add(R, 20, passage=p(20, [0, 1, 3, 4, 6, 7, 8, 9, 10, 11]),
 choices=["통증이 있는 중년은 힘든 동작을 모두 피해야 한다.", "중년에도 근력 운동으로 몸의 능력을 길러야 한다.", "휴식만 충분히 취하면 움직임의 문제는 사라진다.", "운동은 젊을 때 배운 사람만 다시 시작해야 한다.", "어려운 동작은 전문가에게 맡기고 지켜봐야 한다."], answer=2,
 exp="힘든 활동을 포기하기보다 근력을 길러 감당할 능력을 키우라는 주장입니다. ①·③은 'rest alone does not train'과 반대, ④는 'a starting point'라는 말을 뒤집은 것입니다.")

add(R, 21, passage=p(21, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, "The example shows that {_|a little motion keeps the picture alive}."]),
 choices=["eyes must move quickly to look at many things", "bright light makes the eyes move more often", "moving objects are easier to remember than still ones", "a moving picture is more interesting than a quiet one", "tiny eye movements keep a scene from fading"], answer=5,
 exp="눈이 아주 조금씩 움직여 망막 위의 상이 고정되지 않기 때문에 장면이 사라지지 않습니다. ①·③은 motion이라는 낱말만 따른 오답입니다.")

add(R, 22, passage=p(22, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 11]),
 choices=["자연 보호는 경제적 이익이 있을 때에만 정당화된다.", "보호 구역은 어떤 경우에도 개발되어서는 안 된다.", "보호 결정은 돈만을 기준으로 삼아서는 안 된다.", "땅의 상업적 가치가 낮으면 보호할 필요가 없다.", "보호에 드는 비용은 생각할 필요가 없다."], answer=3,
 exp="비용은 고려하되 경제적 이득이 늘 결정의 기준이 되어서는 안 된다는 것이 요지입니다. ②는 비용을 무시하라는 과장, ⑤는 'deserve attention'과 반대입니다.")

add(R, 23, passage=p(23, [0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 11]),
 choices=["why daily caffeine can start to work less", "why drinking coffee makes people fall asleep faster", "ways to sleep well without caffeine", "how adenosine gives people energy during the day", "the history of the drink that keeps people awake"], answer=1,
 exp="카페인이 수면 신호를 막지만 뇌가 수용체를 바꿔 적응해 내성이 생긴다는 글입니다. ②·④는 기능을 반대로 말했고 ③·⑤는 언급되지 않았습니다.")

add(R, 24, passage=p(24, [0, 1, 2, 3, 4, 5, 6, 7, 10, 12]),
 choices=["Why the Ocean Is Full of Red Fish", "How the Lamp Was First Used at Sea", "Clean Water Has No Color at All", "Where Does Red Go in Water?", "A Fast Way to See Under Water"], answer=4,
 exp="물을 지나는 거리에 따라 긴 파장의 빨간빛이 약해져 색이 달라 보인다는 글입니다. ③은 첫 문장 일부를 과장한 것입니다.")

add(R, 29, passage=p(29, [0, ('r',1,'as some individuals survive','as some individuals {1|survive}'), 2, ('r',4,'may alter the range','may {2|alter} the range'), ('r',5,'who had never encountered','who had never {3|encountering}'), ('r',6,'are already weakened','are already {4|weakened}'), 7, ('r',9,'does not show where','does not show {5|where}'), 10]),
 answer=3,
 exp="③ 과거완료는 had never + 과거분사이므로 encountered가 되어야 합니다. ① 복수 주어에 맞춘 survive ② may 뒤 원형 ④ be동사 뒤 과거분사(상태) ⑤ 뒤에 완전한 절이 오는 관계부사 where입니다.")

add(R, 30, passage=p(30, [0, 1, 2, ('r',4,'and the project succeeded','and the project {1|failed}'), 5, ('r',6,'remembered that feeling more vividly','remembered that feeling more {2|vividly}'), ('r',7,'persuaded the company','{3|persuaded} the company'), ('r',8,'an incomplete picture','an {4|incomplete} picture'), ('r',9,'easier to remember','{5|easier} to remember'), 10, 11]),
 answer=1,
 exp="뒤에 '이전의 성공' 때문에 컨설턴트를 다시 부르려 했다는 문장이 이어지므로 프로젝트는 '성공했다(succeeded)'가 되어야 합니다.")

add(R, 31, passage=p(31, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, ('r',11,'social control','social <<>>')]),
 choices=["freedom", "movement", "study", "exchange", "control"], answer=5,
 exp="법이 옷 색으로 신분을 정해 사람들을 정해진 계급에 맞게 살게 했으므로 '통제(control)'입니다. ①은 반대입니다.")

add(R, 32, passage=p(32, [0, 1, 2, 3, 4, ('r',5,'the possibility of acting immediately','<<>>'), 6, 7, 8, 9, 12, 13]),
 choices=["how large the objects in each space look", "whether we can act on them right now", "how long we have known the things", "whether the things are real or imagined", "where the shop is in the town"], answer=2,
 exp="지금 손이 닿는지, 즉 '즉시 행동할 수 있는가'가 두 공간을 나눕니다. ③·⑤는 근거가 없고 ④는 둘 다 실재한다는 내용과 어긋납니다.")

add(R, 33, passage=p(33, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, ('r',13,'turns a brief impact into a useful motion','<<>>')]),
 choices=["waits for the insect to make the first move", "protects the insect from falling rain", "moves only when the wind becomes very strong", "makes good use of a short hit from outside", "stops the lid from moving after a drop"], answer=4,
 exp="'turns a brief impact into a useful motion'을 '밖에서 온 짧은 충격을 잘 이용한다'로 바꾼 ④가 정답입니다. ②·⑤는 방향이 반대입니다.")

add(R, 34, passage=p(34, [0, 1, 2, 3, 4, 5, 6, 7, ('r',8,'depends on where a viewer is and what the light looks like against its surroundings','<<>>'), 9, 10, 11, 12]),
 choices=["grows as the light becomes brighter in any place", "is always to help a fish find a partner", "changes with who is looking and what is around the light", "is the same whether the sea is bright or dark", "comes from how long the fish has lived"], answer=3,
 exp="'보는 이의 위치와 주변 배경에 달려 있다'를 '누가 보고 주위에 무엇이 있느냐에 따라 달라진다'로 바꾼 ③이 정답입니다. ④는 반대입니다.")

add(R, 35, passage=p(35, [0, 1, 2, ('u',3), ('u',"Family photos help many people remember the faces of relatives they have never met."), ('u',4), ('u',5), ('u',6), 8, 10]),
 answer=2,
 exp="공통 조상과 혈통이 끊길 수 있다는 과학적 내용의 글입니다. ②는 가족 사진 이야기로, 조상이라는 소재는 비슷하지만 논점이 다릅니다.")

add(R, 36, given=s(36,0)+' '+s(36,1),
 parts=[["A", s(36,3)+' '+s(36,4)+' '+s(36,5)],
        ["B", "Such a case shows what a thought experiment does. "+s(36,7)+' '+s(36,8)],
        ["C", "Suppose a traveler goes back in time and changes an event so that the traveler is never born."]],
 answer=4,
 exp="(C) 상상 속 상황 제시 → (A) 'the change succeeds' 이후의 모순 → (B) 'Such a case'로 사고 실험의 의미를 정리합니다. (C)−(A)−(B)입니다.")

add(R, 37, given=s(37,0)+' '+s(37,1),
 parts=[["A", s(37,2)+' '+s(37,3)],
        ["B", s(37,6)+' '+s(37,8)+' '+s(37,9)],
        ["C", s(37,4)+' '+s(37,5)]],
 answer=1,
 exp="(A) 시상이 문 역할을 하며 잠잘 때 정보 통로를 줄임 → (C) 그래서 소리가 닿아도 못 알아차리거나 깨우기도 함 → (B) 'The difference'가 받는 것과 알아차림의 분리를 정리합니다. (A)−(C)−(B)입니다.")

add(R, 38, given=s(38,6),
 passage=p(38, [0, 1, 2, 'M', 3, 'M', 4, 'M', 5, 'M', 7, 'M', 8, 10]),
 answer=4,
 exp="④ 앞의 '당사자가 편파적일 수 있지만 큰 과정은 공정을 지향한다'를 이어 규칙이 필요한 이유가 편견 때문이라는 문장이 들어가고, 뒤의 'Acknowledging those biases'가 이를 받습니다.")

add(R, 39, given=s(39,6),
 passage=p(39, [0, 1, 2, 3, 'M', 4, 'M', 5, 'M', 8, 'M', 9, 'M', 11, 12]),
 answer=3,
 exp="③ 앞은 눈이 밤에 빛을 모으지만 선명도는 떨어진다는 설명이고, 주어진 문장 '아주 가까운 것에 초점 맞추기 어렵다'가 그 한계를 덧붙입니다. 뒤의 'Using touch for the final part'가 이 문제의 해결책입니다.")

add(R, 40, passage=p(40, [0, 1, 2, 3, 4, 5, 6, 7, 9, 10]),
 summary="Time alone can give people room to <<(A)>> their own reactions, but it does not mean they should <<(B)>> the company of others.",
 ab=[["hide","seek"],["share","seek"],["hide","give up"],["share","give up"],["notice","give up"]], answer=5,
 exp="혼자 있는 시간은 자신의 반응을 알아차리게 해 주지만 친구를 포기하라는 뜻은 아닙니다.")

R.finish(["capacity","muscle","relief","temporary","retina","shadow","vessel","gaze","preservation","economic","commercial","estimate","nerve","signal","alert","tolerance","wavelength","scatter","surface","environment","encounter","defense","emergence","consultant","memory","vivid","recollection","social","position","scarlet","law","assigned","immediately","distance","reach","organize","nectar","motion","impact","structure","sunlight","prey","contrast","bacteria","ancestor","descendant","ancestry","survive","philosopher","assumption","cause","sleeper","conscious","compassion","objectivity","bias","procedure","glow","reflect","trade-off","sharp","museum","reaction","rehearse","company"])
