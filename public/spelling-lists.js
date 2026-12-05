/* Spelling Centre word lists.

 * PRIMARY STRUCTURE: "Letters and Sounds: Principles and Practice of High Quality Phonics"
 * (Department for Education and Skills, 2007), published under the Open Government Licence v3.0
 * https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/
 *   - Phase 2: VC and CVC words, letters in the published order (s a t p, i n m d, g o c k, e u r, h b f l …)
 *   - Phase 3: consonant digraphs (ff ll ss ck, sh ch th ng) and vowel digraphs / trigraphs
 *     (ai ee igh oa oo ar or ur ow oi er)
 *   - Phase 4: CVCC and CCVC words (adjacent consonants)
 *   - Tricky words in the published Letters and Sounds order
 *
 * LATER LEVELS: "English Appendix 1: Spelling", National curriculum in England: English programmes of study
 * (Department for Education, 2013), also Open Government Licence v3.0
 *   - Year 1 common exception words
 *   - Year 2 common exception words
 *   - Years 3 and 4 statutory word list
 *   - Years 5 and 6 statutory word list
 * Words are the statutory list words only (list entries written with brackets, such as "accident(ally)",
 * are given as the base word and, where the list names it, the extended form).
 * Not copied: Mr / Mrs (abbreviations).
 *
 * Everyday words are functional / life-skills spellings chosen by Golden Steps (not a statutory list).
 * Example sentences are written by Golden Steps (not from the DfE).
 *
 * Format of each line: word|sentence|sound,sound,sound
 * Sounds are the graphemes a child can sound out (e.g. sh-i-p).
 */

/** "word|sentence|sounds" lines. Sounds are optional; they are filled in from common graphemes if omitted. */
const parse = text => text.trim().split(/\s*\n\s*/).filter(Boolean).map(line => {
  const [w, s, p] = line.split('|');
  const word = {w: String(w || '').trim()};
  if (s && s.trim()) word.s = s.trim();
  const sounds = (p || '').split(',').map(x => x.trim()).filter(Boolean);
  word.p = sounds.length ? sounds : autoSplit(word.w);
  return word;
});

/** Common graphemes, longest first, used when a word has no hand-written split. */
const GRAPHEMES = ['igh', 'air', 'ure', 'ear', 'dge', 'tch', 'qu', 'ch', 'sh', 'th', 'ng', 'ck', 'ff', 'll', 'ss', 'zz', 'wh', 'ph', 'ai', 'ay', 'ee', 'ea', 'oa', 'ow', 'oe', 'oo', 'ar', 'or', 'ur', 'er', 'ir', 'oi', 'oy', 'aw', 'au', 'ew', 'ue', 'ie', 'ou'];

export function autoSplit(word) {
  const raw = String(word || '');
  const s = raw.toLowerCase();
  const out = [];
  let i = 0;
  while (i < s.length) {
    const g = GRAPHEMES.find(g => s.startsWith(g, i));
    if (g) { out.push(raw[i] === raw[i].toUpperCase() && g.length === 1 ? raw[i] : g); i += g.length; }
    else { out.push(raw[i]); i += 1; }
  }
  return out;
}

export function soundsOf(word) {
  if (Array.isArray(word?.p) && word.p.length) return word.p;
  const w = typeof word === 'string' ? word : word?.w;
  return autoSplit(w || '');
}
export const soundsLabel = word => soundsOf(word).join('-');

/** Cut an ordered word array into even sets of at most `size` words. */
export function chunk(words, size) {
  const n = Math.max(1, Math.ceil(words.length / size));
  const base = Math.floor(words.length / n), extra = words.length % n;
  const sets = [];
  let at = 0;
  for (let i = 0; i < n; i++) { const len = base + (i < extra ? 1 : 0); sets.push(words.slice(at, at + len)); at += len; }
  return sets;
}

function setsOf(id, size, text) {
  return chunk(parse(text), size).map((ws, i) => ({id: `${id}-${i + 1}`, name: `Set ${i + 1}`, listId: id, words: ws}));
}
function manual(id, groups) {
  return groups.map((text, i) => ({id: `${id}-${i + 1}`, name: `Set ${i + 1}`, listId: id, words: parse(text)}));
}
function list(id, name, short, group, blurb, sets) {
  return {id, name, short, group, kind: group, blurb, sets};
}

/* ===== Phonics steps (Letters and Sounds) ===== */

const P1 = [
  `at|I am at home.|a,t
sat|I sat on the mat.|s,a,t
pat|I pat the cat.|p,a,t
tap|I can tap.|t,a,p`,
  `in|The cat is in the bag.|i,n
pin|The pin is in the tin.|p,i,n
sit|Please sit down.|s,i,t
tin|The tin is on the mat.|t,i,n
pan|The pan is hot.|p,a,n`,
  `mat|The cat sat on the mat.|m,a,t
man|The man has a hat.|m,a,n
map|Look at the map.|m,a,p
dad|My dad is tall.|d,a,d
sad|The puppy looks sad.|s,a,d`,
  `dog|The dog can run.|d,o,g
cat|The cat is on the mat.|c,a,t
pot|The pot is hot.|p,o,t
top|The top can spin.|t,o,p
cap|I have a red cap.|c,a,p
dig|I can dig in the sand.|d,i,g`,
  `bed|It is time for bed.|b,e,d
red|The ball is red.|r,e,d
sun|The sun is out.|s,u,n
run|I can run.|r,u,n
mum|My mum is kind.|m,u,m
cup|The cup is full.|c,u,p`,
  `hat|I put on my hat.|h,a,t
hen|The hen is in the pen.|h,e,n
bus|We go on the bus.|b,u,s
big|It is a big dog.|b,i,g
fun|This is fun.|f,u,n
leg|I hop on one leg.|l,e,g`,
];

const P2 = [
  `bag|My bag is red.|b,a,g
bat|The bat is in the bag.|b,a,t
jam|I like jam on toast.|j,a,m
van|The van is red.|v,a,n
rag|The rag is in the bag.|r,a,g`,
  `net|The fish is in the net.|n,e,t
pen|I write with a pen.|p,e,n
wet|The dog is wet.|w,e,t
ten|I can count to ten.|t,e,n
web|Look at the web.|w,e,b
jet|The jet is in the sky.|j,e,t`,
  `lid|Put the lid on.|l,i,d
pig|The pig is pink.|p,i,g
win|I can win the game.|w,i,n
six|I am six.|s,i,x
zip|Zip up your coat.|z,i,p
wig|The clown has a wig.|w,i,g`,
  `box|The toys are in the box.|b,o,x
fox|The fox is in the den.|f,o,x
mop|I can mop the floor.|m,o,p
hop|The frog can hop.|h,o,p
log|Sit on the log.|l,o,g
cot|The baby is in the cot.|c,o,t`,
  `bug|A little bug is on the leaf.|b,u,g
bun|I have a bun.|b,u,n
mud|The pig is in the mud.|m,u,d
jug|The jug is full.|j,u,g
pup|The pup can run.|p,u,p
nut|A nut fell from the tree.|n,u,t`,
  `yes|Yes, I can help.|y,e,s
vet|We take the cat to the vet.|v,e,t
wax|The wax is soft.|w,a,x
mix|Mix the cake.|m,i,x
jog|I go for a jog.|j,o,g
yam|I eat a yam.|y,a,m`,
];

const P3 = [
  `duck|The duck is in the pond.|d,u,ck
sock|I have a red sock.|s,o,ck
kick|Kick the ball.|k,i,ck
back|I am back home.|b,a,ck
neck|A scarf is on my neck.|n,e,ck
pick|Pick a flower.|p,i,ck`,
  `puff|Puff out the candles.|p,u,ff
off|The light is off.|o,ff
bell|The bell can ring.|b,e,ll
hill|We walk up the hill.|h,i,ll
doll|The doll is on the bed.|d,o,ll
miss|I will not miss the bus.|m,i,ss`,
  `ship|The ship is in the sea.|sh,i,p
shop|We go to the shop.|sh,o,p
fish|The fish can swim.|f,i,sh
shed|The tools are in the shed.|sh,e,d
dish|The dish is on the table.|d,i,sh
rush|We must not rush.|r,u,sh`,
  `chip|I have a chip.|ch,i,p
chop|Chop the apple.|ch,o,p
chin|A drop is on my chin.|ch,i,n
rich|The cake is rich.|r,i,ch
chick|The chick is yellow.|ch,i,ck
such|It is such a nice day.|s,u,ch`,
  `thin|The book is thin.|th,i,n
moth|The moth is on the wall.|m,o,th
bath|I have a bath at night.|b,a,th
path|Follow the path home.|p,a,th
with|Come with me.|w,i,th`,
  `ring|The bell can ring.|r,i,ng
sing|I can sing a song.|s,i,ng
long|The rope is long.|l,o,ng
song|We sing a song.|s,o,ng
king|The king has a crown.|k,i,ng
hang|Hang up your coat.|h,a,ng`,
];

const P4 = [
  `rain|The rain is soft.|r,ai,n
tail|The cat has a long tail.|t,ai,l
sail|The boat can sail.|s,ai,l
wait|I can wait.|w,ai,t
train|The train is on the track.|t,r,ai,n
aim|Aim at the target.|ai,m`,
  `feet|I have two feet.|f,ee,t
tree|The tree is tall.|t,r,ee
bee|The bee is on the flower.|b,ee
sheep|The sheep is in the field.|sh,ee,p
sleep|It is time to sleep.|s,l,ee,p
see|I can see the moon.|s,ee`,
  `night|It is night time.|n,igh,t
light|Turn on the light.|l,igh,t
high|The bird flies high.|h,igh
right|This is the right way.|r,igh,t
bright|The sun is bright.|b,r,igh,t`,
  `boat|The boat is on the lake.|b,oa,t
coat|Put on your coat.|c,oa,t
road|We walk on the road.|r,oa,d
soap|Wash with soap.|s,oa,p
toad|The toad is on the log.|t,oa,d
loaf|We have a loaf of bread.|l,oa,f`,
  `moon|The moon is in the sky.|m,oo,n
boot|I put on my boot.|b,oo,t
food|The food is good.|f,oo,d
spoon|I eat with a spoon.|s,p,oo,n
room|This is my room.|r,oo,m
zoo|We go to the zoo.|z,oo`,
  `book|I read a book.|b,oo,k
look|Look at the bird.|l,oo,k
good|This is a good book.|g,oo,d
wood|The table is made of wood.|w,oo,d
hook|Hang it on the hook.|h,oo,k
cook|We cook tea.|c,oo,k`,
  `car|The car is red.|c,ar
park|We play in the park.|p,ar,k
farm|The cow is on the farm.|f,ar,m
star|I can see a star.|s,t,ar
jar|The jam is in the jar.|j,ar
barn|The hay is in the barn.|b,ar,n`,
  `fork|I eat with a fork.|f,or,k
corn|The corn is yellow.|c,or,n
short|The rope is short.|sh,or,t
horse|The horse can trot.|h,or,se
cork|The cork is in the bottle.|c,or,k`,
  `turn|Turn the page.|t,ur,n
curl|The ribbon has a curl.|c,ur,l
fur|The cat has soft fur.|f,ur
church|The church has a bell.|ch,ur,ch
nurse|The nurse is kind.|n,ur,se`,
  `cow|The cow is in the field.|c,ow
owl|The owl is in the tree.|ow,l
down|I sit down.|d,ow,n
town|We go into town.|t,ow,n
brown|The dog is brown.|b,r,ow,n`,
  `coin|I have a coin.|c,oi,n
boil|The water can boil.|b,oi,l
soil|The plant is in the soil.|s,oi,l
join|Come and join in.|j,oi,n
oil|The oil is in the pan.|oi,l
point|Point to the door.|p,oi,n,t`,
  `hammer|I have a hammer.|h,a,mm,er
letter|I wrote a letter.|l,e,tt,er
sister|My sister is kind.|s,i,s,t,er
under|The cat is under the table.|u,n,d,er
river|We walk by the river.|r,i,v,er
summer|Summer is sunny.|s,u,mm,er`,
];

const P5 = [
  `hand|Hold my hand.|h,a,n,d
sand|The sand is soft.|s,a,n,d
land|The boat is on the land.|l,a,n,d
pond|The duck is in the pond.|p,o,n,d
wind|The wind is soft.|w,i,n,d`,
  `jump|I can jump.|j,u,m,p
lamp|Turn on the lamp.|l,a,m,p
milk|I drink my milk.|m,i,l,k
nest|The bird is in the nest.|n,e,s,t
tent|We sleep in a tent.|t,e,n,t`,
  `help|I can help.|h,e,l,p
belt|I have a belt.|b,e,l,t
gift|This is a gift.|g,i,f,t
desk|The book is on the desk.|d,e,s,k
lift|I can lift the bag.|l,i,f,t`,
  `stop|Stop at the line.|s,t,o,p
frog|The frog can hop.|f,r,o,g
flag|The flag is red.|f,l,a,g
crab|The crab is on the sand.|c,r,a,b
clap|Clap your hands.|c,l,a,p`,
  `swim|I can swim.|s,w,i,m
drop|Do not drop the cup.|d,r,o,p
slip|Do not slip on the wet floor.|s,l,i,p
spot|A spot is on the page.|s,p,o,t
plum|The plum is sweet.|p,l,u,m`,
  `drum|I bang the drum.|d,r,u,m
pram|The baby is in the pram.|p,r,a,m
snap|Snap the lid on.|s,n,a,p
twin|I have a twin.|t,w,i,n
skip|I can skip.|s,k,i,p`,
];

const TRICKY = [
  `the|The cat is on the mat.|th,e
to|We go to the park.|t,o
I|I can hop.|I
no|No, thank you.|n,o
go|Let's go out.|g,o
into|We go into the shop.|i,n,t,o`,
  `he|He is my friend.|h,e
she|She has a red hat.|sh,e
we|We can play.|w,e
me|Come and play with me.|m,e
be|I will be there soon.|b,e`,
  `was|It was a sunny day.|w,a,s
my|This is my bag.|m,y
you|You are kind.|y,ou
they|They like to play.|th,ey
her|This is her book.|h,er`,
  `all|We all have a turn.|a,ll
are|You are very kind.|are
said|Mum said it was time for tea.|s,ai,d
have|I have a red ball.|h,a,ve
like|I like toast.|l,i,ke
so|I was so happy.|s,o`,
  `do|What do you like to do?|d,o
some|Can I have some water?|s,o,me
come|Please come in.|c,o,me
were|We were at the park.|w,ere
there|The bag is over there.|th,ere
little|The little dog can run.|l,i,tt,le`,
  `one|I have one sister.|o,ne
when|When can we play?|wh,e,n
out|We go out to play.|ou,t
what|What is in the box?|wh,a,t`,
];

const EVERYDAY = [
  `mum|My mum is kind.|m,u,m
dad|My dad is tall.|d,a,d
home|We go home.|h,o,me
school|We walk to school.|s,ch,oo,l`,
  `stop|Stop at the line.|s,t,o,p
go|We can go now.|g,o
yes|Yes, I can help.|y,e,s
no|No, thank you.|n,o
help|I can help.|h,e,l,p`,
  `toilet|The toilet is this way.|t,oi,l,e,t
exit|The exit is this way.|e,x,i,t
open|Open the door.|o,p,e,n
push|Push the door.|p,u,sh
pull|Pull the door.|p,u,ll`,
  `hot|The cup is hot.|h,o,t
cold|The water is cold.|c,o,l,d
in|The cat is in the bag.|i,n
out|The cat is out.|ou,t
up|I stand up.|u,p
down|I sit down.|d,ow,n`,
  `Monday|Monday is a school day.|Mon,day
Tuesday|Tuesday is a school day.|Tues,day
Wednesday|Wednesday is a school day.|Wednes,day
Thursday|Thursday is a school day.|Thurs,day`,
  `Friday|Friday is the last school day.|Fri,day
Saturday|We play on Saturday.|Satur,day
Sunday|Sunday is a day at home.|Sun,day
today|Today is a sunny day.|to,day`,
  `red|The ball is red.|r,e,d
blue|The sky is blue.|b,l,ue
green|The grass is green.|g,r,ee,n
yellow|The sun is yellow.|y,e,ll,ow`,
  `black|The cat is black.|b,l,a,ck
white|The milk is white.|wh,i,te
pink|The flower is pink.|p,i,nk
brown|The dog is brown.|b,r,ow,n`,
];

/* ===== School year lists (Appendix 1) — later levels ===== */

const Y1 = `
the|The cat sat on the mat.
a|I have a red ball.
do|What do you like to do?
to|We go to the park.
today|Today is a sunny day.
of|I have a cup of milk.
said|Mum said it was time for tea.
says|The teacher says hello.
are|You are very kind.
were|We were at the beach.
was|It was a lovely day.
is|The dog is asleep.
his|He found his coat.
has|She has a new book.
I|I can ride my bike.
you|Can you see the moon?
your|Is this your hat?
they|They like to play.
be|I will be there soon.
he|He is my friend.
me|Come and play with me.
she|She sang a song.
we|We went for a walk.
no|No, thank you.
go|Let's go outside.
so|I was so happy.
by|We sat by the river.
my|This is my room.
here|Put it down here.
there|The bag is over there.
where|Where is the cat?
love|I love my family.
come|Please come in.
some|Can I have some water?
one|I have one sister.
once|Once there was a little bear.
ask|You can ask for help.
friend|My friend lives next door.
school|We walk to school.
put|Put your coat on the peg.
push|Push the door to open it.
pull|Pull the rope gently.
full|The bucket is full.
house|We live in a small house.
our|This is our garden.
`;

const Y2 = `
door|Please shut the door.
floor|The toy fell on the floor.
poor|The poor kitten was cold.
because|I smiled because I was happy.
find|Can you find my shoe?
kind|It was kind of you to help.
mind|I don't mind waiting.
behind|The cat hid behind the sofa.
child|Each child had a turn.
children|The children played outside.
wild|A wild fox ran past.
climb|I like to climb the tree.
most|Most of the cake is gone.
only|I have only one pencil.
both|We both like painting.
old|My teddy is very old.
cold|The water is cold.
gold|She found a gold coin.
hold|Hold my hand.
told|Dad told us a story.
every|Every day I read a book.
everybody|Everybody clapped.
even|Even a small step counts.
great|You did a great job.
break|Let's take a break.
steak|He ate steak for dinner.
pretty|What a pretty flower.
beautiful|The sunset was beautiful.
after|We play after lunch.
fast|The car went fast.
last|I was last in line.
past|We walked past the shop.
father|My father makes tea.
class|Our class went on a trip.
grass|The grass is wet.
pass|Pass me the ball.
plant|Water the plant.
path|Follow the path home.
bath|I have a bath at night.
hour|It takes an hour.
move|Please move your chair.
prove|Can you prove it?
improve|I want to improve my writing.
sure|I am sure it is here.
sugar|There is sugar in the tea.
eye|She closed one eye.
could|I could see the stars.
should|You should wash your hands.
would|I would like some toast.
who|Who is at the door?
whole|I ate the whole apple.
any|Do you have any pets?
many|There are many birds.
clothes|Put on your clothes.
busy|The shop is busy.
people|Lots of people came.
water|Drink some water.
again|Let's try again.
half|I ate half of the pizza.
money|I saved my money.
parents|My parents came to school.
Christmas|We decorate a tree at Christmas.
`;

const Y34 = `
accident
accidentally
actual
actually
address
answer
appear
arrive
believe
bicycle
breath
breathe
build
busy
business
calendar
caught
centre
century
certain
circle
complete
consider
continue
decide
describe
different
difficult
disappear
early
earth
eight
eighth
enough
exercise
experience
experiment
extreme
famous
favourite
February
forward
fruit
grammar
group
guard
guide
heard
heart
height
history
imagine
increase
important
interest
island
knowledge
learn
length
library
material
medicine
mention
minute
natural
naughty
notice
occasion
occasionally
often
opposite
ordinary
particular
peculiar
perhaps
popular
position
possess
possession
possible
potatoes
pressure
probably
promise
purpose
quarter
question
recent
regular
reign
remember
sentence
separate
special
straight
strange
strength
suppose
surprise
therefore
though
although
thought
through
various
weight
woman
women
`;

const Y56 = `
accommodate
accompany
according
achieve
aggressive
amateur
ancient
apparent
appreciate
attached
available
average
awkward
bargain
bruise
category
cemetery
committee
communicate
community
competition
conscience
conscious
controversy
convenience
correspond
criticise
curiosity
definite
desperate
determined
develop
dictionary
disastrous
embarrass
environment
equip
equipment
equipped
especially
exaggerate
excellent
existence
explanation
familiar
foreign
forty
frequently
government
guarantee
harass
hindrance
identity
immediate
immediately
individual
interfere
interrupt
language
leisure
lightning
marvellous
mischievous
muscle
necessary
neighbour
nuisance
occupy
occur
opportunity
parliament
persuade
physical
prejudice
privilege
profession
programme
pronunciation
queue
recognise
recommend
relevant
restaurant
rhyme
rhythm
sacrifice
secretary
shoulder
signature
sincere
sincerely
soldier
stomach
sufficient
suggest
symbol
system
temperature
thorough
twelfth
variety
vegetable
vehicle
yacht
`;

export const DEFAULT_LIST = 'p1';

export const GROUPS = [
  {id: 'phonics', name: 'Phonics steps'},
  {id: 'tricky', name: 'Tricky words'},
  {id: 'everyday', name: 'Everyday words'},
  {id: 'school', name: 'School year lists'},
];

export const LISTS = [
  list('p1', 'Level 1: First sounds', 'Level 1', 'phonics', 'Short words with one letter for each sound, in a gentle order. A good place to begin.', manual('p1', P1)),
  list('p2', 'Level 2: More short words', 'Level 2', 'phonics', 'More three-letter words using all the short vowel sounds.', manual('p2', P2)),
  list('p3', 'Level 3: Two letters, one sound', 'Level 3', 'phonics', 'Words with two letters that make one sound, such as sh, ch, th, ng, ck, ff, ll and ss.', manual('p3', P3)),
  list('p4', 'Level 4: Long vowel sounds', 'Level 4', 'phonics', 'Words with long vowel sounds, such as ai, ee, igh, oa, oo, ar, or, ur, ow, oi and er.', manual('p4', P4)),
  list('p5', 'Level 5: Longer short-vowel words', 'Level 5', 'phonics', 'Words that start or end with two consonants, such as stop, frog, jump and milk.', manual('p5', P5)),
  list('tricky', 'Tricky words', 'Tricky words', 'tricky', 'Useful words that are not easy to sound out. Taught in small sets, in the Letters and Sounds order.', manual('tricky', TRICKY)),
  list('everyday', 'Everyday words', 'Everyday words', 'everyday', 'Useful words for home and school: family, signs, days and colours.', manual('everyday', EVERYDAY)),
  list('y1', 'Year 1 common exception words', 'Year 1', 'school', 'The Year 1 common exception words from the national curriculum. A later step, for when a child is ready.', setsOf('y1', 6, Y1)),
  list('y2', 'Year 2 common exception words', 'Year 2', 'school', 'The Year 2 common exception words from the national curriculum. A later step, for when a child is ready.', setsOf('y2', 6, Y2)),
  list('y34', 'Years 3 and 4 spelling list', 'Years 3-4', 'school', 'The Years 3 and 4 statutory spelling list. A later step, for when a child is ready.', setsOf('y34', 6, Y34)),
  list('y56', 'Years 5 and 6 spelling list', 'Years 5-6', 'school', 'The Years 5 and 6 statutory spelling list. A later step, for when a child is ready.', setsOf('y56', 6, Y56)),
];

export const listById = id => LISTS.find(l => l.id === id) || null;
export const setById = id => { for (const l of LISTS) { const s = l.sets.find(x => x.id === id); if (s) return s; } return null; };
export const listsInGroup = groupId => LISTS.filter(l => l.group === groupId);

/** Every distinct word with its example sentence and sounds (used for "needs practice" sets). */
export function wordIndex() {
  const m = new Map();
  for (const l of LISTS) for (const s of l.sets) for (const w of s.words) if (!m.has(w.w.toLowerCase())) m.set(w.w.toLowerCase(), w);
  return m;
}

/**
 * Default starting list. Always Level 1 (First sounds).
 * Not taken from the learner's school year, because many SEN learners work below their age.
 * A grown-up can pick a different list in the Spelling Centre.
 */
export function defaultListFor(_profile) { return DEFAULT_LIST; }

export const SOURCE_NOTE = 'Word lists: Letters and Sounds (DfES, 2007) and National curriculum English Appendix 1: Spelling (DfE, 2013), both Open Government Licence v3.0. Everyday words are useful life-skills spellings chosen by Golden Steps.';

/** Five words spread across a list, used by "Find my level". */
export function placementWords(listId, count = 5) {
  const list = listById(listId);
  if (!list) return [];
  const all = list.sets.flatMap(s => s.words);
  if (all.length <= count) return all.slice();
  const out = [], seen = new Set();
  for (let i = 0; i < count; i++) {
    let idx = Math.round(i * (all.length - 1) / (count - 1));
    while (seen.has(idx) && seen.size < all.length) idx = (idx + 1) % all.length;
    seen.add(idx);
    out.push(all[idx]);
  }
  return out;
}

/** The phonics / early lists a "Find my level" check can step through (not the school year lists). */
export const PLACEMENT_ORDER = ['p1', 'p2', 'p3', 'p4', 'p5', 'tricky'];
export const PLACEMENT_PASS = 4;
export function nextPlacementList(listId) {
  const i = PLACEMENT_ORDER.indexOf(listId);
  return i >= 0 && i < PLACEMENT_ORDER.length - 1 ? PLACEMENT_ORDER[i + 1] : null;
}
