# -*- coding: utf-8 -*-
# 중급 모의고사 10회 — 원본: 중급 독해 2025-3-07 20~24·29~40번 지문 17개를 같은 유형으로 각색
import sys; sys.path.insert(0, '/home/user/work/rounds')
from lib import Round, add
R = Round(10, sid='2025-3-07')
p = R.ps
s = R.sent

add(R, 20, passage=p(20, [0, "It is wiser to cut spending a little at a time.", 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 18]),
  choices=["지출을 줄일 때는 한 번에 끊기보다 조금씩 줄여 오래 지킬 수 있는 습관을 만들어야 한다.", "커피 같은 기호품 구매는 완전히 끊어야 한다.", "지출을 기록하는 것보다 계획을 세우는 것이 더 중요하다.", "예산을 한 번 어기면 처음부터 다시 세워야 한다.", "값싼 음료를 고르는 것이 가장 좋은 절약 방법이다."],
  answer=1,
  exp="좋아하는 소비를 한꺼번에 끊는 규칙은 지키기 어려우므로, 10%씩 조금씩 줄여 계속 지킬 수 있는 습관을 만들라는 주장입니다. ②는 글이 지적한 '갑작스러운 규칙'이고, ④는 '한 번의 실수로 계획 전체를 버리지 않게 한다'는 내용과 반대입니다.")

add(R, 21, passage=p(21, [0, 1, 2, 3, 4, 5, 6, 7, 9, 10, 11, "Most matches, in this sense, are {_|written in sand}, while a few are cut into stone."]),
  choices=["played on beaches rather than on a field", "recorded carefully by sports writers", "quickly forgotten as the next game takes their place", "remembered as turning points in the history of a sport", "too exciting for fans to watch calmly"],
  answer=3,
  exp="경기는 끊임없이 이어져 대부분의 결과는 다음 경기가 오면 금세 잊히고, 결승이나 놀라운 경기 몇 개만 오래 기억된다는 뜻입니다. ④는 '돌에 새겨진' 소수의 경기에 해당하고, ①은 sand라는 낱말을 빌린 함정입니다.")

add(R, 22, passage=p(22, [0, "This can be a useful kind of marketing.", 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, "Expecting each message to do all of this at once can miss the strength of an idea that people want to share."]),
  choices=["광고 메시지에는 상품 정보를 빠짐없이 담아야 한다.", "재미있는 영상은 대부분 곧바로 구매로 이어진다.", "고객에게는 직접적인 구매 이유를 먼저 제시해야 한다.", "동료에게 광고를 보내는 일은 피해야 한다.", "재미있어서 공유되는 메시지는 상품 정보가 적어도 이름을 알리는 첫 단계로 가치가 있다."],
  answer=5,
  exp="재미있는 메시지는 상품 설명이 거의 없어도 사람들이 즐겁게 퍼뜨려 회사 이름을 알리고, 다음 메시지가 눈에 띄게 해 줍니다. 한 메시지가 모든 일을 하길 기대하지 말라는 것이 요지입니다. ①·③은 글이 '첫 메시지에 필요 없다'고 한 내용입니다.")

add(R, 23, passage=p(23, [0, 1, "Other animals may feed on a carcass*, so a body can disappear quickly.", "The cases we see are like the tip of an iceberg.", 4, 5, 6, 7, 8, 9, 10, 11, 12]),
  notes=[["carcass", "(동물의) 사체"]],
  choices=["how to treat sick animals in the wild", "why disease in wild animals is far more common than records show", "why farm animals get sick more often than wild ones", "the dangers of walking on forest paths", "how an iceberg affects animals in cold regions"],
  answer=2,
  exp="병든 야생 동물은 숨거나 사라지고 사체도 금방 없어지며, 연구도 사람과 가축에 관련된 병에 집중되어 왔습니다. 그래서 기록된 사례는 빙산의 일각일 뿐이라는 글입니다. ③은 비교하지 않은 내용이고, ⑤는 비유를 빌린 함정입니다.")

add(R, 24, passage=p(24, [0, "Where does that expectation come from?", 2, 3, 4, 5, "The label changes how long readers are willing to wait before making a judgment.", 7, 8, 9, 10, 11, 16]),
  choices=["Poems Should Explain Everything at Once", "How Reviewers Choose Books to Publish", "Talking Clearly in Everyday Life", "Why We Give Difficult Literature More Patience", "The Shortest Poems Are the Best"],
  answer=4,
  exp="'문학'이라는 이름이 붙으면 독자는 어려운 부분도 의미가 있으리라 믿고 판단을 미루며 더 기다립니다. 그 인내가 작가에게 일상 대화와는 다른 방식으로 말할 여지를 준다는 글입니다. ①은 글과 반대입니다.")

add(R, 29, passage=p(29, [0, "People call some products vaporware because the promised functions {1|is} not yet working.", ('r', 2, 'that a person prepared', 'that a person {2|prepared}'), ('r', 3, 'how much human work went into it', 'how much human work {3|went} into it'), ('r', 4, 'to find out whether', 'to find out {4|whether}'), 5, 6, ('r', 7, 'It also makes', 'It also {5|makes}'), 9, 10, 12]),
  answer=1,
  exp="① 주어 the promised functions가 복수이므로 are가 되어야 합니다. ② an answer를 꾸미는 관계절의 과거 시제 동사 ③ 의문사절 안의 동사 went ④ find out의 목적어가 되는 접속사 whether ⑤ 단수 주어 It에 맞춘 makes가 맞습니다.")

add(R, 30, passage=p(30, [('r', 0, 'feel drawn to one', 'feel {1|drawn} to one'), 1, ('r', 2, 'can point to its price', 'can {2|point} to its price'), "Did those facts lead to the choice, or did they help explain a preference that was already there?", ('r', 4, 'receive more information', 'receive {3|more} information'), 5, ('r', 6, 'before the person begins', '{4|after} the person begins'), 8, ('r', 9, 'seem like a wise choice', 'seem like a {5|wise} choice'), 11, 17]),
  answer=4,
  exp="습관과 순간적인 인상은 사람이 그 선택을 직접 생각하기 '전에(before)' 선택을 이끕니다. 앞 문장의 '분명한 생각이 되지 않는 것이 많다'는 내용과, 차를 타자마자 좋아진다는 예가 단서이므로 after는 문맥에 맞지 않습니다.")

add(R, 31, passage=p(31, [0, "There is another resource the actor can turn to.", 2, 3, 4, 5, 6, 8, 9, 10, 11, "An actor's own <<>> can give the role details that the script does not provide."]),
  choices=["clothing", "experience", "voice", "script", "audience"],
  answer=2,
  exp="친구를 잃는 역을 맡은 배우가 누군가의 신뢰를 잃을까 두려웠던 기억을 떠올리듯, 배우는 자기 삶의 '경험(experience)'으로 대본에 없는 세부를 채웁니다. ④는 '대본이 주지 않는 것'이라는 빈칸 문장과 모순입니다.")

add(R, 32, passage=p(32, [0, 1, 2, 3, 4, "The relation between knowledge and organization explains a source of power.", 6, "<<>> matters because a good design can remain on paper.", 8, 9, 10, 11, 17]),
  choices=["Hiring a better engineer", "Making more accurate measurements", "Drawing a more detailed plan", "Studying older railways", "Coordinating many people"],
  answer=5,
  exp="바로 앞 문장은 지식이 중요한 이유(나쁜 설계는 실패함)이고, 빈칸 문장은 그와 짝을 이루는 조직의 중요성입니다. 재료를 구하지 못한 다리 공사 예처럼 좋은 설계도 사람들을 '조직하고 조율해야' 실현됩니다. ①~③은 지식 쪽의 해결책입니다.")

add(R, 33, passage=p(33, [0, 1, 2, 3, 4, 5, "In the study described, <<>> best predicted whether people wanted a similar trip again.", 7, 8, 9, 10, 11, 15]),
  choices=["the price of the trip", "the expectation before leaving", "the memory of the trip", "the feelings recorded during the trip", "the number of places visited"],
  answer=3,
  exp="여행 중의 피곤함은 잊고 멋진 풍경만 기억하는 식으로, 나중에 떠올린 이야기가 다음 여행지를 고를 때 떠오릅니다. 그래서 다시 가고 싶은지를 가장 잘 예측한 것은 '여행의 기억'입니다. ②·④는 연구에서 덜 유용했다고 한 것입니다.")

add(R, 34, passage=p(34, [0, 1, 2, 3, 4, 5, "We should think about the condition of habitats and ecosystems as well as the number of individuals left.", 7, 8, 9, 10, 11, "The goal is to <<>>."]),
  choices=["keep the wider system able to support the many forms of life that depend on it", "count every species more accurately", "protect only the most unusual species", "move animals to safer places", "increase the number of fish in rivers"],
  answer=1,
  exp="종의 개체 수만 세면, 새가 아직 있어도 먹이를 구하는 습지가 줄어드는 문제를 놓칩니다. 그래서 목표는 '생태계 전체가 그에 기대는 생물들을 계속 지탱할 수 있게 하는 것'입니다. ②·③은 글이 한계를 지적한 접근입니다.")

add(R, 35, passage=p(35, [0, 1, "A market for photographs in the United States began to develop around 1960.", ('u', 3), ('u', 4), ('u', 5), ('u', "Digital cameras today let people take thousands of pictures without any film."), ('u', 6), 7, 17]),
  answer=4,
  exp="같은 원판에서 여러 장을 뽑을 수 있는 사진이 희소성을 따지는 미술 시장에 어떻게 자리 잡았는지에 관한 글입니다. ④는 오늘날 디지털 카메라 이야기로 흐름과 관계가 없습니다.")

add(R, 36, given=s(36, 0) + " Insects often communicate through chemicals in this way.",
  parts=[["A", s(36, 13) + ' ' + s(36, 17)],
         ["B", s(36, 4) + ' ' + s(36, 5) + " The colors, however, are not a perfect guide. " + s(36, 7)],
         ["C", s(36, 2) + ' ' + s(36, 3)]],
  answer=5,
  exp="(C) 경고 신호에 대한 무리의 반응과 '다른 종류의 동물에게도' 신호를 보냄 → (B) 그 예로 불쾌한 물질과 밝은 색, 그러나 색이 완벽한 안내는 아님 → (A) 포식자에 대한 경고와 둥지 안의 경보는 수단이 다를 수 있다는 정리 순서입니다.")

add(R, 37, given=s(37, 0) + " A sanctuary can look similar, but its main purpose is different.",
  parts=[["A", s(37, 5) + ' ' + s(37, 6) + ' ' + s(37, 7)],
         ["B", s(37, 2) + ' ' + s(37, 3) + ' ' + s(37, 4)],
         ["C", s(37, 8) + ' ' + s(37, 9) + " A later enclosure can give it a chance to move and feed more like it would outside. " + s(37, 11)]],
  answer=2,
  exp="(B) 보호소의 목적: 회복 후 야생으로 돌려보내거나 오래 돌봄 → (A) 그래서 공개 구역과 비공개 회복 구역, 방사 연습 공간이 다르게 배치됨 → (C) 다친 새의 예로 회복 단계마다 다른 공간이 필요함을 보이는 순서입니다.")

add(R, 38, given=s(38, 7),
  passage=p(38, [0, "Lord Kelvin once proposed that atoms were like tiny knots.", 'M', 2, 3, 'M', 4, ('r', 5, 'Much at a later point', 'Much later'), 6, 'M', "A theory can fail in one role while the tools or questions it inspired return in a different setting.", 'M', 9, ('r', 10, 'A afterward researcher', 'A later researcher'), 'M', 11]),
  answer=3,
  exp="③ 앞에서 매듭 연구와 새로운 물리학이 연결되어 옛 연구가 다시 주목받았다고 했고, 주어진 문장의 They가 그 연결을 가리켜 '그렇다고 켈빈의 원자 그림이 옳아진 것은 아니다'라고 선을 긋습니다.")

add(R, 39, given=s(39, 6),
  passage=p(39, [0, "A publisher and a record label can value the opportunity differently.", 'M', 2, 'M', 3, 'M', 4, 'M', 5, 'M', 7, 8, 9, 10]),
  answer=5,
  exp="⑤ 앞에서 음반사에게는 사용료보다 노래가 알려지는 것이 더 중요하다고 했고, 주어진 문장은 그래서 '심지어(even)' 사용료를 낮추거나 포기하기도 한다는 내용입니다.")

add(R, 40, passage=p(40, [0, 1, "This kind of aid can be compared with satellite navigation.", 3, 4, "The two tools can give people different roles.", 6, 7, 8, 9, 10, 11, 12, 13]),
  summary="A map encourages travelers to <<(A)>> their surroundings, whereas turn-by-turn navigation lets them arrive without much <<(B)>> of the place.",
  ab=[["understand", "awareness"], ["ignore", "awareness"], ["understand", "fear"], ["photograph", "knowledge"], ["ignore", "fear"]],
  answer=1,
  exp="지도는 강이나 건물을 보며 주변을 '이해하게(understand)' 돕지만, 내비게이션은 한 번에 하나씩 지시해 그 장소에 대한 '인식(awareness)' 없이도 도착하게 한다는 글입니다.")

R.finish(["budget", "abrupt", "impressive", "occasional", "reduction", "abandon", "constant", "championship", "remarkable", "urgent", "reference", "marketing", "entertaining", "association", "promotion", "amusing", "coworker", "recognition", "domestic", "iceberg", "surface", "literature", "publication", "reviewer", "puzzling", "literary", "unnecessary", "patience", "vaporware", "developer", "flexible", "preference", "impression", "script", "similarity", "engineer", "measurement", "organize", "obstacle", "coordinate", "cooperation", "vacation", "predict", "incomplete", "destination", "conservation", "species", "habitat", "ecosystem", "wetland", "shelter", "negative", "unique", "collector", "institution", "original", "colony", "substance", "predator", "defense", "receiver", "enclosure", "sanctuary", "recover", "injury", "release", "atom", "knot", "mathematician", "publisher", "composition", "recording", "licensing", "placement", "landmark", "satellite", "navigation", "awareness"],
         mean={"literary": "문학의, 문학적인"})
