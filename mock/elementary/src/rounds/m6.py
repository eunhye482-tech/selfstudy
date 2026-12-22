# -*- coding: utf-8 -*-
# 중급 모의고사 6회 — 원본: 중급 독해 2026-3-05 20~24·29~40번 지문 17개를 같은 유형으로 각색
import sys; sys.path.insert(0, '/home/user/work/rounds')
from lib import Round, add
R = Round(6, allow=('frustrating',), sid='2026-3-05')
p = R.ps
s = R.sent

add(R, 20, passage=p(20, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 15, 16]),
  choices=["아이가 경기에 졌을 때는 좋아하는 간식으로 기분을 바꿔 주는 것이 가장 좋다.", "아이가 속상해할 때는 위로하기 전에 먼저 무슨 일이 있었는지 들어 주어야 한다.", "아이가 큰 소리로 요구할 때는 대답하지 말아야 한다.", "아이가 경기에서 지는 경험을 하지 않도록 도와야 한다.", "부모는 아이의 문제를 대신 해결해 주어야 한다."],
  answer=2,
  exp="간식을 먼저 주면 대화가 끝나 버리고, 아이는 도움을 청해도 들어 주지 않는다고 배우게 됩니다. 먼저 들어야 발목 통증·친구의 말·두려움 중 무엇이 문제인지 알 수 있다는 주장입니다. ①은 글이 경계한 행동이고, ⑤는 글에 없는 내용입니다.")

add(R, 21, passage=p(21, [0, 1, 2, 3, "A similar distinction may explain something about scallops.", 5, 6, 7, 8, 9, 12, 13, "For a scallop, many eyes may work like many warning lights that never {_|add up to a single picture}."]),
  choices=["detect movement around the animal", "send any signal to the brain", "see fine details on their own", "join together to form one detailed image of the surroundings", "tell the animal where danger comes from"],
  answer=4,
  exp="가리비의 많은 눈은 경비실의 경고등처럼 '어느 쪽에서 움직임이 있었는지'만 알리고, 그 신호들을 합쳐 하나의 장면을 만들지는 않을 수 있다는 뜻입니다. ①·⑤는 눈이 실제로 하는 일이고, ③은 '눈 하나는 세밀한 것도 감지한다'는 내용과 맞지 않습니다.")

add(R, 22, passage=p(22, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 16]),
  choices=["도시는 정부가 모든 것을 계획할 때 가장 잘 발전한다.", "학교 주변에는 상점이 들어서지 않도록 해야 한다.", "다리는 사람들이 적게 다니는 곳에 놓아야 한다.", "세밀한 계획이 있으면 도시의 미래를 정확히 그릴 수 있다.", "도시 계획은 사람들의 수많은 일상적 선택이 만드는 흐름을 살피고 그것과 함께 작동해야 한다."],
  answer=5,
  exp="학교·빵집·버스 노선처럼 각자의 선택이 모여 도시의 모습이 만들어지므로, 계획은 그 흐름을 먼저 관찰하고 함께 작동할 때 효과적이라는 것이 요지입니다. ④는 '아무리 세밀한 계획도 미래의 완전한 그림이 될 수 없다'는 내용과 반대입니다.")

add(R, 23, passage=p(23, [0, "Some accounts give the first factor control and treat the others as an outer setting.", 2, 3, "A better approach is to view the organism as an organized whole.", ('r', 5, 'the employ of genes', 'the use of genes'), 6, 7, 8, 9, 10, 11, 13]),
  choices=["seeing a living thing as an active whole rather than a prisoner of its genes", "how birds find new places to feed", "why genes have no effect on behavior", "the reasons some birds share food with others", "how a prisoner changes their behavior over time"],
  answer=1,
  exp="유전자가 행동을 지배하고 나머지는 배경일 뿐이라는 설명을 비판하고, 생물을 여러 과정이 함께 작동하는 능동적인 전체로 보자는 글입니다. ③은 '유전적 능력도 반응을 가능하게 한다'는 내용과 맞지 않는 지나친 주장이고, ⑤는 비유에서 빌린 함정입니다.")

add(R, 24, passage=p(24, [0, 1, "In one experiment, people first saw either an animal or a plant.", 3, 4, 5, 6, 7, 9, 11, 12, 14]),
  choices=["How Plants Catch Our Attention", "A Water Droplet Is Hard to See", "Why an Animal Picture Makes Us Miss the Next One", "Training Your Eyes to Read Faster", "Why a Garden Helps People Relax"],
  answer=3,
  exp="동물 사진은 식물 사진보다 처리 능력을 더 많이 차지해서, 바로 뒤에 나온 물방울을 더 자주 놓치게 만든다는 실험입니다. ①은 식물이 배경처럼 보인다는 내용과 반대입니다.")

add(R, 29, passage=p(29, [0, ('r', 1, 'who is learning', 'who {1|is} learning'), ('r', 2, 'while also discovering', 'while also {2|discovering}'), ('r', 3, 'relationships built over', 'relationships {3|built} over'), 4, 5, ('r', 6, 'when informal support matters', 'when informal support {4|matters}'), 7, 8, 10, ('r', 11, 'and frustrate one', 'and {5|frustrating} one')]),
  answer=5,
  exp="⑤ 조동사 can 뒤에 help와 나란히 이어지는 동사이므로 동사원형 frustrate가 되어야 합니다. ① 단수 선행사 a new graduate에 맞춘 is ② 접속사 while 뒤 분사 discovering ③ relationships를 꾸미는 과거분사 built ④ 단수 주어 informal support에 맞춘 matters가 맞습니다.")

add(R, 30, passage=p(30, ["Young hosts of very different kinds can develop communities of microorganisms in similar ways.", ('r', 1, 'still developing', 'still {1|developing}'), ('r', 2, "can't digest them", "{2|can't} digest them"), 3, 4, ('r', 5, 'releases fewer defensive', 'releases {3|fewer} defensive'), ('r', 6, 'available to harmful ones', 'available to {4|helpful} ones'), ('r', 7, 'benefit indirectly', 'benefit {5|indirectly}'), 13]),
  answer=4,
  exp="이로운 미생물이 자리를 잡으면 '해로운(harmful)' 미생물이 쓸 자원을 먼저 차지해 숙주를 보호합니다. 이미 문장 앞부분이 helpful organisms이므로 helpful ones는 문맥에 맞지 않습니다.")

add(R, 31, passage=p(31, [0, 1, 2, 3, 4, 5, 6, "A signal can thus change a decision before a costly encounter.", 8, 9, 12, 13, "That interaction can help explain why communication can reduce <<>>."]),
  choices=["aggression", "cooperation", "curiosity", "distance", "information"],
  answer=1,
  exp="거미줄 주인의 진동 신호를 보고 침입자가 물러나면, 둘 다 다칠 위험 없이 문제가 해결됩니다. 신호가 싸움을 대신하므로 의사소통이 '공격(aggression)'을 줄인다는 결론입니다. ⑤는 신호가 오히려 정보를 준다는 내용과 반대입니다.")

add(R, 32, passage=p(32, [0, 1, 2, 3, 4, "Robbins draws a boundary between <<>> and passing judgment on the goal itself.", 7, 8, 9, 10, 11, ('r', 12, 'In such circumstances, a calculation', 'A calculation'), 14]),
  choices=["making laws for the town", "studying the means used to reach a goal", "asking residents what they want", "spending money on public services", "measuring how happy people are"],
  answer=2,
  exp="경제학자는 도서관과 버스 중 무엇이 얼마나 드는지(수단)는 분석할 수 있지만, 무엇을 더 중시해야 하는지(목표)는 정할 수 없습니다. 따라서 빈칸은 '목표에 이르는 수단을 연구하는 것'입니다. ③·⑤는 목표에 대한 판단에 가깝습니다.")

add(R, 33, passage=p(33, [0, 1, 2, 3, 4, 5, "Listing the historical facts does not resolve the disagreement.", "Yet a decision to refrain would <<>>.", 8, 12, 13]),
  choices=["save more lives in the long run", "show respect for science", "also express a value", "end the disagreement for good", "keep the facts hidden"],
  answer=3,
  exp="개입하지 않으면 문화적 자율은 지키지만 막을 수 있던 죽음을 허용하게 됩니다. 즉 하지 않는 결정도 어떤 가치를 택하는 것이므로, 빈칸은 '역시 가치를 드러낸다'입니다. ①은 반대 결과이고, ④는 '사실만으로 해결되지 않는다'는 내용과 맞지 않습니다.")

add(R, 34, passage=p(34, [0, 1, 2, 3, 4, 5, 6, ('r', 7, 'have a history tied to family circumstances', '<<>>'), 8, 9, 10, 11, 15]),
  choices=["be shared by everyone in a society", "change completely in adulthood", "depend only on how much money a family has", "come from a person's own nature alone", "have a history tied to family circumstances"],
  answer=5,
  exp="어릴 때 어떤 음악과 책을 접했는지가 가족과 사회 집단에 따라 다르므로, 자연스러워 보이는 취향도 '가족 환경과 얽힌 역사'를 가집니다. ③은 '돈은 한 부분일 뿐'이라는 내용과 맞지 않고, ④는 정반대입니다.")

add(R, 35, passage=p(35, [0, 1, 2, ('u', 3), ('u', 4), ('u', 5), ('u', "Many cities now ask households to sort their plastic and glass every week."), ('u', 6), 7, 11, 12]),
  answer=4,
  exp="공장에서 나오는 깨끗한 단일 재료 조각은 분류가 쉬워 다시 원료로 쓰기 좋다는 글입니다. ④는 가정에서 플라스틱과 유리를 분리하는 이야기로, 소비 후 쓰레기에 관한 내용이라 흐름에서 벗어납니다.")

add(R, 36, given=s(36, 0) + ' ' + s(36, 1),
  parts=[["A", s(36, 4) + ' ' + s(36, 5) + " Some European legal systems therefore consider the autonomy of people affected by speech when setting its limits."],
         ["B", s(36, 2) + ' ' + s(36, 3)],
         ["C", s(36, 7) + ' ' + s(36, 8) + ' ' + s(36, 13)]],
  answer=2,
  exp="(B) 말하는 사람에게 표현의 자유가 중요한 이유와 'however' 듣는 쪽의 관점 → (A) 거짓 고발·사생활 공개라는 예와 법의 고려 → (C) 두 관점을 정리하며 법이 두 이익의 관계를 따져야 한다는 순서입니다.")

add(R, 37, given=s(37, 0) + ' ' + s(37, 1),
  parts=[["A", s(37, 2) + ' ' + s(37, 3)],
         ["B", s(37, 7) + ' ' + s(37, 8) + ' ' + s(37, 14)],
         ["C", s(37, 4) + ' ' + s(37, 5) + ' ' + s(37, 6)]],
  answer=1,
  exp="(A) 'One reason' 운전자가 자기 시력에 맞게 습관을 조절함 → (C) 'Another reason' 도로는 더 넓은 능력을 요구함 → (B) 잘 보이는 물체도 놓칠 수 있으므로 시력 검사는 안전 운전의 일부만 보여 준다는 순서입니다.")

add(R, 38, given=s(38, 4),
  passage=p(38, [0, 'M', 1, 'M', 2, 3, 'M', 5, 'M', 6, 7, 'M', 8, 9]),
  answer=3,
  exp="③ 앞에서 영어 사용자는 twelve를 하나의 낱말로 외운다고 했고, 주어진 문장은 이와 대조되는 중국어의 예입니다. ③ 뒤의 'These differences'가 두 언어의 차이를 함께 가리킵니다.")

add(R, 39, given=s(39, 8),
  passage=p(39, [0, 1, 'M', 2, 3, 'M', 4, 'M', 5, 'M', 6, 'M', "Rather, it is the difference in the effectiveness of the connections that matters.", 9, 10, 11, 12]),
  answer=5,
  exp="⑤ 뒤의 'Rather'는 '실제로 뇌에 물이 흐르는 것은 아니다'라는 주어진 문장을 받아, 중요한 것은 연결의 효율 차이라고 바로잡습니다. 호스 비유가 연습의 효과를 설명한다는 ⑤ 앞 문장 다음에 비유의 한계를 짚는 흐름입니다.")

add(R, 40, passage=p(40, [0, 1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 15]),
  summary="A short <<(A)>> in a pleasant experience can make people enjoy it more, because the contrast helps them notice a feeling they had begun to <<(B)>>.",
  ab=[["break", "take for granted"], ["increase", "take for granted"], ["break", "remember"], ["change", "dislike"], ["increase", "remember"]],
  answer=1,
  exp="중간에 20초 '쉬는 시간(break)'이 있던 집단이 마사지를 덜 받고도 더 높게 평가했습니다. 쉬었다가 다시 시작되면 대비가 생겨, '당연하게 여기기(take for granted)' 시작한 즐거움을 다시 느끼게 된다는 글입니다.")

R.finish(["distract", "ankle", "reluctant", "reflect", "gesture", "reassurance", "scallop", "assemble", "detect", "region", "sensitive", "nervous system", "visual", "proposal", "redirect", "collective", "settlement", "inherited", "generous", "motivation", "genetic", "organism", "prisoner", "dismiss", "exclusive", "attentional", "droplet", "vegetation", "capacity", "succession", "graduate", "assignment", "remote", "informal", "favorable", "frustrate", "guidance", "microorganism", "immune system", "bacteria", "digest", "defensive", "resident", "vibration", "retreat", "territory", "opponent", "aggression", "budget", "economist", "undesirable", "objective", "priority", "vaccination", "colonial", "smallpox", "refrain", "autonomy", "outlook", "elegant", "scrap", "manufacturer", "aluminum", "accusation", "reputation", "interfere", "licensing", "intersection", "memorize", "decimal", "nozzle", "literal", "massage", "interruption", "stimulus"],
         mean={"scallop": "가리비", "prisoner": "죄수, 갇힌 사람", "attentional": "주의의", "droplet": "물방울", "frustrate": "좌절시키다, 답답하게 하다", "digest": "소화하다", "defensive": "방어의", "aggression": "공격(성)", "smallpox": "천연두", "aluminum": "알루미늄", "massage": "마사지"})
