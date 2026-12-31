/* 문장 데이터. 문장 | 뜻 | 다른 카드 | 장면
   [ ] 는 빈칸(오늘 단어). 다른 카드 n 은 core.js 의 sentence 가 그때그때 두 장(모음만 다른 단어와 같은 묶음 단어. 장면 그림이 답을 정한다), - 는 빈칸 없이 듣기만.
   장면: a b 나란히, a>b 는 b 위에 a, a<b 는 b 안에 a, a*6 은 a 여섯 개. 문장 속 단어도 같은 묶음 단어와 the, a, I, has 같은 말만 쓴다.
   #2:am 은 첫 이야기, #2:am+ 는 다시 하는 날의 새 이야기. 1권은 낱글자 책이라 빈칸이 없고 부모가 1권으로 옮겼을 때만 나온다. */
const SENT = {}, SENT_TEXT = `
#2:am
The ram has [ham].|숫양이 햄을 가졌어요.|n|ram ham
The ram has [jam].|숫양이 잼을 가졌어요.|n|ram jam
The [ram] is by the man.|숫양이 아저씨 옆에 있어요.|n|ram man
#2:am+
The man has a [ram].|아저씨는 숫양이 있어요.|n|man ram
The [ham] is in the pan.|햄이 프라이팬 안에 있어요.|n|ham<pan
Oh no! The cat has the [jam]!|어머나! 고양이가 잼을 가졌어요!|n|cat jam
#2:ap
The man has a [cap].|아저씨는 모자가 있어요.|n|man cap
The man has a [map].|아저씨는 지도가 있어요.|n|man map
The map is on the [tap]!|지도가 수도꼭지 위에 있어요!|n|map>tap
#2:ap+
The cat has a [cap].|고양이는 모자가 있어요.|n|cat cap
The cat is by the [tap].|고양이가 수도꼭지 옆에 있어요.|n|cat tap
The cat is on the [map]!|고양이가 지도 위에 있어요!|n|cat>map
#2:at
The [cat] is on the mat.|고양이가 매트 위에 있어요.|n|cat>mat
The [rat] is on the cat!|쥐가 고양이 위에 있어요!|n|rat>cat
The [bat] is by the cat.|박쥐가 고양이 옆에 있어요.|n|bat cat
#2:at+
The man has a [cat].|아저씨는 고양이가 있어요.|n|man cat
The cat can see a [rat].|고양이가 쥐를 봐요.|n|cat rat
Look! A [bat] is on the cap!|봐요! 모자 위에 박쥐가 있어요!|n|bat>cap
#2:an
The [man] has a can.|아저씨가 깡통을 들었어요.|n|man can
The [can] is in the pan.|깡통이 프라이팬 안에 있어요.|n|can<pan
The [pan] is on the cat!|프라이팬이 고양이 위에 있어요!|n|pan>cat
#2:an+
I see a [pan].|프라이팬이 보여요.|n|pan
The [man] has the pan.|아저씨가 프라이팬을 들었어요.|n|man pan
The [can] is on the man!|깡통이 아저씨 위에 있어요!|n|can>man
#2:ed
The cat is on the [bed].|고양이가 침대 위에 있어요.|n|cat>bed
The bed is [red].|침대가 빨간색이에요.|ten leg|bed red
I [fed] the cat.|나는 고양이에게 밥을 줬어요.|leg ten|cat
#2:ed+
The rat is on the [bed].|쥐가 침대 위에 있어요.|n|rat>bed
The cap is [red].|모자가 빨간색이에요.|bed leg|cap red
The man [fed] the cat.|아저씨가 고양이에게 밥을 줬어요.|leg ten|man cat
#2:eg
I see a [peg].|빨래집게가 보여요.|n|peg
The cat is in the [keg]!|고양이가 나무통 안에 있어요!|n|cat<keg
The jam is on my [leg]!|잼이 내 다리에 묻었어요!|n|jam>leg
#2:eg+
The rat is on the [keg].|쥐가 나무통 위에 있어요.|n|rat>keg
The cat is on my [leg]!|고양이가 내 다리 위에 있어요!|n|cat>leg
The man has a [peg].|아저씨가 빨래집게를 들었어요.|n|man peg
#2:en
The [hen] is on the bed.|암탉이 침대 위에 있어요.|n|hen>bed
The hen has a [pen].|암탉이 펜을 가졌어요.|n|hen pen
I see [ten] hens!|암탉 열 마리가 보여요!|get fed|ten hen*10
#2:en+
The vet has a [hen].|수의사는 암탉이 있어요.|n|vet hen
The [pen] is on the bed.|펜이 침대 위에 있어요.|n|pen>bed
I see [ten] pens!|펜 열 자루가 보여요!|get fed|ten pen*10
#2:et
My [pet] is on the bed.|내 반려동물이 침대 위에 있어요.|n|pet>bed
My pet is [wet].|내 반려동물이 젖었어요.|get leg|pet wet
The [vet] can see my pet.|수의사가 내 반려동물을 봐요.|n|vet pet
#2:et+
The [vet] has a pen.|수의사는 펜이 있어요.|n|vet pen
The hen is [wet].|암탉이 젖었어요.|bed leg|hen wet
The hen is my [pet].|암탉은 내 반려동물이에요.|n|hen pet
#2:ig
I see a [pig].|돼지가 보여요.|n|pig
The pig can [dig].|돼지가 땅을 파요.|lip wig|pig dig
The pig is [big].|돼지는 커요.|pit wig|pig
#2:ig+
The [pig] is in the pit.|돼지가 구덩이 안에 있어요.|n|pig<pit
I [dig] a pit.|나는 구덩이를 파요.|lip six|dig pit
The pit is [big].|구덩이가 커요.|pig lip|pit
#2:ip
I [sip] my milk.|나는 우유를 홀짝 마셔요.|pig wig|sip milk
The jam is on my [lip].|잼이 내 입술에 묻었어요.|n|jam>lip
Sip, sip, sip!|홀짝, 홀짝, 홀짝!|-|sip
#2:ip+
The man can [sip] the milk.|아저씨는 우유를 홀짝 마실 수 있어요.|pig wig|man sip milk
The ham is on my [lip]!|햄이 내 입술에 닿았어요!|n|ham>lip
It is on my lip!|내 입술에 묻었어요!|-|lip
#2:it
I [sit] by the pit.|나는 구덩이 옆에 앉아요.|pig lip|sit pit
The pig is in the [pit].|돼지가 구덩이 안에 있어요.|n|pig<pit
I can [hit] the pan.|나는 프라이팬을 칠 수 있어요.|lip pig|hit pan
#2:it+
The [pit] is big.|구덩이가 커요.|n|pit
I [hit] the can.|나는 깡통을 쳐요.|pig lip|hit can
The pig can [sit].|돼지가 앉아요.|lip wig|pig sit
#2:ix
I see [six] pigs.|돼지 여섯 마리가 보여요.|sit hit|six pig*6
I [mix] the jam.|나는 잼을 섞어요.|pig lip|mix jam
I can [fix] the tap.|나는 수도꼭지를 고칠 수 있어요.|pig lip|fix tap
#2:ix+
I [fix] the van.|나는 승합차를 고쳐요.|pig lip|fix van
The man can [mix] the jam.|아저씨는 잼을 섞을 수 있어요.|lip wig|man mix jam
I see [six] hens!|암탉 여섯 마리가 보여요!|sit hit|six hen*6
#2:og
The [dog] is on the log.|개가 통나무 위에 있어요.|n|dog>log
The fox is in the [log].|여우가 통나무 안에 있어요.|n|fox<log
The dog can [jog].|개가 천천히 달려요.|fox ox|dog
#2:og+
The cat is on the [log].|고양이가 통나무 위에 있어요.|n|cat>log
The [dog] has a hat.|개는 모자가 있어요.|n|dog hat
Hop on the log, dog!|통나무에 올라가, 개야!|-|dog>log
#2:op
I see a [top].|팽이가 보여요.|n|top
I can [hop].|나는 깡충 뛸 수 있어요.|fox ox|hop
The bubble can [pop]!|비눗방울이 펑 터질 수 있어요!|fox ox|bubble pop
#2:op+
The fox can [hop].|여우가 깡충 뛰어요.|pot ox|fox hop
The fox has a [top].|여우는 팽이가 있어요.|n|fox top
I [pop] the bubble!|나는 비눗방울을 펑 터뜨려요!|fox ox|pop bubble
#2:ot
I see a [pot].|냄비가 보여요.|n|pot
The pot is [hot].|냄비가 뜨거워요.|dog fox|pot hot
A [dot] is on the pot.|점이 냄비에 있어요.|n|dot>pot
#2:ot+
The dog has a [pot].|개는 냄비가 있어요.|n|dog pot
The [dot] is on the dog.|점이 개한테 있어요.|n|dot>dog
The pan is [hot]!|프라이팬이 뜨거워요!|dog fox|pan hot
#2:ox
The [fox] is in the box.|여우가 상자 안에 있어요.|n|fox<box
The [ox] is in the box.|황소도 상자 안에 있어요.|n|ox<box
The dog is on the [box]!|개가 상자 위에 있어요!|n|dog>box
#2:ox+
The [ox] has a box.|황소는 상자가 있어요.|n|ox box
The [box] is on the log.|상자가 통나무 위에 있어요.|n|box>log
The [fox] is on the ox!|여우가 황소 위에 있어요!|n|fox>ox
#2:ub
The [cub] is in the tub.|아기 곰이 욕조 안에 있어요.|n|cub<tub
I [rub] the cub.|나는 아기 곰을 문질러요.|tub pup|rub cub
The bug is in the [tub].|벌레가 욕조 안에 있어요.|n|bug<tub
#2:ub+
The cup is in the [tub].|컵이 욕조 안에 있어요.|n|cup<tub
The pup can see the [cub].|강아지가 아기 곰을 봐요.|n|pup cub
I [rub] my leg.|나는 다리를 문질러요.|tub pup|rub leg
#2:ug
The [bug] is on the rug.|벌레가 깔개 위에 있어요.|n|bug>rug
The pup is on the [rug].|강아지도 깔개 위에 있어요.|n|pup>rug
I [hug] the pup.|나는 강아지를 안아 줘요.|cub tub|hug pup
#2:ug+
The pup can see a [bug].|강아지가 벌레를 봐요.|n|pup bug
The bug can [hug] the pup!|벌레가 강아지를 안아 줘요!|tub cub|bug hug pup
The cup is on the [rug].|컵이 깔개 위에 있어요.|n|cup>rug
#2:un
I see the [sun].|해가 보여요.|n|sun
I [run] in the sun.|나는 햇빛 속을 달려요.|pup tub|run sun
It is [fun]!|재미있어요!|cub tub|run
#2:un+
The pup can [run].|강아지가 달려요.|cub tub|pup run
The pup is in the [sun].|강아지가 햇빛 속에 있어요.|n|pup sun
It is [fun] to hug.|안아 주는 건 재미있어요.|cub tub|pup hug
#2:up
The [pup] is in the cup.|강아지가 컵 안에 있어요.|dug but|pup<cup
The bug is on the [cup].|벌레가 컵 위에 있어요.|dug but|bug>cup
The pup can run [up].|강아지가 위로 달려요.|cub tub|pup up
#2:up+
The pup has a [cup].|강아지는 컵이 있어요.|dug but|pup cup
The sun is [up].|해가 떴어요.|cub tub|sun up
The bug is on the [pup]!|벌레가 강아지 위에 있어요!|dug but|bug>pup
#3-0
The ape has a [cap].|유인원은 모자가 있어요.|n|ape cap
The ape has a [cape].|유인원은 망토가 있어요.|n|ape cape
The cape has [tape] on it.|망토에 테이프가 붙었어요.|n|cape tape
#3-0+
The [tape] is on the cap.|테이프가 모자 위에 있어요.|n|tape>cap
The ape has the [cap].|유인원이 모자를 가졌어요.|n|ape cap
The [cape] is on the ape.|망토가 유인원 위에 있어요.|n|cape>ape
#3:ake
I [bake] a cake.|나는 케이크를 구워요.|lake ape|bake cake
The ape has the [cake].|유인원이 케이크를 가졌어요.|n|ape cake
The ape is by the [lake].|유인원이 호숫가에 있어요.|n|ape lake
#3:ake+
I see a big [lake].|큰 호수가 보여요.|n|lake
The [cake] is by the lake.|케이크가 호숫가에 있어요.|n|cake lake
The ape can [bake].|유인원이 빵을 구워요.|lake game|ape bake
#3:ame
My [name] is on the cake.|내 이름이 케이크에 있어요.|n|name>cake
The ape has a [game].|유인원은 게임이 있어요.|n|ape game
It is the same [game]!|똑같은 게임이에요!|n|game
#3:ame+
I like the [game].|나는 그 게임이 좋아요.|n|game
My [name] is on the cap.|내 이름이 모자에 있어요.|n|name>cap
We like the same [cake]!|우리는 같은 케이크를 좋아해요!|n|cake
#3:ape
The [ape] has a cape.|유인원은 망토가 있어요.|n|ape cape
The [cape] is by the lake.|망토가 호숫가에 있어요.|n|cape lake
The ape has [tape].|유인원은 테이프가 있어요.|n|ape tape
#3:ape+
The [ape] is by the lake.|유인원이 호숫가에 있어요.|n|ape lake
I see a [cape] on the ape.|유인원 위에 망토가 보여요.|n|cape>ape
The [tape] is on the cake!|테이프가 케이크 위에 있어요!|n|tape>cake
#3:ike
I have a [bike].|나는 자전거가 있어요.|n|bike
I like my [bike].|나는 내 자전거가 좋아요.|n|bike
I go on a [hike].|나는 산길을 걸으러 가요.|n|hike pine
#3:ike+
The [bike] is by the pine.|자전거가 소나무 옆에 있어요.|n|bike pine
I like to [hike].|나는 산길 걷기를 좋아해요.|n|hike
We go on a [hike]!|우리는 산길을 걸으러 가요!|n|hike
#3:ine
I see a [pine].|소나무가 보여요.|n|pine
I see a [line] by the pine.|소나무 옆에 줄이 보여요.|n|line pine
I see [nine] bikes!|자전거 아홉 대가 보여요!|like dive|nine bike*9
#3:ine+
The hen is on the [line].|암탉이 줄 위에 있어요.|n|hen>line
The hive is on the [pine].|벌집이 소나무에 있어요.|n|hive>pine
I see [nine] hens!|암탉 아홉 마리가 보여요!|like dive|nine hen*9
#3:ive
I see a [hive].|벌집이 보여요.|n|hive
I see [five] hives!|벌집이 다섯 개 보여요!|like hike|five hive
I can [dive].|나는 물에 뛰어들 수 있어요.|nine hive|dive
#3:ive+
The [hive] is on the pine.|벌집이 소나무에 있어요.|n|hive>pine
I like to [dive].|나는 물에 뛰어드는 게 좋아요.|nine hive|dive
I see [five] bikes!|자전거가 다섯 대 보여요!|like hike|five bike
#3:ole
I see a big [hole].|큰 구멍이 보여요.|n|hole
The [mole] is in the hole.|두더지가 구멍 안에 있어요.|n|mole<hole
The mole has a [pole].|두더지가 막대를 가졌어요.|n|mole pole
#3:ole+
The [mole] has a rose.|두더지가 장미를 가졌어요.|n|mole rose
The rose is in the [hole]!|장미가 구멍에 빠졌어요!|n|rose<hole
The rope is on the [pole].|밧줄이 막대에 있어요.|n|rope>pole
#3:ope
The mole has a [rope].|두더지는 밧줄이 있어요.|n|mole rope
I hope it is a [rope].|그게 밧줄이면 좋겠어요.|n|rope
[Nope]! It is in the hole!|아니요! 구멍 안에 있어요!|hop map|nope hole
#3:ope+
The [rope] is in the hole.|밧줄이 구멍 안에 있어요.|n|rope<hole
I hope the mole has a [rope].|두더지에게 밧줄이 있으면 좋겠어요.|n|mole rope
[Nope]! It is a hose!|아니요! 그건 호스예요!|hop map|nope hose
#3:ose
I see a [rose].|장미가 보여요.|n|rose
The rose is on my [nose]!|장미가 내 코 위에 있어요!|n|rose>nose
The [hose] is on the pole.|호스가 막대에 있어요.|n|hose>pole
#3:ose+
The rose is by my [nose].|장미가 내 코 옆에 있어요.|n|rose nose
The [rose] is by the hole.|장미가 구멍 옆에 있어요.|n|rose hole
The mole has a [hose].|두더지는 호스가 있어요.|n|mole hose
#3:use
I use a [cube].|나는 정육면체를 써요.|cub tub|cube
The pup has a [cube].|강아지가 정육면체를 가졌어요.|cub tub|pup cube
The muse is cute!|뮤즈가 귀여워요!|-|muse cute
#3:use+
The [cube] is on the bed.|정육면체가 침대 위에 있어요.|cub tub|cube>bed
I can use the [cube].|나는 정육면체를 쓸 수 있어요.|cub tub|cube
Look! A cute cube!|봐요! 귀여운 네모 상자예요!|-|cute cube
#3:ute
The [pup] is cute.|강아지가 귀여워요.|cup pop|pup
I see a cute [cub].|귀여운 아기 곰이 보여요.|cube cab|cub
The cute muse has a cube.|귀여운 뮤즈는 네모 상자가 있어요.|-|muse cube
#3:ute+
I see a cute [cube].|귀여운 정육면체가 보여요.|cub tub|cube
The cute [pup] has a cube.|귀여운 강아지가 정육면체를 가졌어요.|cup pop|pup cube
The cube is cute!|네모 상자가 귀여워요!|-|cube cute
#4:bl
I have a [block].|나는 블록이 있어요.|n|block
The block is [black].|블록이 검은색이에요.|clam plum|block black
I have a blue block!|나는 파란 블록이 있어요!|-|blue block
#4:bl+
The [block] is on the plate.|블록이 접시 위에 있어요.|n|block>plate
I like the [black] block.|나는 검은 블록이 좋아요.|bled clap|black block
The blue block is on the plane!|파란 블록이 비행기에 있어요!|-|block>plane
#4:cl
The [clam] has a clock.|조개가 시계를 가졌어요.|n|clam clock
The [clock] is on the plate.|시계가 접시 위에 있어요.|n|clock>plate
I [clap] for the clam.|나는 조개에게 손뼉을 쳐요.|plum glad|clap clam
#4:cl+
I see a big [clock].|큰 시계가 보여요.|n|clock
The clock is on the [clam]!|시계가 조개 위에 있어요!|n|clock>clam
I am glad and I [clap].|나는 기뻐서 손뼉을 쳐요.|plum clam|glad clap
#4:gl
I have a [glass].|나는 유리잔이 있어요.|bled blue|glass
I have a [globe].|나는 지구본이 있어요.|bled blue|globe
I am glad! I have a [globe]!|기뻐요! 나는 지구본이 있어요!|n|globe
#4:gl+
The [globe] is on the plane.|지구본이 비행기에 있어요.|bled blue|globe>plane
The plum is in the [glass].|자두가 유리잔 안에 있어요.|bled blue|plum<glass
The [glass] is on the plate.|유리컵이 접시 위에 있어요.|n|glass>plate
#4:pl
I have a [plum].|나는 자두가 있어요.|n|plum
The plum is on the [plate].|자두가 접시 위에 있어요.|n|plum>plate
The plate is on the [plane]!|접시가 비행기에 있어요!|n|plate>plane
#4:pl+
I see a [plane].|비행기가 보여요.|n|plane
The clam is on the [plate].|조개가 접시 위에 있어요.|n|clam>plate
The clam has a [plum].|조개는 자두가 있어요.|n|clam plum
#4:cr
I see a [crab].|게가 보여요.|n|crab
The crab is on the [crane].|게가 기중기 위에 있어요.|n|crab>crane
The egg has a [crack]!|달걀에 금이 갔어요!|n|egg crack
#4:cr+
The [crane] is by the track.|기중기가 길 옆에 있어요.|n|crane track
The [crab] is on the truck.|게가 트럭에 탔어요.|n|crab>truck
The glass has a [crack]!|유리컵에 금이 갔어요!|n|glass crack
#4:dr
I have a [dress].|나는 드레스가 있어요.|n|dress
I have a [drum].|나는 북이 있어요.|n|drum
Oh no! I [drop] the drum!|어머나! 북을 떨어뜨렸어요!|crab grass|drum
#4:dr+
The [drum] is on the truck.|북이 트럭에 있어요.|n|drum>truck
The [dress] is on the grass.|드레스가 풀밭에 있어요.|n|dress grass
I [drop] the dress!|나는 드레스를 떨어뜨렸어요!|crab grass|dress
#4:gr
The [grill] is on the grass.|그릴이 풀밭에 있어요.|n|grill grass
The crab is on the [grass].|게도 풀밭에 있어요.|n|crab grass
The crab has [grapes].|게가 포도를 가졌어요.|n|crab grapes
#4:gr+
I see [grapes].|포도가 보여요.|n|grapes
The grapes are on the [grill].|포도가 그릴 위에 있어요.|n|grapes>grill
The drum is on the [grass].|북이 풀밭에 있어요.|n|drum grass
#4:tr
The [truck] is on the track.|트럭이 길 위에 있어요.|n|truck track
The [track] is by the grass.|길이 풀밭 옆에 있어요.|n|track grass
We go on a trip in a [truck]!|우리는 트럭을 타고 여행을 가요!|n|truck
#4:tr+
The crab is on the [truck].|게가 트럭에 탔어요.|n|crab>truck
I see a big [truck].|커다란 트럭이 보여요.|n|truck
I see a [track].|기찻길이 보여요.|n|track
#4:sm
I [smell] a snack.|나는 간식 냄새를 맡아요.|snake snug|smell snack
The snake can [smile].|뱀이 웃어요.|snug Swiss|snake smile
Oh no! I see [smoke]!|어머나! 연기가 보여요!|n|smoke
#4:sm+
I have a big [smile].|나는 활짝 웃어요.|n|smile
I [smell] the rose.|나는 장미 냄새를 맡아요.|snake snug|smell rose
The [smoke] is by the stone.|연기가 돌 옆에 있어요.|n|smoke stone
#4:st
I see a big [stone].|큰 돌이 보여요.|n|stone
I [stop] by the stone.|나는 돌 옆에 멈춰요.|snake snug|stop stone
I have a [stick].|나는 막대기가 있어요.|n|stick
#4:st+
The snake is on a [stone].|뱀이 돌 위에 있어요.|n|snake>stone
The [stick] is by the snake.|막대기가 뱀 옆에 있어요.|n|stick snake
The truck can [stop].|트럭이 멈출 수 있어요.|snake stone|truck stop
#4:sw
I can [swim].|나는 수영할 수 있어요.|snake snug|swim
I [swim] in the lake.|나는 호수에서 헤엄쳐요.|snake snug|swim lake
I can swing!|나는 그네를 탈 수 있어요!|-|swing
#4:sw+
The snake can [swim].|뱀이 수영해요.|snug smog|snake swim
I like the [Swiss] snack.|나는 스위스 간식이 좋아요.|swam stop|swiss snack
The snake can swing!|뱀이 그네를 타요!|-|snake swing
#4:sn
The [snake] has a snack.|뱀은 간식이 있어요.|n|snake snack
The [snack] is on the stone.|간식이 돌 위에 있어요.|n|snack>stone
The [snack] is by the snake.|간식이 뱀 옆에 있어요.|n|snack snake
#4:sn+
I have a [snack].|나는 간식이 있어요.|n|snack
The [snake] can smell it.|뱀이 그 냄새를 맡아요.|n|snake smell
I can snap the [stick].|나는 막대기를 딱 부러뜨릴 수 있어요.|n|stick
#5:ai
I see the [rain].|비가 와요.|n|rain
The [snail] is in the rain.|달팽이가 비를 맞아요.|n|snail rain
The snail is on the [train]!|달팽이가 기차에 탔어요!|n|snail>train
#5:ai+
The [train] is by the sea.|기차가 바다 옆에 있어요.|n|train sea
I see [rain] by the train.|기차 옆에 비가 와요.|n|rain train
The seal can see the [snail].|물개가 달팽이를 봐요.|n|seal snail
#5:ay
The rain is [gray].|비구름이 회색이에요.|tree seal|rain gray
I have [clay].|나는 찰흙이 있어요.|n|clay
The clay is on the [tray].|찰흙이 쟁반 위에 있어요.|n|clay>tray
#5:ay+
The snail is on the [tray].|달팽이가 쟁반 위에 있어요.|n|snail>tray
The snail has [clay].|달팽이는 찰흙이 있어요.|n|snail clay
The day is [gray].|오늘은 날이 흐려요.|tree seal|rain gray
#5:ee
I see a big [tree].|큰 나무가 보여요.|n|tree
The [bee] is on the tree.|꿀벌이 나무 위에 있어요.|n|bee>tree
The bee is on my [feet]!|꿀벌이 내 발 위에 있어요!|n|bee>feet
#5:ee+
The [bee] is on the train.|꿀벌이 기차에 탔어요.|n|bee>train
The train is by the [tree].|기차가 나무 옆에 있어요.|n|train tree
The clay is on my [feet]!|찰흙이 내 발에 묻었어요!|n|clay>feet
#5:ea
I see the [sea].|바다가 보여요.|n|sea
The [seal] is in the sea.|물개가 바다에 있어요.|n|seal sea
The seal can [eat].|물개가 먹어요.|tree snail|seal eat
#5:ea+
The [seal] is on the train.|물개가 기차에 탔어요.|n|seal>train
The train is by the [sea].|기차가 바다 옆에 있어요.|n|train sea
The snail can [eat].|달팽이가 먹어요.|tree seal|snail eat
#5:oa
The [goat] has a coat.|염소는 외투가 있어요.|n|goat coat
The crow is on the [coat].|까마귀가 외투 위에 있어요.|n|crow>coat
The goat is on a [boat]!|염소가 배에 탔어요!|n|goat>boat
#5:oa+
I see a [boat].|배가 보여요.|n|boat
The [coat] is on the boat.|외투가 배에 있어요.|n|coat>boat
The [goat] is in the snow.|염소가 눈 속에 있어요.|n|goat snow
#5:ow
I see the [snow].|눈이 보여요.|n|snow
The [crow] is in the snow.|까마귀가 눈 속에 있어요.|n|crow snow
The crow can [blow].|까마귀가 후 불어요.|goat road|crow blow
#5:ow+
The [crow] is on the boat.|까마귀가 배에 탔어요.|n|crow>boat
The crow can [blow] the snow.|까마귀가 눈을 후 불어요.|goat road|blow snow
The goat is in the [snow].|염소가 눈 속에 있어요.|n|goat snow
#5:ue
I have [glue].|나는 풀이 있어요.|n|glue
The glue is [blue].|풀은 파란색이에요.|goat road|glue blue
The goat has blue glue!|염소가 파란 풀을 가졌어요!|-|goat glue
#5:ue+
The [glue] is on the boat.|풀이 배에 있어요.|n|glue>boat
The goat has a [blue] suit.|염소는 파란 양복이 있어요.|grow road|blue suit
The crow has blue glue!|까마귀가 파란 풀을 가졌어요!|-|crow glue
#5:ui
The goat has a [suit].|염소는 양복이 있어요.|n|goat suit
The goat has [fruit].|염소는 과일이 있어요.|n|goat fruit
Oh no! The fruit is on the suit!|어머나! 과일이 양복에 묻었어요!|-|fruit>suit
#5:ui+
The crow has [fruit].|까마귀는 과일이 있어요.|n|crow fruit
The [suit] is on the boat.|양복이 배에 있어요.|n|suit>boat
The fruit is in the snow!|과일이 눈 속에 있어요!|-|fruit snow
#5:ch
I [chop] the plum.|나는 자두를 썰어요.|chin dish|chop plum
I can [chop] the peach.|나는 복숭아를 썰어요.|chin dish|chop peach
The peach is on my [chin].|복숭아가 내 턱에 묻었어요.|n|peach chin
#5:ch+
The snow is on my [chin]!|눈이 내 턱에 묻었어요!|n|snow chin
I can [chop] the fruit.|나는 과일을 썰 수 있어요.|chin dish|chop fruit
I [chop] it on the dish.|나는 접시 위에서 썰어요.|chin peach|chop dish
#5:-ch
I am at the [beach].|나는 바닷가에 있어요.|n|beach
I have a [peach].|나는 복숭아가 있어요.|n|peach
I eat a [peach].|나는 복숭아를 먹어요.|n|peach
#5:-ch+
The [peach] is on the dish.|복숭아가 접시 위에 있어요.|n|peach>dish
The ship is at the [beach].|큰 배가 바닷가에 있어요.|n|ship beach
The crab is on the [beach]!|게가 바닷가에 있어요!|n|crab>beach
#5:sh
I see a big [ship].|큰 배가 보여요.|n|ship
The [shell] is on the ship.|조개껍데기가 배에 있어요.|n|shell>ship
I see a big [shape].|커다란 모양이 보여요.|n|shape
#5:sh+
The fish is on the [ship].|물고기가 배에 탔어요.|n|fish>ship
The [shell] is at the beach.|조개껍데기가 바닷가에 있어요.|n|shell beach
The [shape] is blue.|그 모양은 파란색이에요.|n|shape blue
#5:-sh
I see a [fish].|물고기가 보여요.|n|fish
The fish is in a [dish].|물고기가 그릇 안에 있어요.|n|fish<dish
The [trash] is at the beach.|쓰레기가 바닷가에 있어요.|n|trash beach
#5:-sh+
The peach is on the [dish].|복숭아가 접시 위에 있어요.|n|peach>dish
The [fish] has the peach.|물고기가 복숭아를 가졌어요.|n|fish peach
Oh no! The dish is in the [trash]!|어머나! 접시가 쓰레기통에 있어요!|n|dish<trash
#R2-1
The man has a [cat].|아저씨는 고양이가 있어요.|n|man cat
The cat has a [cap].|고양이는 모자가 있어요.|n|cat cap
The cap is in the [jam]!|모자가 잼에 빠졌어요!|n|cap<jam
#R2-2
The [hen] is on the bed.|암탉이 침대 위에 있어요.|n|hen>bed
The [vet] is by the bed.|수의사가 침대 옆에 있어요.|n|vet bed
The cap is on my [leg]!|모자가 내 다리 위에 있어요!|n|cap>leg
#R2-3
The [pig] is in the pit.|돼지가 구덩이 안에 있어요.|n|pig<pit
I [sip] my milk.|나는 우유를 홀짝 마셔요.|wig pig|sip milk
I see [six] pigs!|돼지 여섯 마리가 보여요!|sit hit|six pig*6
#R2-4
The [fox] is on the log.|여우가 통나무 위에 있어요.|n|fox>log
The fox can [hop].|여우가 깡충 뛰어요.|ox pot|fox hop
The fox is in the [box]!|여우가 상자 안에 있어요!|n|fox<box
#R2-5
The [pup] is in the tub.|강아지가 욕조 안에 있어요.|n|pup<tub
The pup can [run].|강아지가 달려요.|cub tub|pup run
The pup is on the [rug].|강아지가 깔개 위에 있어요.|n|pup>rug
#R3-1
The ape can [bake].|유인원이 빵을 구워요.|lake game|ape bake
The ape has a [cake].|유인원이 케이크를 가졌어요.|n|ape cake
The ape has a [game].|유인원은 게임이 있어요.|n|ape game
#R3-2
I have a [bike].|나는 자전거가 있어요.|n|bike
The bike is by the [pine].|자전거가 소나무 옆에 있어요.|n|bike pine
The [hive] is on the pine!|벌집이 소나무에 있어요!|n|hive>pine
#R3-3
The mole has a [rose].|두더지가 장미를 가졌어요.|n|mole rose
The rose is in the [hole]!|장미가 구멍에 빠졌어요!|n|rose<hole
The mole has a [rope].|두더지는 밧줄이 있어요.|n|mole rope
#R3-4
I use a [cube].|나는 정육면체를 써요.|cub tub|cube
The [pup] is cute.|강아지가 귀여워요.|cup pop|pup
The cute [pup] has a cube.|귀여운 강아지가 정육면체를 가졌어요.|cup pop|pup cube
#R4-1
The clam is on a [plate].|조개가 접시 위에 있어요.|n|clam>plate
The clam has a [block].|조개가 블록을 가졌어요.|n|clam block
I am glad! I have a [plum]!|기뻐요! 나는 자두가 있어요!|n|plum
#R4-2
The [crab] is on the grass.|게가 풀밭에 있어요.|n|crab grass
The crab has a [drum].|게가 북을 가졌어요.|n|crab drum
The crab is on the [truck]!|게가 트럭에 탔어요!|n|crab>truck
#R4-3
The [snake] can swim.|뱀이 수영해요.|n|snake swim
The snake is on a [stone].|뱀이 돌 위에 있어요.|n|snake>stone
The snake has a big [smile].|뱀이 활짝 웃어요.|n|snake smile
#R5-1
The [snail] is on the tree.|달팽이가 나무 위에 있어요.|n|snail>tree
The snail can [eat].|달팽이가 먹어요.|tree seal|snail eat
The snail is on the [tray]!|달팽이가 쟁반 위에 있어요!|n|snail>tray
#R5-2
The [goat] is in the snow.|염소가 눈 속에 있어요.|n|goat snow
The goat has a blue [suit].|염소는 파란 양복이 있어요.|n|goat suit
The goat has [fruit].|염소는 과일이 있어요.|n|goat fruit
#R5-3
The [ship] is at the beach.|큰 배가 바닷가에 있어요.|n|ship beach
The [fish] is on the ship.|물고기가 배에 탔어요.|n|fish>ship
The [shell] is at the beach.|조개껍데기가 바닷가에 있어요.|n|shell beach
#1:a
I see an ant.|개미가 보여요.||ant
I see an apple.|사과가 보여요.||apple
The ant has the apple!|개미가 사과를 가졌어요!||ant apple
#1:b
I have a big bag.|나는 큰 가방이 있어요.||bag
The bag is on the bus.|가방이 버스에 있어요.||bag>bus
I see a bubble on the bus!|버스에 비눗방울이 있어요!||bubble bus
#1:c
I see a cat.|고양이가 보여요.||cat
I see a cup.|컵이 보여요.||cup
The cat is in the cup!|고양이가 컵 안에 있어요!||cat<cup
#1:d
I see my dad.|우리 아빠가 보여요.||dad
I see my dog.|우리 개가 보여요.||dog
Dad and the dog dig!|아빠랑 개가 땅을 파요!||dad dig dog
#1:e
I see an egg.|달걀이 보여요.||egg
I see an elephant.|코끼리가 보여요.||elephant
The elephant has the egg!|코끼리가 달걀을 가졌어요!||elephant egg
#1:f
I see a fox.|여우가 보여요.||fox
The fox has a fan.|여우가 부채를 가졌어요.||fox fan
The fox can fix the fan!|여우가 부채를 고쳐요!||fox fix fan
#1:g
I see a gorilla.|고릴라가 보여요.||gorilla
I have a gift.|나는 선물이 있어요.||gift
The gift is for the gorilla!|선물은 고릴라 거예요!||gift gorilla
#1:h
I see a hen.|암탉이 보여요.||hen
The hen has a hat.|암탉이 모자를 가졌어요.||hen hat
The hen is hot!|암탉은 더워요!||hen hot
#1:i
I see an igloo.|이글루가 보여요.||igloo
I see an insect.|곤충이 보여요.||insect
The insect is in the igloo!|곤충이 이글루 안에 있어요!||insect<igloo
#1:j
I see a jet.|제트기가 보여요.||jet
I have jelly.|나는 젤리가 있어요.||jelly
The jelly is on the jet!|젤리가 제트기에 탔어요!||jelly>jet
#1:k
I see a kid.|아이가 보여요.||kid
I see a kangaroo.|캥거루가 보여요.||kangaroo
The kid and the kangaroo kick!|아이와 캥거루가 발차기해요!||kid kangaroo
#1:l
I see a lamb.|아기 양이 보여요.||lamb
I see a lamp.|램프가 보여요.||lamp
The lamb sees the lamp!|아기 양이 램프를 봐요!||lamb lamp
#1:m
I see my mom.|우리 엄마가 보여요.||mom
Mom has a mug.|엄마가 머그컵을 들었어요.||mom mug
The milk is in the mug!|우유가 머그컵에 있어요!||milk mug
#1:n
I see a nest.|둥지가 보여요.||nest
I see a nut.|도토리가 보여요.||nut
The nut is in the nest!|도토리가 둥지 안에 있어요!||nut<nest
#1:o
I see an ox.|황소가 보여요.||ox
I see an otter.|수달이 보여요.||otter
The octopus sees the otter!|문어가 수달을 봐요!||octopus otter
#1:p
I see a pig.|돼지가 보여요.||pig
The pig has a pan.|돼지가 프라이팬을 가졌어요.||pig pan
The pig has popcorn!|돼지가 팝콘을 가졌어요!||pig popcorn
#1:q
I see a queen.|여왕이 보여요.||queen
The queen has a quilt.|여왕이 이불을 가졌어요.||queen quilt
The queen likes the quilt!|여왕은 이불이 좋아요!||queen quilt
#1:r
I see a robot.|로봇이 보여요.||robot
I see a rat.|쥐가 보여요.||rat
The rat is on the robot!|쥐가 로봇 위에 있어요!||rat>robot
#1:s
I see the sun.|해가 보여요.||sun
I have a sandwich.|나는 샌드위치가 있어요.||sandwich
I eat it in the sun!|나는 햇볕 아래에서 먹어요!||sandwich sun
#1:t
I see a tent.|텐트가 보여요.||tent
I have a tomato.|나는 토마토가 있어요.||tomato
The tomato is in the tent!|토마토가 텐트 안에 있어요!||tomato<tent
#1:u
I have an umbrella.|나는 우산이 있어요.||umbrella
I put it up.|나는 우산을 펴요.||up umbrella
The umbrella is up!|우산이 펴졌어요!||umbrella
#1:v
I see a van.|승합차가 보여요.||van
I have a vest.|나는 조끼가 있어요.||vest
The van is by the volcano!|승합차가 화산 옆에 있어요!||van volcano
#1:w
I see a big wing.|큰 날개가 보여요.||wing
I drink water.|나는 물을 마셔요.||water
I like watermelon!|나는 수박이 좋아요!||watermelon
#1:x
I see a box.|상자가 보여요.||box
I see a fox.|여우가 보여요.||fox
The fox is in the box!|여우가 상자 안에 있어요!||fox<box
#1:y
I have a yoyo.|나는 요요가 있어요.||yoyo
The yoyo is yellow.|요요는 노란색이에요.||yoyo yellow
I like my yellow yoyo!|나는 내 노란 요요가 좋아요!||yellow yoyo
#1:z
I see a zebra.|얼룩말이 보여요.||zebra
The zebra has a zipper.|얼룩말한테 지퍼가 있어요.||zebra zipper
The zebra runs in a zigzag!|얼룩말이 지그재그로 달려요!||zebra zigzag
#R1-1
I see a cat.|고양이가 보여요.||cat
The cat has a bag.|고양이가 가방을 가졌어요.||cat bag
The apple is in the bag!|사과가 가방 안에 있어요!||apple bag
#R1-2
I see a lamb.|아기 양이 보여요.||lamb
The lamb has a hat.|아기 양이 모자를 가졌어요.||lamb hat
Mom likes the hat!|엄마는 모자가 좋아요!||mom hat
#R1-3
I see a pig.|돼지가 보여요.||pig
The pig has a tent.|돼지가 텐트를 가졌어요.||pig tent
The rat is in the tent!|쥐가 텐트 안에 있어요!||rat<tent
#R1-4
I see a zebra.|얼룩말이 보여요.||zebra
The zebra is in the van.|얼룩말이 승합차 안에 있어요.||zebra van
The zebra has a yoyo!|얼룩말이 요요를 가졌어요!||zebra yoyo`;
SENT_TEXT.trim().split('\n').reduce((id, row) => { if (row[0] === '#') { SENT[row.slice(1)] = []; return row.slice(1); } const [t, ko, other, scene] = row.split('|'), m = t.match(/\[(\w+)\]/); SENT[id].push({ t: t.replace(/[[\]]/g, ''), blank: m ? m[1] : null, cut: m ? t.split(m[0]) : null, ko, any: other === 'n', other: m && other !== 'n' ? other.toLowerCase().split(' ').filter(w => w && w !== m[1].toLowerCase()) : [], scene: scene.split(' ') }); return id; }, '');

/* 소리 하나의 단어 식구 (책 단어와 새 단어에 더해 단어 만들기에만 쓰는 것) */
const XTRA = Object.fromEntries('2:ap gap zap|2:at pat|2:ed fed|2:et set bet|2:ig big|2:ip tip rip hip|2:it kit|2:og jog|3:ake wake|4:dr drag|4:gr grip|4:sm smock|5:ai sail nail|5:ay hay say|5:ee feed meet see|5:ea seat meal|5:ow low row'.split('|').map(s => { const [u, ...w] = s.split(' '); return [u, w]; }));
/* 글자 하나 바꾸기나 끼우기의 출발 단어 (e 붙이기, 자음 끼우기, 모음 두 글자). 도착은 늘 오늘 소리의 단어 */
const BASE = 'cap>cape tap>tape pin>pine fin>fine hop>hope mop>mope cop>cope us>use cut>cute back>black lock>block lot>blot bed>bled cap>clap cub>club lip>clip lad>glad gum>glum pan>plan plan>plane cab>crab cane>crane dip>drip rag>drag rip>grip tap>trap tuck>truck sell>smell mile>smile sock>smock top>stop tick>stick tone>stone well>swell nap>snap sack>snack ran>rain fed>feed set>seat got>goat low>blow row>crow sit>suit hip>chip hop>chop rip>rich hip>ship dig>dish cat>chat'.split(' ').map(s => s.split('>'));
/* 모음만 다른 진짜 단어 (어느 단어? 의 보기) */
const VMATE = Object.fromEntries('ham hum|jam gem|ram rim|sam sum|cap cup|map mop|tap top|nap nip|lap lip|bat but|cat cut|rat rot|mat met|sat sit|man men|pan pen|ran run|tan ten|bed bad|red rid|led lid|fed fad|ted tad|leg log|peg pig|beg big|meg mug|pen pan|ten tan|men man|den din|pet pat|vet vat|wet wit|net not|get got|pig peg|dig dog|wig wag|fig fog|lip lap|sip sap|zip zap|sit set|pit pet|hit hat|bit bat|fit fat|fix fox|dog dig|log leg|hog hug|fog fig|hop hip|pop pup|top tap|mop map|cop cap|dot debt|hot hat|pot pet|not net|got get|fox fix|cub cab|tub tab|rub rob|sub sob|bug bag|hug hog|rug rag|tug tag|dug dig|run ran|bun bin|fun fan|cup cap|pup pop'.split('|').map(s => s.split(' ')).filter(x => x[1] !== 'debt' && x[1] !== 'gem'));
/* 바꾸기나 만들기 보기로 넣었을 때 나오면 안 되는 말 */
const AVOID = 'crap tit shit piss ass sex cum fag dick cock fuck slut hell damn drug rum gin gun kill die nig bum butt bra boob rape dyke hag tits dump turd pee poo ho hoe suck stab gag hump lust nip'.split(' ');
