# -*- coding: utf-8 -*-
# 초급 모의고사 18회 — 원본: 2023 고3 4월(2023-3-04) 20~24·29~40번 지문 17개를 같은 유형으로 각색
import sys; sys.path.insert(0, '/home/user/work/rounds')
from lib import Round, add
R = Round(18, sid='2023-3-04')
p = R.ps
s = R.sent

add(R, 20, passage=p(20, [0, 1, 2, 3, 4, 5, 6, 8, 9, 10, 11]),
  choices=["건물은 최신 장비를 갖추어 지어야 한다.", "에너지 사용량은 숫자로만 판단해야 한다.", "직원들이 사무실 공간을 함께 써야 한다.", "큰 문제는 과학자에게만 맡겨야 한다.", "큰 문제를 해결하려면 숫자와 함께 사람들의 일상을 자세히 살펴야 한다."],
  answer=5,
  exp="'A decision about a major problem may therefore need both measurements and close study of the lives affected by it.'가 주장입니다. ②는 글이 한계를 지적한 방식이고, ①은 첫 문장의 예시일 뿐입니다.")

add(R, 21, passage=p(21, [0, 1, 2, 3, 4, 5, 6, 7, 8, ('r', 9, 'expose a belief that the observer has rarely had to examine', '{_|expose a belief that the observer has rarely had to examine}'), 10]),
  choices=["show that the actors were not telling the truth", "make people like each other more", "reveal an idea about others that people never questioned", "prove that wealthy families are kind", "change the heart of the actor"],
  answer=3,
  exp="예상과 다른 사람을 만나 놀라는 순간, 그동안 따져 보지 않았던 고정관념이 드러난다는 뜻입니다. ②는 'tended to like ... less'와 반대입니다.")

add(R, 22, passage=p(22, [0, 1, 2, 4, 5, 6, 7, 8, 9, 10, 11, 12]),
  choices=["추상적인 숫자는 듣는 사람이 떠올릴 수 있는 수로 바꾸어 말하는 것이 좋다.", "발표에서는 숫자를 쓰지 않는 것이 좋다.", "백분율 계산법을 정확히 익혀야 한다.", "청중은 작은 숫자를 더 잘 기억한다.", "발표자는 원래 숫자를 절대 바꾸면 안 된다."],
  answer=1,
  exp="0.2퍼센트를 '500명 중 1명'처럼 바꾸면 청중이 떠올리기 쉽다는 것이 요지입니다. ②는 숫자를 버리라는 극단적 주장이고, ⑤는 '값은 그대로 두고 표현만 바꾼다'는 내용을 오해한 것입니다.")

add(R, 23, passage=p(23, [0, 1, 2, 3, 4, 5, 7, 8, 9]),
  choices=["why climate change is not a real problem", "how connecting a big problem to familiar places moves people to act", "the best way to stop a wildfire", "why people move away from the beach", "ways to measure temperature around the world"],
  answer=2,
  exp="기후 변화처럼 멀게 느껴지는 문제도 아는 해변이나 우리 동네와 연결되면 행동할 이유가 생긴다는 글입니다. ③·④는 예시에서 빌린 함정입니다.")

add(R, 24, passage=p(24, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 13]),
  choices=["The Moons of Jupiter Break the Rules", "How to Find a Moon in the Sky", "Why Earth Moves Faster Than Jupiter", "The Moons Were on Time; the Light Was Late", "Astronomers Always Make Mistakes"],
  answer=4,
  exp="목성의 위성이 늦거나 일찍 보인 것은 위성의 문제가 아니라 빛이 오는 데 걸리는 시간 때문이라는 글입니다. ①은 글이 처음에 의심했다가 아니라고 밝힌 생각입니다.")

add(R, 29, passage=p(29, [('r', 0, 'miss', '{1|miss}'), 1, ('r', 2, 'tells', '{2|tells}'), ('r', 3, 'desired', '{3|desired}'), ('r', 4, 'to make', '{4|to make}'), ('r', 5, 'relies', '{5|rely}'), 8, 9, 10]),
  answer=5,
  exp="⑤ 주어 A person이 단수이므로 relies가 되어야 합니다. ① can play와 나란한 (can) miss ② 동명사구 주어는 단수 tells ③ '바라는' 속도를 꾸미는 과거분사 ④ learn + to부정사가 맞습니다.")

add(R, 30, passage=p(30, [0, ('r', 1, 'releases', '{1|releases}'), ('r', 2, 'suitable', '{2|missing}', ' in the way described in the passage', ''), ('r', 3, 'a key fits', 'a key {3|fits}'), 4, ('r', 5, 'slow further', '{4|slow} further'), ('r', 6, 'growing', '{5|growing}'), 7, 9, 10, 11]),
  answer=2,
  exp="열쇠와 자물쇠처럼 모양이 맞는 '알맞은(suitable)' 수용체가 있는 세포만 메시지를 받을 수 있습니다. 수용체가 '없는' 세포는 메시지를 받을 수 없습니다.")

add(R, 31, passage=p(31, [0, 2, 3, 4, 5, 6, 7, 9, 10, ('r', 11, 'A shared style', 'A shared <<>>')]),
  choices=["goal", "secret", "style", "problem", "memory"],
  answer=3,
  exp="말하는 속도와 몸짓 같은 '방식(style)'이 비슷한 사람끼리 처음부터 잘 맞는다고 느낀다는 글입니다.")

add(R, 32, passage=p(32, [0, 1, 2, 3, 4, 5, 6, 7, ('r', 8, 'a straightforward measure of the abilities tested', '<<>>'), 9, 10]),
  choices=["a simple measure of a bird's thinking skills", "the work of female birds", "made only from flowers", "built in a single day", "the reason birds sing"],
  answer=1,
  exp="시험 성적이 좋은 새가 짝을 더 잘 얻지는 않았으므로, 장식이 새의 '사고 능력을 그대로 보여 주는 척도'인지 의심할 이유가 생깁니다.")

add(R, 33, passage=p(33, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, ('r', 10, 'return to the same store', '<<>>')]),
  choices=["visit another site", "ask more questions", "buy a cheaper product", "return to the same store", "stop shopping online"],
  answer=4,
  exp="구매 과정이 쉽고 즐거우면 손님이 다시 사러 오므로, 좋은 서비스는 '같은 가게로 돌아오게' 만듭니다. ①은 'without waiting to visit another site'와 반대입니다.")

add(R, 34, passage=p(34, [0, 1, 2, ('r', 3, 'their own form of reason', '<<>>'), 4, 6, 7, 8]),
  choices=["the same opinions", "a road to travel", "different actions", "a shared goal", "their own form of reason"],
  answer=5,
  exp="Hegel은 이성을 모두가 다닐 수 있는 길에 비유했으므로, 행동과 의견은 달라도 사람마다 '자기만의 이성'을 따로 갖지는 않습니다. ①은 'opinions differ'와 맞지 않습니다.")

add(R, 35, passage=p(35, [0, 1, 2, 3, ('u', 4), ('u', 6), ('u', "Many people now watch films on their phones."), ('u', 7), ('u', 11), 12]),
  answer=3,
  exp="글은 '낱말이나 이미지의 의미는 놓인 자리와 주변 기호에 따라 달라진다'는 내용입니다. ③은 휴대폰으로 영화를 본다는 이야기로 흐름에서 벗어납니다.")

add(R, 36, given=s(36, 0) + ' ' + s(36, 1) + ' ' + s(36, 2),
  parts=[["A", s(36, 6) + ' ' + s(36, 7) + ' ' + s(36, 8)],
         ["B", s(36, 3) + ' ' + s(36, 4) + ' ' + s(36, 5)],
         ["C", s(36, 9) + ' ' + s(36, 13)]],
  answer=2,
  exp="(B) 처음 재료는 차갑고 건조했지만 온도·압력이 오르자 물과 기체가 나옴, (A) 'Under those conditions' 물질이 밀도에 따라 나뉨, (C) 'This process'로 지구의 층 구조를 설명하는 순서입니다.")

add(R, 37, given=s(37, 0) + " Maps, books, and other ways of showing the world also play a part.",
  parts=[["A", s(37, 2) + ' ' + s(37, 3) + ' ' + s(37, 4)],
         ["B", s(37, 9) + ' ' + s(37, 10)],
         ["C", s(37, 7) + ' ' + s(37, 8)]],
  answer=1,
  exp="(A) 지도와 이야기가 세상을 보는 방식을 만들어 상인과 관리를 도움, (C) 한 관점을 계속 보면 그것이 정상처럼 보임, (B) 그러면 다른 관점은 들리지 않게 되어 힘이 유지된다는 순서입니다.")

add(R, 38, given=s(38, 5),
  passage=p(38, [0, 'M', 1, 'M', 2, 'M', 3, 4, 'M', 6, 'M', 8, 10]),
  answer=4,
  exp="④ 앞에서 Derrida가 animot이라는 새 낱말을 제안했고, 주어진 문장은 그 낱말이 프랑스어로 '이름 붙이기'를 가리킨다는 설명입니다. ④ 뒤 'This reminds the reader that people make the category'가 이를 받습니다.")

add(R, 39, given=s(39, 7),
  passage=p(39, [0, 'M', 1, 'M', 2, 'M', 3, ('r', 4, 'The passage says that the', 'The'), 'M', 5, 6, 'M', 8]),
  answer=5,
  exp="⑤ 앞에서 중세에는 관찰보다 추상적 추론을 믿었다고 했고, 주어진 문장은 'Much later' 과학 혁명 때 관찰이 '다시(again)' 중요해졌다는 내용입니다.")

add(R, 40, passage=p(40, [0, 1, 2, 3, 4, 5, 6, 8, 9, 11]),
  summary="After learning to prefer a certain <<(A)>>, the rats chose a new shape that showed it even more <<(B)>>.",
  ab=[["food", "quietly"], ["size", "slowly"], ["difference", "strongly"], ["color", "clearly"], ["square", "rarely"]],
  answer=3,
  exp="쥐들은 정사각형에서 벗어난 '차이(difference)'를 좋아하도록 배운 뒤, 그 차이를 '더 강하게(strongly)' 보여 주는 새 직사각형을 골랐습니다.")

R.finish(["equipment", "observer", "measurement", "scale", "solution", "uncomfortable", "wealthy", "challenge", "threat", "expectation", "belief", "examine", "percent", "abstract", "audience", "concrete", "distant", "flood", "wildfire", "concern", "remote", "issue", "schedule", "distance", "position", "delay", "signal", "detail", "performance", "pace", "feedback", "hormone", "release", "receptor", "gesture", "rhythm", "impression", "attract", "display", "appearance", "material", "customer", "service", "purchase", "evaluate", "reason", "opinion", "individual", "concept", "meaning", "image", "reality", "gravity", "pressure", "density", "structure", "empire", "merchant", "perspective", "category", "habit", "observation", "method", "reward", "favor", "prefer"],
         mean={"evaluate": "평가하다"})
