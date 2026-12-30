// Data for the British (RP / SSBE) pronunciation of CMUdict words (see uk.ts). Small on purpose; the rules are in uk.ts.
//
// BATH: words whose CMUdict AE1 / AE2 is the long ɑː in British English (ask, dance, bath, chance ...), and their inflections.
//   Built from the words British dictionaries give with ɑː where General American has æ:
//     - Britfone (https://github.com/JoseLlarena/Britfone), MIT licence
//     - WikiPron, British English (https://github.com/CUNY-CL/wikipron), data under CC BY-SA 4.0 (words come from Wiktionary)
//   plus suffixes and prefixes added by a rule. Only the list of words is kept, not any pronunciation text.
//   Because part of the list derives from WikiPron, the list is offered under CC BY-SA 4.0 (see data/uk.LICENSE).
// WORDS: per-word British readings (IPA phones) that the rules cannot produce; written by hand (no third-party data).
export const BATH = new Set(
  `adaptor adaptors advance advanced advancement advancements advancer advancers advances advancing advantage aft after aftereffect
  aftereffects afterlife afterward afterwards agasp aghast answer answerable answered answering answers ask asked asker
  askers asking asks aspartame ass assed asses asshole assholes aunt auntie aunts banana bananas
  bask basked basket basketball basketballs baskets basking basks bast bastard bastards bath bathrobe bathrobes
  bathroom bathrooms baths behalf bhutan blanchard blanchards blast blasted blaster blasting blasts branch branched
  branches branching bras brass brasses brassy cabana cabanas cadre cadres calf calfed calves calving
  can't cask casks cast castaway castaways caste caster casters castes casting castings castle castles
  castor casts chaff chaffy chance chanced chancellor chancellors chances chancey chancy chant chanted chanting
  chants chorale clara clasp clasped class classed classes classier classing classless classmate classmates classroom
  classrooms classy command commanded commander commanders commanding commandment commandments commando commandos commands corath craft
  craft's crafted crafting crafts craftsman crafty daft dance danced dancer dancers dances dancey dancing
  dancy demand demanded demanding demandingly demands depass digitalis disadvantage disadvantaged disadvantages disaster disasters disastrous
  disastrously disenchanted disenchantment draft draft's drafted draftees drafter drafters drafting drafts drafty draught draughts
  elastic enchant enchanted enchanter enchanters enchanting enchantment enhance enhanced enhancement enhancements enhancer enhances enhancing
  entranced everlasting everlastings example examples fast fasted fasten fastened fastener fasteners fastening faster fastest
  fasting fastness fasts flanders flask flasks forecast forecasting forecasts france frances francie francis francs
  francy gala gasp gasped gasper gasping gasps gast gaster ghana ghastliness ghastly giraffe giraffes
  glance glanced glances glancing glancy glasgow glass glass's glassed glasser glasses glassey glassner glassy
  graft grafted grafting grafts grant granted granting grants graph graphs gras grasp grasped grasping
  grasps grass grassed grasser grassers grasses grassroots grassy gratis haft hafts half halfway halve
  halved halves halving headmaster headmasters hereafter impasse implant implanted implanting implants inelastic intergraph iraqi
  iraqis lance lancer lancers lancet lancets lancing lask lasker lasky last lasted laster lastest
  lasting lastinger lastingly lastly lasts laugh laughed laughing laughingly laughs laughter locale locales macchia
  mallard mallards mask masked masker masking masks mast masted master master's mastercard mastercards mastered
  masterful masterfully mastering masterly masterman mastermind masterminded masterminding masterminds masterpiece masterpieces masters mastery masts
  miscast morale morales nast's nastier nastiest nastiness nasty oceania outcast outclass outclasses outlast outlasted
  outlasting outlasts overcast overdraft overpass overpasses overstaff pass passed passer passers passes passing passover
  passport passports password passwords past paster pasteurize pasteurized pasteurizes pasteurizing pastor pastors pasts pasture
  pastures path pathfinder paths pathway pathways perchance piranha plant planted planter planters planting plantings
  plants plaster plastered plasterer plastering plasters postmaster postmasters precast raft rafted rafter rafters raftery
  rafting rafts ranch rancher ranchers ranches ranching rascal rascals raspberries raspberry rasped raspy rath
  rather recast recasting redraft remand remanded repass replant replanted replanting sample sampled sampler samplers
  samples sampley sampling samplings sander sanders sanderson sandra shaft shafted shafting shafts slant slanted
  slanting staff staffed staffer staffers staffing staffs stance stances subcommander subcommanders sudan superfast supplant
  supplanted supplanting supplants surpass surpassed surpasses surpassing task tasked tasker tasking tasks thereafter trance
  unanswerable unanswered underclass underpass understaff unmask unmasked vantage vantages vast vastly vastness`.trim().split(/\s+/),
);
export const WORDS: Record<string, string> = {
  schedule: "ʃ ɛ dʒ uː l",
  tomato: "t ə m ɑː t əʊ",
  vitamin: "v ɪ t ə m ɪ n",
  either: "aɪ ð ə",
  neither: "n aɪ ð ə",
  leisure: "l ɛ ʒ ə",
  lieutenant: "l ɛ f t ɛ n ə n t",
  privacy: "p ɹ ɪ v ə s i",
  missile: "m ɪ s aɪ l",
  hostile: "h ɒ s t aɪ l",
  fertile: "f ɜː t aɪ l",
  mobile: "m əʊ b aɪ l",
  agile: "æ dʒ aɪ l",
  fragile: "f ɹ æ dʒ aɪ l",
  futile: "f juː t aɪ l",
  sterile: "s t ɛ ɹ aɪ l",
  tactile: "t æ k t aɪ l",
  textile: "t ɛ k s t aɪ l",
  docile: "d əʊ s aɪ l",
  juvenile: "dʒ uː v ə n aɪ l",
  reptile: "ɹ ɛ p t aɪ l",
  projectile: "p ɹ ə dʒ ɛ k t aɪ l",
  volatile: "v ɒ l ə t aɪ l",
  herb: "h ɜː b",
  garage: "ɡ æ ɹ ɑː ʒ",
  ballet: "b æ l eɪ",
  buffet: "b ʌ f eɪ",
  cafe: "k æ f eɪ",
  fillet: "f ɪ l ɪ t",
  premiere: "p ɹ ɛ m ɪ ɛ ə",
  debris: "d ɛ b ɹ iː",
  detail: "d iː t eɪ l",
  advertisement: "ə d v ɜː t ɪ s m ə n t",
  address: "ə d ɹ ɛ s",
  controversy: "k ɒ n t ɹ ə v ɜː s i",
  laboratory: "l ə b ɒ ɹ ə t ɹ i",
  margarine: "m ɑː dʒ ə ɹ iː n",
  migraine: "m iː ɡ ɹ eɪ n",
  nephew: "n ɛ v juː",
  oregano: "ɒ ɹ ɪ ɡ ɑː n əʊ",
  what: "w ɒ t",
  whatever: "w ɒ t ɛ v ə",
  whatsoever: "w ɒ t s əʊ ɛ v ə",
  from: "f ɹ ɒ m",
  was: "w ɒ z",
  because: "b ɪ k ɒ z",
  of: "ɒ v",
  yeah: "j ɛə",
  real: "ɹ ɪə l",
  really: "ɹ ɪə l i",
  realise: "ɹ ɪə l aɪ z",
  realize: "ɹ ɪə l aɪ z",
  idea: "aɪ d ɪə",
  ideal: "aɪ d ɪə l",
  ideas: "aɪ d ɪə z",
  theatre: "θ ɪə t ə",
  theater: "θ ɪə t ə",
  pyjamas: "p ə dʒ ɑː m ə z",
  quark: "k w ɑː k",
  route: "ɹ uː t",
  status: "s t eɪ t ə s",
  strategy: "s t ɹ æ t ə dʒ i",
  syrup: "s ɪ ɹ ə p",
  trait: "t ɹ eɪ",
  vase: "v ɑː z",
  z: "z ɛ d",
  zebra: "z ɛ b ɹ ə",
  process: "p ɹ əʊ s ɛ s",
  progress: "p ɹ əʊ ɡ ɹ ɛ s",
  project: "p ɹ ɒ dʒ ɛ k t",
  schedules: "ʃ ɛ dʒ uː l z",
  tomatoes: "t ə m ɑː t əʊ z",
  ski: "s k iː",
  lever: "l iː v ə",
  premier: "p ɹ ɛ m i ə",
  clerk: "k l ɑː k",
  sergeant: "s ɑː dʒ ə n t",
  shone: "ʃ ɒ n",
  poor: "p ɔː",
  sure: "ʃ ɔː",
  your: "j ɔː",
  tour: "t ʊə",
  dance: "d ɑː n s",
  data: "d eɪ t ə",
  basil: "b æ z ɪ l",
  mauve: "m əʊ v",
  nauseous: "n ɔː s i ə s",
  aluminium: "æ l j ʊ m ɪ n i ə m",
};
