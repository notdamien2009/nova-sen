/* Spelling Centre word lists.
 *
 * SOURCE: "English Appendix 1: Spelling", National curriculum in England: English programmes of study
 * (Department for Education, 2013), published under the Open Government Licence v3.0
 * https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/
 *   - Year 1 common exception words
 *   - Year 2 common exception words
 *   - Years 3 and 4 statutory word list
 *   - Years 5 and 6 statutory word list
 * Words are the statutory list words only (list entries written with brackets, such as "accident(ally)",
 * are given as the base word and, where the list names it, the extended form).
 * Not copied: Mr / Mrs (abbreviations), and the days / numbers / colours that Year 1 and 2 list as "other examples".
 *
 * The "Starter" lists are NOT from the statutory lists. They are short, simple three-letter sound-it-out (CVC)
 * words for early learners, chosen by Golden Steps.
 *
 * Example sentences are written by Golden Steps (not from the DfE). Years 3-6 words are heard on their own.
 */

/** "word|sentence" pairs are split on "|"; a bare word has no sentence. */
const parse = text => text.trim().split(/\s*\n\s*/).filter(Boolean).map(line => {
  const [w, s] = line.split('|');
  return s ? {w: w.trim(), s: s.trim()} : {w: w.trim()};
});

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

const CVC_A = `
cat|The cat sat on the mat.
hat|I put on my hat.
map|Look at the map.
bag|My bag is red.
dad|My dad is tall.
sat|I sat on the chair.
pan|The pan is hot.
jam|I like jam on toast.
`;
const CVC_EI = `
pen|I write with a pen.
bed|Time for bed.
red|The ball is red.
net|The fish is in the net.
pin|Be careful with the pin.
sit|Please sit down.
pig|The pig is pink.
big|It is a big dog.
`;
const CVC_OU = `
dog|The dog can run.
top|Spin the top.
hop|The frog can hop.
log|Sit on the log.
sun|The sun is hot.
cup|Fill the cup.
bus|We go on the bus.
mud|The pig is in the mud.
`;

/** Cut an ordered word array into sets of at most `size` words, spread evenly so no set is tiny or oversized. */
export function chunk(words, size) {
  const n = Math.max(1, Math.ceil(words.length / size));
  const base = Math.floor(words.length / n), extra = words.length % n;
  const sets = [];
  let at = 0;
  for (let i = 0; i < n; i++) { const len = base + (i < extra ? 1 : 0); sets.push(words.slice(at, at + len)); at += len; }
  return sets;
}
function build(id, name, short, kind, size, words, blurb) {
  const parsed = parse(words);
  const sets = chunk(parsed, size).map((ws, i) => ({id: `${id}-${i + 1}`, name: `Set ${i + 1}`, listId: id, words: ws}));
  return {id, name, short, kind, blurb, sets};
}

export const SOURCE_NOTE = 'Word lists: National curriculum in England, English Appendix 1: Spelling (DfE, 2013), Open Government Licence v3.0. Starter lists are simple sound-it-out words chosen by Golden Steps.';

const starterWords = [CVC_A, CVC_EI, CVC_OU];
const starterSets = starterWords.map((txt, i) => ({
  id: `starter-${i + 1}`, name: `Set ${i + 1}`, listId: 'starter', words: parse(txt),
}));

export const LISTS = [
  {id: 'starter', name: 'Starter: sound-it-out words', short: 'Starter', kind: 'starter', blurb: 'Short three-letter words to sound out. A gentle place to begin.', sets: starterSets},
  build('y1', 'Year 1 common exception words', 'Year 1', 'nc', 5, Y1, 'Tricky words from Year 1 that do not follow the usual sound rules.'),
  build('y2', 'Year 2 common exception words', 'Year 2', 'nc', 7, Y2, 'Tricky words from Year 2 that do not follow the usual sound rules.'),
  build('y34', 'Years 3 and 4 spelling list', 'Years 3-4', 'nc', 10, Y34, 'The Years 3 and 4 statutory spelling list.'),
  build('y56', 'Years 5 and 6 spelling list', 'Years 5-6', 'nc', 10, Y56, 'The Years 5 and 6 statutory spelling list.'),
];

export const listById = id => LISTS.find(l => l.id === id) || null;
export const setById = id => { for (const l of LISTS) { const s = l.sets.find(x => x.id === id); if (s) return s; } return null; };

/** Every distinct word with its example sentence (used for "needs practice" sets). */
export function wordIndex() {
  const m = new Map();
  for (const l of LISTS) for (const s of l.sets) for (const w of s.words) if (!m.has(w.w.toLowerCase())) m.set(w.w.toLowerCase(), w);
  return m;
}

/** Sensible default list for a learner: their English level (a school year 1-6), else Year 1. */
export function defaultListFor(profile) {
  const y = Number(profile?.levels?.English);
  if (y === 1) return 'y1';
  if (y === 2) return 'y2';
  if (y === 3 || y === 4) return 'y34';
  if (y === 5 || y === 6) return 'y56';
  return 'y1';
}