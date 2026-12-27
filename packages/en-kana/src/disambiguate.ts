// Picks the pronunciation of a homograph from the words around it.
// Hand-written rules, no tagger: each word looks at its neighbours and a few cue lists.
import { HOMOGRAPHS } from "./homographs.ts";

const set = (s: string) => new Set(s.split(" "));
const DET = set("a an the this that these those my your his her its our their no every each some any another which what whose one");
const MODAL = set("to will would can could shall should must may might do does did don't doesn't didn't won't can't cannot couldn't wouldn't shouldn't mustn't let's please never");
const SUBJ = set("i you we they");
const SUBJ3 = set("he she it who which that");
const BE = set("am is are was were be been being 'm 're 's");
const HAVE = set("have has had having 've haven't hasn't hadn't");
const PAST_TIME = set("yesterday ago last already");
const OBJ = set("the a an it this that them him her me us you my your his our their its these those");
const PREP = set("of in on for with about at from by without into");
const ADV = set("not never also just always even really only still often usually sometimes");
const NONNAME = new Set([...DET, ...MODAL, ...SUBJ, ...SUBJ3, ...BE, ...HAVE, ...PREP, ...ADV, ..."where when why how there here then so but and or if".split(" ")]);

type Ctx = { prev: string; prev2: string; pv: string; next: string; next2: string; words: string[]; i: number; isName: (j: number) => boolean };
type Rule = (c: Ctx) => string | undefined; // sense id, or undefined for the default

// pv = previous word, skipping adverbs ("does not conduct", "I really suspect")
const modalOrSubj = (c: Ctx) => MODAL.has(c.pv) || SUBJ.has(c.pv) || c.pv.endsWith("'ll") || c.pv.endsWith("'d");
const imperative = (c: Ctx) => c.i === 0 && OBJ.has(c.next); // "Record the show."
// "a legitimate excuse", "our only suspect": determiner two words back
const possessive = (w: string) => w.endsWith("'s") && !set("let's it's that's he's she's what's there's here's who's where's").has(w);
const nounCue = (c: Ctx) => DET.has(c.prev) || possessive(c.prev) || PREP.has(c.prev) || (DET.has(c.prev2) && isAdj(c.prev));
// shortcut: no adjective lexicon; a closed list plus suffixes. Upgrade to a tagger if misses pile up here.
const ADJ = set("only good new best big small other first last same real main whole own better worse great little old young poor lame perfect");
const isAdj = (w: string) => ADJ.has(w) || /(ful|ous|ive|al|ic|able|ible|est|ate)$/.test(w);
const third = (c: Ctx) => SUBJ3.has(c.pv) || c.isName(c.i - 1);

/** noun/verb pair: verb after a modal, "to" or a subject; noun after a determiner or preposition. */
const nv = (noun: string, verb: string, extra: Rule = () => undefined): Rule => (c) =>
  extra(c) ?? (nounCue(c) ? noun : modalOrSubj(c) || imperative(c) ? verb : undefined);
/** plural noun / 3rd-person verb pair */
const nv3 = (noun: string, verb: string): Rule => (c) =>
  (DET.has(c.prev) && !SUBJ3.has(c.prev)) || possessive(c.prev) || set("christmas birthday wedding").has(c.prev)
    ? noun
    : third(c) || OBJ.has(c.next) || set("itself himself herself themselves").has(c.next) || c.isName(c.i + 1)
      ? verb
      : undefined;

const RULES: Record<string, Rule> = {
  read: (c) => {
    if (MODAL.has(c.pv) || c.pv.endsWith("'ll")) return "present";
    if ((SUBJ.has(c.prev) || SUBJ3.has(c.prev) || c.isName(c.i - 1)) && MODAL.has(c.prev2)) return "present"; // did she read
    if (HAVE.has(c.prev) || HAVE.has(c.prev2) || BE.has(c.prev) || c.prev.endsWith("'d") || c.prev2.endsWith("'ve")) return "past";
    if (third(c)) return "past"; // present would be "reads"
    if (c.words.some((w) => PAST_TIME.has(w))) return "past";
    return undefined;
  },
  live: (c) =>
    set("music broadcast show concert performance animals animal bait audience coverage wire ammunition stream tv band recording version event feed").has(c.next) ||
    set("go went gone going broadcast aired performed played").has(c.prev)
      ? "adj"
      : undefined,
  lives: (c) =>
    DET.has(c.prev) || possessive(c.prev) || set("many saved save lost lose risk risked ruin ruined change changed whole two three nine their our").has(c.prev)
      ? "noun"
      : undefined,
  used: (c) => {
    if (c.next !== "to") return undefined;
    if (!BE.has(c.prev) && !set("get got getting become").has(c.prev)) return "habit";
    return c.next2.endsWith("ing") || OBJ.has(c.next2) ? "habit" : undefined; // "was used to cut" is passive
  },
  use: (c) => (nounCue(c) || set("no much little good any best full practical").has(c.prev) ? "noun" : undefined),
  uses: nv3("noun", "verb"),
  close: (c) => {
    if (c.next === "to" || set("call friend friends friendship relationship relative relatives attention enough together by").has(c.next)) return "adj";
    if (set("so very too quite pretty really how get got getting come came stay keep kept a").has(c.prev) || BE.has(c.prev)) return "adj";
    return undefined;
  },
  present: nv("noun", "verb"),
  presents: nv3("noun", "verb"),
  suspect: (c) => (SUBJ.has(c.pv) ? undefined : nounCue(c) || set("prime main murder chief").has(c.prev) ? "noun" : undefined),
  suspects: nv3("noun", "verb"),
  perfect: (c) => (MODAL.has(c.prev) ? "verb" : undefined),
  wind: (c) => (MODAL.has(c.prev) || c.prev.endsWith("'ll") || set("up down").has(c.next) ? "verb" : undefined),
  winds: (c) => (set("through around its up down").has(c.next) || set("road river path trail").has(c.prev) ? "verb" : undefined),
  wound: (c) => (set("up down around round").has(c.next) ? "past" : undefined),
  minute: (c) => (set("details detail amount amounts quantity quantities particles differences traces").has(c.next) || c.prev === "very" ? "tiny" : undefined),
  project: nv("noun", "verb"),
  projects: nv3("noun", "verb"),
  address: nv("noun", "verb"),
  tear: (c) => (c.prev === "and" && c.prev2 === "wear") || imperative(c) || (modalOrSubj(c) || set("up off apart down out it open into through").has(c.next)) ? "rip" : undefined,
  tears: (c) => (third(c) || set("up off apart down out it open into through").has(c.next) ? "rip" : undefined),
  excuse: (c) => (nounCue(c) || set("good poor lame perfect").has(c.prev) ? "noun" : undefined),
  excuses: (c) => (third(c) ? "verb" : undefined),
  subject: nv("noun", "verb", (c) => (c.next === "to" ? "noun" : undefined)),
  subjects: nv3("noun", "verb"),
  lead: (c) => (set("poisoning pipes pipe paint pencil").has(c.next) || (c.prev === "of" && c.prev2 === "made") || c.prev === "pencil" ? "metal" : undefined),
  progress: nv("noun", "verb"),
  record: nv("noun", "verb"),
  records: nv3("noun", "verb"),
  refuse: (c) => (DET.has(c.prev) || set("collection bin dump").has(c.next) ? "noun" : undefined),
  contract: nv("noun", "verb"),
  desert: nv("noun", "verb"),
  increase: (c) => (nounCue(c) || set("sharp big large slight huge").has(c.prev) || set("in of").has(c.next) ? "noun" : undefined),
  increases: nv3("noun", "verb"),
  object: nv("noun", "verb", (c) => (c.next === "to" ? "verb" : undefined)),
  objects: nv3("noun", "verb"),
  produce: (c) => (nounCue(c) || set("fresh local organic").has(c.prev) ? "noun" : undefined),
  permit: (c) => modalOrSubj(c) ? "verb" : (nounCue(c) || set("work parking residence building").has(c.prev) ? "noun" : undefined),
  content: (c) => (BE.has(c.prev) || set("with to").has(c.next) || set("feel felt seem seems seemed quite perfectly").has(c.prev) ? "adj" : undefined),
  separate: (c) => (modalOrSubj(c) || OBJ.has(c.next) || c.prev === "and" ? "verb" : undefined),
  graduate: (c) => (nounCue(c) || set("college university high").has(c.prev) || set("school student students program degree").has(c.next) ? "noun" : undefined),
  estimate: nv("noun", "verb"),
  convert: (c) => (modalOrSubj(c) ? "verb" : nounCue(c) ? "noun" : undefined),
  abuse: nv("noun", "verb"),
  insult: (c) => (nounCue(c) || set("as add").has(c.prev) ? "noun" : undefined),
  conduct: nv("noun", "verb"),
  bow: (c) =>
    set("and tie").has(c.next) || set("violin hair pink red ribbon").has(c.prev) || (DET.has(c.prev) && !set("take took taking takes").has(c.prev2)) ? "ribbon" : undefined,
  bass: (c) => (c.next === "fishing" || set("sea striped largemouth catch caught").has(c.prev) ? "fish" : undefined),
  dove: (c) => (SUBJ.has(c.prev) || third(c) || set("into in off under down from for").has(c.next) ? "past" : undefined),
  resume: (c) => (nounCue(c) && !MODAL.has(c.prev) ? "cv" : undefined),
  house: (c) => (MODAL.has(c.prev) && c.prev !== "to" ? "verb" : undefined),
};

/** Sense id for words[i], which must be a key of HOMOGRAPHS (lower case). */
export function chooseSense(words: string[], i: number): string {
  const lw = words.map((w) => w.toLowerCase());
  const at = (j: number) => lw[j] ?? "";
  // a capitalised word that is not sentence-initial is taken as a name ("Tom read it")
  const isName = (j: number) => /^[A-Z][a-z]+$/.test(words[j] ?? "") && !NONNAME.has(at(j)) && !(at(j) in HOMOGRAPHS);
  let k = i - 1;
  while (ADV.has(at(k))) k--;
  const ctx: Ctx = { prev: at(i - 1), prev2: at(i - 2), pv: at(k), next: at(i + 1), next2: at(i + 2), words: lw, i, isName };
  const w = at(i);
  const senses = HOMOGRAPHS[w];
  if (!senses?.[0]) throw new Error(`not a homograph: ${w}`);
  const id = RULES[w]?.(ctx);
  return id && senses.some((s) => s.id === id) ? id : senses[0].id;
}

export function tokenize(sentence: string): string[] {
  return sentence.match(/[A-Za-z]+(?:'[A-Za-z]+)?/g) ?? [];
}
