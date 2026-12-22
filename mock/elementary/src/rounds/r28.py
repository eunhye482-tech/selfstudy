# -*- coding: utf-8 -*-
# 초급 28회 — 원본 2024-3-09
import sys; sys.path.insert(0, '/home/user/work/rounds')
from lib import Round, add
R = Round(28, sid='2024-3-09'); p = R.ps; s = R.sent

add(R, 20, passage=p(20, [0, 1, 3, 4, 5, 6, 7, 8, 9]),
 choices=["눈길을 끄는 사진이 있는 글은 믿어도 된다.", "정보를 퍼뜨리기 전에 출처와 근거를 확인해야 한다.", "가짜 정보를 막는 일은 전문가에게만 맡겨야 한다.", "좋은 뜻으로 공유한 정보는 해를 끼치지 않는다.", "공개된 대화에는 누구도 참여하지 말아야 한다."], answer=2,
 exp="출처·시점·다른 근거를 확인하는 것이 공적 대화 참여의 일부라는 주장입니다. ③은 'rather than something left only to a few specialists'와 반대, ④는 'even when ... mean well'과 반대입니다.")

add(R, 21, passage=p(21, [0, 1, 2, 3, 4, 5, 8, 9, 10, "Being near people, in short, does not mean {_|sharing their life}."]),
 choices=["traveling to another country with a friend", "giving people the things they need to live", "asking a host to plan where to eat", "living in the same kind of house as the host", "joining in the daily life of a place"], answer=5,
 exp="가까이 있는 것과 공동체의 일상에 참여해 이해하는 것은 다르다는 뜻입니다. ③·④는 손님이 주인에게 의존한 모습을 잘못 연결한 것입니다.")

add(R, 22, passage=p(22, [0, 1, 2, 3, 4, 5, 6, 7, 11, 12]),
 choices=["동물은 선택할 수 없으므로 도덕적 책임이 전혀 없다.", "도덕은 태어날 때 이미 모두 갖추어져 있다.", "도덕적 책임은 사회가 가르치는 규칙과 말 속에서 자란다.", "칭찬과 비난은 행동을 바꾸는 데 아무 효과가 없다.", "협력하는 능력은 인간 사회에서만 관찰된다."], answer=3,
 exp="도덕 언어는 인간 사회가 만들고 전하는 도구라는 글입니다. ①은 동물도 선택한다는 첫 문장과 반대, ②는 'another step'과 반대입니다.")

add(R, 23, passage=p(23, [0, 1, 2, 3, 4, 5, 6, 7, 10]),
 choices=["why societies make stories about rare events", "how to see an eclipse safely from home", "the difference between a falling cup and the sun", "why scientists should study only strange events", "why everyday events can help explain rare ones"], answer=5,
 exp="익숙한 일(떨어지는 물체)의 설명이 드문 일(일식)을 이해하는 출발점이 된다는 글입니다. ④는 반대, ①은 도입의 일부입니다.")

add(R, 24, passage=p(24, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]),
 choices=["The One Office Design That Works for Everyone", "Open Offices Were a Mistake from the Start", "Why Cubicles Will Never Come Back", "How New Colors Changed the Way We Work", "Office Layouts: A Path That Keeps Turning Back"], answer=5,
 exp="사무실 배치는 직선으로 발전하지 않고 과거의 양식이 돌아온다는 글입니다. ①은 하나의 정답이 없다는 내용과 반대, ③은 반대 방향입니다.")

add(R, 29, passage=p(29, [('r',0,'as more people worked','as more people {1|worked}'), 1, ('r',2,'from poor beginnings to positions','from poor beginnings {2|to} positions'), 3, ('r',5,'problems they wanted','problems {3|what} they wanted'), ('r',6,'could happen when','could {4|happen} when'), 7, 8, ('r',9,'conditions of industrial towns','{5|conditions} of industrial towns'), 10]),
 answer=3,
 exp="③ 선행사 problems를 뒤에서 꾸미는 관계대명사 자리이므로 'that/which'가 되어야 합니다. what은 선행사를 가질 수 없습니다.")

add(R, 30, passage=p(30, [0, 1, 2, ('r',3,'make a person overlook evidence','make a person {1|notice} evidence'), ('r',4,'feel certain about','feel {2|certain} about'), ('r',5,'why the first explanation seemed so convincing','why the first explanation seemed so {3|convincing}'), ('r',6,'by slowing down','by {4|slowing} down'), ('r',8,'more certain than it deserves','more certain than it {5|deserves}'), 9, 10]),
 answer=1,
 exp="빠른 판단은 노력을 아끼지만 근거를 '놓치게(overlook)' 합니다. notice는 정반대입니다.")

add(R, 31, passage=p(31, [0, 1, 2, 3, 4, 5, 6, ('r',7,'response to confusing information','response to <<>> information'), 8, 9, 10, 11, 12]),
 choices=["useful", "confusing", "private", "fresh", "rich"], answer=2,
 exp="밝은 빛이 방향 감각을 흐리게 하므로 나방의 행동은 '헷갈리는(confusing)' 정보에 대한 반응입니다. ①·④는 흐름과 반대입니다.")

add(R, 32, passage=p(32, [0, 1, 2, 3, 4, 5, 6, 7, ('r',9,'without bringing the return an investor wants','<<>>'), 10]),
 choices=["but cannot reach any country at all", "if it can be built without any money", "while offering no good to the public", "with no profit for those who pay", "and always earn more than the investor expects"], answer=4,
 exp="'without bringing the return an investor wants'를 '돈을 댄 사람에게 이익은 주지 않으면서'로 바꾼 ④가 정답입니다. ③은 공공 가치와 반대입니다.")

add(R, 33, passage=p(33, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, ('r',12,'where people spend time when nobody requires them to stay there','where people <<>>')]),
 choices=["choose to stay though they need not", "walk the longest way to a bus", "pass through quickly to reach work", "wait because no other road exists", "can find a low price for goods"], answer=1,
 exp="광장의 질은 꼭 지나야 해서가 아니라 '머물 필요가 없는데도 머무는' 곳에서 드러납니다. ③·④는 반대입니다.")

add(R, 34, passage=p(34, [0, 1, 2, 3, 4, 5, 6, 7, 9, 10, ('r',11,'relationships that can be difficult and valuable at the same time','<<>>')]),
 choices=["a place where no pain or doubt can enter", "a time when one lives apart from all others", "the facts that a person reads about the world", "links that may bring both trouble and worth", "qualities that stay hidden from start to end"], answer=4,
 exp="'relationships that can be difficult and valuable'를 '어려움도 가치도 줄 수 있는 유대'로 바꾼 ④가 정답입니다. ①·②는 반대입니다.")

add(R, 35, passage=p(35, [0, 1, 2, ('u',3), ('u',4), ('u',"Many shops charge a fee to people who want to see their goods."), ('u',5), ('u',6), 7, 8, 9, 11, 12]),
 answer=3,
 exp="딜러가 가게 밖에서도 수집가를 돕는 서비스를 다루는 글입니다. ③은 가게 입장료라는 무관한 내용입니다.")

add(R, 36, given=s(36,0)+' '+s(36,1),
 parts=[["A", s(36,6)+' '+s(36,7)+' '+s(36,8)],
        ["B", s(36,9)+' '+s(36,10)+' '+s(36,11)],
        ["C", s(36,2)+' '+s(36,3)+' '+s(36,4)+' '+s(36,5)]],
 answer=4,
 exp="(C) 지식은 연결된 패턴이라 새 생각이 맞으면 조금만 바꾸면 됨 → (A) 이 때문에(This) 피곤해질 수 있음 → (B) 기존 지식의 역할과 거리의 중요성. (C)−(A)−(B)입니다.")

add(R, 37, given=s(37,0)+' '+s(37,1),
 parts=[["A", s(37,5)+' '+s(37,6)+' '+s(37,7)],
        ["B", s(37,2)+' '+s(37,3)+' '+s(37,4)],
        ["C", s(37,8)+' '+s(37,9)+' '+s(37,10)+' '+s(37,11)]],
 answer=2,
 exp="(B) 갈증·위험 감각이 행동을 이끄는 예 → (A) 몸의 방어와 수리와 예방의 구분 → (C) 때맞춘 대응이 건강·생존과 연결됨. (B)−(A)−(C)입니다.")

add(R, 38, given=s(38,5),
 passage=p(38, [0, 1, 2, 3, 4, 'M', 6, 'M', 7, 'M', 8, 'M', 9, 'M', 11]),
 answer=1,
 exp="① 앞의 '팔은 쌓을 대상이 아니다' 다음에, 카메라 정보를 쓰려면 자기 움직임이 어떻게 보일지 알아야 한다는 문장이 오고, 뒤의 'It can then focus'가 이를 받습니다.")

add(R, 39, given=s(39,6),
 passage=p(39, [0, 1, 2, 3, 4, 'M', 5, 'M', 'M', 7, 'M', 8, 'M', 9, 10]),
 answer=3,
 exp="③ 과거에 통한 방법도 다를 수 있다는 내용 뒤에, 'this uncertainty'가 계획을 어렵게 한다는 결론이 옵니다.")

add(R, 40, passage=p(40, [0, 1, 2, 3, 4, 6, 7, 8, 10]),
 summary="Unlike a system that needs a separate call for each message, human language can <<(A)>> a small number of sounds to express a <<(B)>> variety of messages.",
 ab=[["combine","narrow"],["copy","wide"],["repeat","wide"],["combine","wide"],["lose","narrow"]], answer=4,
 exp="제한된 소리를 다른 순서로 '결합(combine)'해 '넓은(wide)' 범위의 메시지를 만듭니다. narrow는 반대입니다.")

R.finish(["claim","reliable","accurate","source","participate","anthropologist","observe","host","veranda","resident","moral","responsibility","cooperation","blame","praise","eclipse","attraction","physicist","granted","design","layout","partition","cubicle","adapt","industry","empire","poverty","district","evidence","mistaken","convincing","moth","confusing","misleading","cue","network","investment","profit","finance","priority","passersby","optional","destination","isolation","attachment","relationship","concern","dealer","collector","collection","auction","unfamiliar","previous","structure","anticipate","thirst","immune","resource","robot","boundary","goal","manager","grassland","uncertainty","combine","message","vocabulary"])
