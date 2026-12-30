/* 커리큘럼 데이터. 앱 코드는 여기 적힌 표만 읽는다. (phonics_plan/03_curriculum.md, 03b_decisions.md) */
const NAMES = { 1: '알파벳', 2: '단모음', 3: '매직 e', 4: '이중자음', 5: '특별한 소리' };
const WORDS = {
  1: 'a ant apple|b bag bus bubble|c can cat cup|d dad dig dog|e egg elephant|f fan fox fix|g gift gorilla|h hat hen hot|i igloo insect|j jet jug jelly|k kid kangaroo|l lamb lip lamp|m mom mug milk|n nut nest|o ox otter octopus|p pan pig popcorn|q quilt queen|r rat red robot|s sun sandwich|t tap tent tomato|u up umbrella|v van vest volcano|w wing water watermelon|x box six fox|y yoyo yellow|z zebra zigzag zipper',
  2: 'am ham jam ram|ap cap map tap|at bat cat rat|an can man pan|ed bed red|eg keg leg peg|en hen pen ten|et pet vet wet|ig dig pig|ip lip sip|it hit pit sit|ix fix mix six|og dog log|op hop pop top|ot dot hot pot|ox ox box fox|ub cub rub tub|ug bug hug rug|un run sun|up up cup pup',
  3: 'ake bake cake lake|ame game name same|ape ape cape tape|ike bike hike like|ine line nine pine|ive dive five hive|ole hole mole pole|ope hope nope rope|ose hose nose rose|use use muse|ute cute mute',
  4: 'bl blue black block|cl clam clap clock|gl glad glass globe|pl plum plane plate|cr crab crack crane|dr drum dress drink|gr grass grill grapes|tr trip track truck|sm smell smile smoke|st stop stick stone|sw swim swing swiss|sn snap snack snake',
  5: 'ai rain snail train|ay clay gray tray|ee bee feet tree|ea eat sea seal|oa boat coat goat|ow blow crow snow|ue blue glue|ui suit fruit|ch chat chin chop|-ch rich beach peach|sh ship shape shell|-sh dish fish trash'
};
const LISTEN = ['blue', 'drink', 'swing']; // 4권에서 듣기와 뜻으로만 쓰는 단어 (blue 는 5권 ue 에서는 읽는다)
const SAME = { c: 'K', k: 'K', q: 'K', ai: 'A', ay: 'A', ee: 'E', ea: 'E', oa: 'O', ow: 'O', ue: 'U', ui: 'U', '-ch': 'ch', '-sh': 'sh' }; // 소리가 같은 짝
const CONFUSE = ['b d p q', 'm n', 'e i'].map(s => s.split(' ')); // 1권 복습 차시에서만 견주는 글자

/* 차시표. 소리 | 책 단어: 다른 그림 두 개 (,로 나눔) | 몸풀기 소리 / 읽기 속 이전 소리 | 소리 찾기 놀이 | 새 단어 | 막히면 갈 차시
   몸풀기 칸이 비면 바로 앞 차시들에서 가져온다. */
const TABLE = {
  2: { train: ['one', 'one', 'two', 'three', 'three'], teams: [
    { v: 'a', pairs: 'am-an ap-at', rows: [
      'am | ham: jam hat, jam: ram jet, ram: ham rat | / | hide | yam | 1-a 1-m',
      'ap | cap: map cup, map: tap man, tap: cap top | am / am | feed | nap lap | 2-1',
      'at | bat: cat bag, cat: rat cut, rat: bat ram | ap / am | hide | mat sat | 2-2',
      'an | can: pan cap, man: can map, pan: man pen | at am / am | feed | ran tan | 2-1'] },
    { v: 'e', pairs: 'en-an et-at', rows: [
      'ed | bed: red bag, red: bed rat | an ap / am | hide | fed led | 1-e 1-d',
      'eg | keg: leg kid, leg: peg log, peg: keg pen | ed at / am | feed | beg | 2-5',
      'en | hen: ten hat, pen: hen pan, ten: pen tap | eg an / am | hide | men den | 2-4 2-6',
      'et | pet: wet pot, vet: pen van, wet: vet wing | en ed / ap | feed | net get | 2-3 2-7'] },
    { v: 'i', pairs: 'it-et ig-eg', rows: [
      'ig | dig: pig dog, pig: dig peg | et eg / at | hide | wig big | 1-i 1-g',
      'ip | lip: sip leg, sip: lip sun | ig en / an | feed | zip dip | 2-9',
      'it | hit: pit hat, pit: sit pet, sit: hit sip | ip et / ed | hide | fit bit | 2-8 2-10',
      'ix | fix: mix fox, mix: six map, six: fix sit | it ig / eg | feed | | 1-x'] },
    { v: 'o', pairs: 'op-ap ot-at', rows: [
      'og | dog: log dig, log: dog leg | ix ip / en | hide | hog fog | 1-o 1-g',
      'op | hop: top hit, pop: hop pig, top: pop tap | og it / et | feed | mop cop | 2-13',
      'ot | dot: pot dog, hot: dot hat, pot: hot pet | op ix / ig | hide | not got | 2-3 2-14',
      'ox | ox: fox up, box: fox bug, fox: box fix | ot og / ip | feed | | 2-12'] },
    { v: 'u', pairs: 'ug-og up-op', rows: [
      'ub | cub: tub cup, rub: cub rug, tub: cub ten | ox op / it | hide | sub hub | 1-u 1-b',
      'ug | bug: hug bag, hug: rug hot, rug: bug rub | ub ot / ix | feed | tug dug | 2-17',
      'un | run: sun rug, sun: run six | ug ox / og | hide | bun fun | 2-4 2-17',
      'up | up: pup ox, cup: pup cap, pup: cup pop | un ub / op | feed | | 2-14 2-19'] }] },
  3: { train: ['two', 'two', 'two', 'two'], intro: true, teams: [
    { v: 'a', pairs: 'ape-ake', rows: [
      'ake | bake: lake bat, cake: lake cat, lake: bake lip | / | hide | make take | 3-0 R2-1',
      'ame | game: name ham, name: game nut, same: name sun | / | feed | came | 3-0 R2-1',
      'ape | ape: cape ant, cape: tape cap, tape: cape tap | / | hide | | 3-0 R2-1'] },
    { v: 'i', pairs: 'ike-ake', rows: [
      'ike | bike: hike bat, hike: bike hit, like: bike lip | / | hide | mike | 3-0 R2-3',
      'ine | line: nine lip, nine: pine nut, pine: line pin | / | feed | mine fine | 3-0 R2-3',
      'ive | dive: hive dig, five: dive fix, hive: five hit | / | hide | | 3-0 R2-3'] },
    { v: 'o', pairs: 'ole-ike ope-ape', rows: [
      'ole | hole: mole hot, mole: pole mix, pole: hole pot | / | hide | | 3-0 R2-4',
      'ope | hope: rope hop, nope: rope nut, rope: nope hop | / | feed | cope | 3-0 R2-4',
      'ose | hose: nose hot, nose: rose nut, rose: hose run | / | hide | pose | 3-0 R2-4'] },
    { v: 'u', pairs: 'use-ose ute-use', rows: [
      'use | use: muse up, muse: use mug | / | hide | fuse | 3-0 R2-5',
      'ute | cute: mute cut, mute: cute mix | / | feed | | 3-0 R2-5'] }] },
  4: { train: ['front', 'front', 'front'], teams: [
    { v: 'l', pairs: 'bl-pl cl-gl', rows: [
      'bl | black: block bag, block: black bus | / | hide | bled | 2-15 2-3',
      'cl | clam: clap ham, clap: clam cap, clock: clap cup | / | feed | clip club | 2-2 2-1',
      'gl | glad: glass bag, glass: globe grass, globe: glass rope | / | hide | glide | 2-4 3-8',
      'pl | plum: plane mug, plane: plum pan, plate: plane pet | / | feed | plan plug | 2-19 3-1'] },
    { v: 'r', pairs: 'gr-gl cr-cl', rows: [
      'cr | crab: crack cap, crack: crane cat, crane: crab can | / | hide | crib crop | 2-4 3-1',
      'dr | drum: dress plum, dress: drum dot | / | feed | drop drip | 2-5',
      'gr | grass: grill glass, grill: grapes game, grapes: grill ape | / | hide | grab grin | 2-3 3-3',
      'tr | trip: track lip, track: truck tap, truck: track tub | / | feed | trap trim | 2-10'] },
    { v: 's', pairs: 'sm-sn st-sw', rows: [
      'sm | smell: smile sun, smile: smoke six, smoke: smell rope | / | hide | smog smug | 2-7 3-8',
      'st | stop: stick top, stick: stone sit, stone: stick nose | / | feed | step stem | 2-14 3-8',
      'sw | swim: swing sit, swiss: swim sun | / | hide | swam swell | 2-11',
      'sn | snap: snack cap, snack: snake black, snake: snack lake | / | feed | snip snug | 2-2 3-1'] }] },
  5: { train: ['mid', 'mid', 'mid'], teams: [
    { v: 'ai', pairs: 'ai-ee ay-ea', rows: [
      'ai | rain: train run, snail: rain snake, train: rain truck | / | hide | mail rail | 3-1',
      'ay | clay: gray clap, gray: tray grass, tray: clay truck | / | feed | day may | 5-1',
      'ee | bee: tree bed, feet: bee fan, tree: feet truck | / | hide | seed keep | 2-5',
      'ea | eat: seal ant, sea: eat sun, seal: sea six | / | feed | tea meat | 5-3'] },
    { v: 'oa', pairs: 'oa-ue ow-ui', rows: [
      'oa | boat: coat bat, coat: boat cat, goat: coat gift | / | hide | soap road | 3-8',
      'ow | blow: snow black, crow: blow crab, snow: crow snake | / | feed | slow grow | 5-5',
      'ue | blue: glue black, glue: blue grass | / | hide | clue true | 3-11',
      'ui | suit: fruit sit, fruit: suit fox | / | feed | | 5-7'] },
    { v: 'ch', pairs: 'ch-sh -ch--sh', rows: [
      'ch | chat: chin cat, chin: chop pin, chop: chin top | / | hide | chip check | 1-c 1-h',
      '-ch | rich: beach rug, beach: peach bed, peach: beach pig | / | feed | much teach | 5-9',
      'sh | ship: shell lip, shape: ship cape, shell: shape sun | / | hide | shop shut | 1-s 1-h',
      '-sh | dish: fish dig, fish: dish fan, trash: fish truck | / | feed | wish cash | 5-11'] }] }
};
/* 그림 하나로 뜻이 안 전해지는 단어: 그림 고르기에 정답으로도 보기로도 내지 않고 듣고 찾기, 단어 만들기에만 쓴다 */
const NOPIC = 'hope use muse cute mute swiss chat rich like same glad trip snap'.split(' ');
/* 2권: 가운데 모음만 바꾸어 만들기 (하루 하나) */
const VSWAP = Object.fromEntries('rim>ram hum>ham cup>cap mop>map top>tap nip>nap lip>lap cut>cat but>bat met>mat sit>sat pen>pan men>man run>ran ten>tan bad>bed rid>red lid>led log>leg pig>peg big>beg pan>pen man>men tan>ten pat>pet vat>vet not>net got>get dog>dig peg>pig wag>wig bag>big lap>lip sap>sip zap>zip hat>hit set>sit pet>pit bat>bit fat>fit fox>fix dig>dog leg>log hug>hog fig>fog hip>hop tap>top map>mop cap>cop hat>hot pet>pot net>not get>got fix>fox cab>cub tab>tub bag>bug hog>hug rag>rug tag>tug dig>dug ran>run ban>bun fan>fun cap>cup pop>pup'.split(' ').map(s => s.split('>').reverse()));
const TEAM1 = ['abcdefg', 'hijklmn', 'opqrst', 'uvwxyz'];
/* 어느 단어? 새 단어: 끝소리가 같은 단어, 첫소리가 같은 단어 */
const NEU = Object.fromEntries(`fed bed fad|big pig bag|yam ham yak|sam jam sum|nap map nip|lap cap lip|mat cat met|sat rat sit|ran can run|tan pan ten|ted bed tad|led red lad|beg leg big|meg peg mug|men hen man|den ten din|net pet not|get wet got|wig pig wag|fig dig fog|zip lip zap|dip sip dig|fit sit fat|bit hit bat
hog dog hug|fog log fig|mop top map|cop pop cap|not hot net|got pot get|sub tub sob|hub cub hot|tug bug tag|dug rug dig|bun sun bin|fun run fan|make lake map|take bake tap|came game cap|tame same tap|mike bike make|mine nine mix|fine line fin|role pole rod|cope hope cop|mope rope mop|pose nose pole|fuse muse fun
blot hot block|bled red black|clip lip clap|club tub clock|glum gum glad|glide ride glass|plan pan plum|plug bug plane|crib rib crab|crop top crack|drop hop drum|drip lip dress|grab crab grass|grin pin grill|trap cap trip|trim him track|smog dog smile|smug hug smoke|step pep stick|stem hem stone|swam ham swim|swell smell swim|snip lip snap|snug bug snack
mail snail man|rail mail run|day tray dad|may clay map|seed feed sit|keep deep kit|tea sea ten|meat eat man|soap goat sun|road toad red|slow snow slip|grow crow grass|clue glue clock|true blue trip|chip lip chat|check neck chin|much such mud|teach beach ten|shop chop ship|shut cut shell|wish fish wig|cash trash cat`.split(/[|\n]/).map(s => { const [w, ...o] = s.split(' '); return [w, o]; }));
/* 가운데 모음 구별(2권): 단어: 모음만 다른 단어, 끝소리가 같은 단어 */
const VOWELS = Object.fromEntries(Object.entries({
  a: 'cat cut bat|cap cup map|hat hot rat|map mop tap|tap top nap|bat but hat|pan pen can|man men ran', e: 'bed bad red|ten tan hen|pet pat wet|leg log peg', i: 'pig peg dig|sit set hit|pit pet fit|lip lap zip|dig dog wig',
  o: 'hot hat pot|pot pet dot|top tap hop|dog dig log|fox fix box|pop pup mop', u: 'cup cap pup|bug bag rug|run ran sun|hug hog tug|cub cab sub|tub tab rub' }).map(([v, s]) => [v, s.split('|').map(x => x.split(' '))]));
const MAGIC = 'tap tape,cap cape,man mane,can cane,pin pine,kit kite,hop hope,cut cute,cub cube'.split(',').map(s => s.split(' '));
const BRIDGE = 'j-am m-ap b-ed h-o-t l-e-g s-u-n f-o-x r-u-g v-a-n'.split(' ');
const BRIDGE_PIC = { jam: 'ham jet', map: 'cap mug', bed: 'red bag', hot: 'pot hat', leg: 'peg lip', sun: 'run six', fox: 'box fan', rug: 'bug rat', van: 'pan vet' };
/* 만나기에서 한 번 덧붙이는 것: 같은 소리의 다른 옷, 두 글자가 한 소리 */
const TWIN = { '5:ay': '5:ai', '5:ea': '5:ee', '5:ow': '5:oa', '5:ui': '5:ue' }, DOUBLE = { '4:bl': ['ck', '1:k'], '4:gl': ['ss', '1:s'], '4:gr': ['ll', '1:l'] };
/* 첫날 확인 놀이 (모두 10문항 이하) */
const CHECK = { letters: ['b', 'd', 'e', 'i'], later: ['u', 'y', 'q', 'x'], words: [['a', 'ham'], ['a', 'cat'], ['a', 'map'], ['a', 'pan'], ['e', 'bed'], ['e', 'hen']], max: 10 };
/* 규칙의 숫자 */
const RULE = { lockWrong: 1200, lockHelp: 2000, limit: 30, warn: 120, grace: 60, videos: 3, pass: [1, 3], soft: [1, 3, 7], idle: 10000, rushPart: .6, rushMs: 1800 };

/* ===== 표를 차시 목록으로 ===== */
const UNITS = [], byId = {}, LESSONS = [], lesson = {}, READ = {}, UNIT_OF = {};
Object.entries(WORDS).forEach(([b, s]) => s.split('|').forEach(row => { const [key, ...ws] = row.split(' '), pat = key.replace('-', ''); const u = { id: b + ':' + key, b: +b, n: UNITS.length, key, pat, snd: SAME[key] || key, label: pat, words: ws }; UNITS.push(u); byId[u.id] = u; }));
const book = (b) => UNITS.filter(u => u.b === +b);
const byKey = (k) => (UNITS.find(u => u.key === k) || {}).id;
const addLesson = (o) => { o.i = LESSONS.length; LESSONS.push(o); lesson[o.id] = o; if (o.u) UNIT_OF[o.u] = o.id; };
TEAM1.forEach((t, i) => { const us = [...t].map(k => '1:' + k); us.forEach(u => addLesson({ id: '1-' + byId[u].key, b: 1, team: i, type: 'letter', u, find: byId[u].n % 2 ? 'feed' : 'hide', warm: [], neu: [], back: [] })); addLesson({ id: 'R1-' + (i + 1), b: 1, team: i, type: 'review', units: us, pairs: [], train: 'first' }); });
[2, 3, 4, 5].forEach(b => { const B = TABLE[b]; let n = 0;
  if (B.intro) addLesson({ id: '3-0', b: 3, team: 0, type: 'magic', units: ['3:ape'], warm: ['un', 'up'].map(byKey), prev: byKey('up'), back: ['R2-1'] });
  B.teams.forEach((t, ti) => { const us = t.rows.map(row => { const [key, rd, warm, find, neu, back] = row.split('|').map(s => s.trim()), sp = (s) => s.split(' ').filter(Boolean), [w0, p0] = warm.split('/').map(sp), u = byKey(key);
    const read = rd.split(',').map(s => { const [w, o] = s.split(':').map(x => x.trim()); READ[w] = sp(o); return w; });
    addLesson({ id: `${b}-${++n}`, b, team: ti, type: 'new', u, read, warm: w0.map(byKey), prev: byKey(p0[0]), find, train: B.train[ti], neu: sp(neu), back: sp(back) }); return u; });
    addLesson({ id: `R${b}-${ti + 1}`, b, team: ti, type: 'review', units: us, v: t.v, train: B.train[ti], pairs: sp2(t.pairs) }); }); });
function sp2(s) { return s.split(' ').map(p => p === '-ch--sh' ? ['5:-ch', '5:-sh'] : p.split('-').map(byKey)); }
const team = (l) => LESSONS.filter(o => o.b === l.b && o.team === l.team && o.type !== 'magic');
