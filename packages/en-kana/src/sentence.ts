// A subtitle line: words -> kana with a prominence level per syllable.
// 1 = weak (unstressed syllable, weak-form function word), 2 = stressed, 3 = focus of the phrase.
import { chooseSense } from "./disambiguate.ts";
import { HOMOGRAPHS, OVERRIDES } from "./homographs.ts";
import { STRESS, type Accent, type LinkOpts, firstVowelRow, wordKana } from "./word.ts";

export type Dict = Map<string, string[]>;

export interface Syllable {
  kana: string;
  lite: string;
  /** Sanseido-style kana (see wordKana); may contain the private-use small hiragana U+E100-E103 */
  simple: string;
  /** [from, to) in code points of `simple`: the kana a renderer may stretch ~1.2x (a short stressed vowel before a voiced consonant: bad, bed, his); null if none */
  long: [number, number] | null;
  /** [from, to) ranges in code points of `simple` standing for a retroflex consonant (Indian t d): a renderer underlines them; empty otherwise */
  rs: [number, number][];
  /** the syllable in IPA (no stress mark: level says it) */
  ipa: string;
  level: 1 | 2 | 3;
}

export interface Word {
  text: string;
  /** null: not in the dictionary, shown without kana */
  syllables: Syllable[] | null;
  /** silent mouth set-up before a word-initial l (ナ row by vowel) or r (ウ); "" if none */
  prep: string;
  /** with { link: true }: this word runs into the next one (liaison), whose kana starts with the linked sound */
  link?: boolean;
}

export interface AnnotateOpts {
  /** casual American t: twenty ㇳウェニ, button バッン (see casualT in word.ts) */
  casualT?: boolean;
  /**
   * 'us' General American (default), 'uk' British (RP), 'au' General Australian, 'in' General Indian English: phones, kana, IPA and the
   * casual t all follow it (see uk.ts, au.ts, in.ts). With 'in' every syllable of a strong word takes the word's level (syllable-timed).
   */
  accent?: Accent;
  /** connected speech across words in a phrase: consonant + vowel, t flap, linking r, y / w glides, t d s z + y */
  link?: boolean;
}

const isVowel = (p: string | undefined) => !!p && /\d$/.test(p);
const YIELD: Record<string, string> = { T: "CH", D: "JH", S: "SH", Z: "ZH" }; // got you -> gotcha

/** Liaison between two words' phones: the new phones of both and the next word's LinkOpts, or null if none. */
export function linkPair(a: string[], b: string[], aText: string): { a: string[]; b: string[]; opts: LinkOpts } | null {
  const last = a.at(-1);
  const first = b[0];
  if (!last || !first) return null;
  if (first === "Y" && last in YIELD) return { a: a.slice(0, -1), b: [YIELD[last] ?? "", ...b.slice(1)], opts: { linked: true } };
  if (!isVowel(first)) return null;
  if (aText.toLowerCase() === "the" && a.join(" ") === "DH AH0") a = ["DH", "IY0"]; // "the" before a vowel
  const end = a.at(-1) ?? "";
  if (end === "R" || /^ER\d$/.test(end)) return { a, b: ["R", ...b], opts: { linked: true } }; // linking r: the vowel stays r-coloured
  if (!isVowel(end)) {
    const rest = a.slice(0, -1);
    const tail = rest.at(-1);
    return { a: rest, b: [end, ...b], opts: { linked: true, open: isVowel(tail) || tail === "R" } };
  }
  const v = end.replace(/\d$/, "");
  if (["IY", "EY", "AY", "OY"].includes(v)) return { a, b: ["Y", ...b], opts: { linked: true } };
  if (["UW", "OW", "AW"].includes(v)) return { a, b: ["W", ...b], opts: { linked: true } };
  return null;
}

type Cls = "art" | "prep" | "conj" | "aux" | "pron";
// Weak forms of function words. "prep" and "aux" turn strong when stranded at the end of a phrase.
const WEAK: Record<string, [string, Cls]> = Object.fromEntries(
  (
    [
      ["a", "AH0", "art"], ["an", "AH0 N", "art"], ["the", "DH AH0", "art"],
      ["to", "T AH0", "prep"], ["of", "AH0 V", "prep"], ["for", "F ER0", "prep"], ["at", "AH0 T", "prep"],
      ["from", "F R AH0 M", "prep"], ["in", "IH0 N", "prep"], ["on", "AA0 N", "prep"], ["with", "W IH0 DH", "prep"],
      ["and", "AH0 N", "conj"], ["but", "B AH0 T", "conj"], ["or", "ER0", "conj"], ["than", "DH AH0 N", "conj"],
      ["as", "AH0 Z", "conj"], ["if", "IH0 F", "conj"], ["that", "DH AH0 T", "conj"],
      ["am", "AH0 M", "aux"], ["are", "ER0", "aux"], ["is", "IH0 Z", "aux"], ["was", "W AH0 Z", "aux"],
      ["were", "W ER0", "aux"], ["been", "B IH0 N", "aux"], ["be", "B IY0", "aux"],
      ["can", "K AH0 N", "aux"], ["could", "K AH0 D", "aux"], ["would", "W AH0 D", "aux"],
      ["should", "SH AH0 D", "aux"], ["will", "W AH0 L", "aux"], ["do", "D AH0", "aux"], ["does", "D AH0 Z", "aux"],
      ["have", "HH AH0 V", "aux"], ["has", "HH AH0 Z", "aux"], ["had", "HH AH0 D", "aux"],
      ["i", "AY0", "pron"], ["you", "Y AH0", "pron"], ["he", "HH IY0", "pron"], ["she", "SH IY0", "pron"],
      ["we", "W IY0", "pron"], ["they", "DH EY0", "pron"], ["it", "IH0 T", "pron"], ["me", "M IY0", "pron"],
      ["him", "IH0 M", "pron"], ["her", "ER0", "pron"], ["us", "AH0 S", "pron"], ["them", "DH AH0 M", "pron"],
      ["my", "M AY0", "pron"], ["your", "Y ER0", "pron"], ["his", "IH0 Z", "pron"], ["our", "AA0 R", "pron"],
      ["their", "DH ER0", "pron"], ["i'm", "AY0 M", "pron"], ["you're", "Y ER0", "pron"], ["i've", "AY0 V", "pron"],
      ["we're", "W ER0", "pron"], ["it's", "IH0 T S", "pron"],
    ] as const
  ).map(([w, a, c]) => [w, [a, c]]),
);
const SUBJ = new Set(["i", "you", "he", "she", "we", "they", "it"]);
const STRANDABLE = new Set<Cls>(["prep", "aux"]); // "if you ARE", "looking AT"; pronouns stay weak ("thank you")

/** Parses cmudict.dict text: first pronunciation of each word, with OVERRIDES applied. */
export function parseCmudict(text: string): Dict {
  const d: Dict = new Map();
  for (const line of text.split("\n")) {
    const [w, ...ph] = (line.split("#")[0] ?? "").trim().split(/\s+/);
    if (w && ph.length && !w.includes("(") && !d.has(w)) d.set(w, ph);
  }
  for (const [w, a] of Object.entries(OVERRIDES)) d.set(w, a.split(" "));
  return d;
}

/** Words of a line, grouped into phrases at punctuation. */
function phrases(line: string): string[][] {
  const out: string[][] = [];
  let cur: string[] = [];
  for (const tok of line.match(/[A-Za-z']+|[.,!?;:]/g) ?? []) {
    if (/^[A-Za-z']/.test(tok)) cur.push(tok);
    else if (cur.length) (out.push(cur), (cur = []));
  }
  if (cur.length) out.push(cur);
  return out;
}

export function annotate(line: string, dict: Dict, opts: AnnotateOpts = {}): Word[] {
  const ps = phrases(line);
  const flat = opts.accent === "in"; // syllable-timed: no weak syllable inside a strong word
  const all = ps.flat();
  const out: Word[] = [];
  let g = 0; // index into all, for homograph context across phrases
  for (const phrase of ps) {
    const pre = phrase.map((text, i) => {
      const lw = text.toLowerCase();
      const last = i === phrase.length - 1;
      const next = last ? "" : (phrase[i + 1] ?? "").toLowerCase();
      let weak = WEAK[lw];
      if (["do", "does", "did"].includes(lw) && !SUBJ.has(next) && i !== 0) weak = undefined; // main verb: "can't do it"
      if (["have", "has", "had"].includes(lw) && !(next === "been" || next === "got" || /(ed|en)$/.test(next))) weak = undefined; // "I have to go"
      const strong = !weak || (last && STRANDABLE.has(weak[1])) || lw.endsWith("n't");
      const senses = HOMOGRAPHS[lw];
      let arpa: string[] | undefined;
      if (!strong && weak) arpa = weak[0].split(" ");
      else if (senses) {
        const id = chooseSense(all, g + i);
        arpa = (senses.find((s) => s.id === id) ?? senses[0])?.arpa.split(" ");
      } else arpa = dict.get(lw);
      if (!arpa) return { text, arpa: null, strong, prep: "" };
      let prep = "";
      if (arpa[0] === "R") prep = "ウ";
      else if (arpa[0] === "L") prep = "ナニヌネノ"["aiueo".indexOf(firstVowelRow(arpa) ?? "a")] ?? "";
      return { text, arpa, strong, prep, kopts: {} as LinkOpts, link: false };
    });
    if (opts.link)
      for (let i = 0; i + 1 < pre.length; i++) {
        const x = pre[i], y = pre[i + 1];
        if (!x?.arpa || !y?.arpa) continue;
        const l = linkPair(x.arpa, y.arpa, x.text);
        if (!l) continue;
        x.arpa = l.a;
        y.arpa = l.b;
        y.kopts = l.opts;
        x.link = true;
      }
    const items = pre.map((it) => {
      const { text, arpa, strong, prep } = it;
      if (!arpa) return { text, sy: null, strong, prep, link: false };
      let sy = wordKana(arpa, { ...it.kopts, casualT: !!opts.casualT, accent: opts.accent ?? "us", word: text.toLowerCase() }).syllables.map(({ kana, lite, simple, long, rs, ipa, stress }) => ({
        kana: strong ? kana.replace(STRESS, "") : kana.replace(STRESS, "").replace("\u02B0", ""),
        lite: lite.replace(STRESS, ""),
        simple,
        long,
        rs,
        ipa,
        stress,
      }));
      if (strong && !sy.some((s) => s.stress === 1)) sy = sy.map((s) => ({ ...s, stress: sy.length === 1 ? 1 : s.stress })); // dictionary may give 0
      return { text, sy, strong, prep: it.kopts?.linked ? "" : prep, link: !!it.link };
    });
    g += phrase.length;
    let focus = -1; // the last strong word of the phrase
    items.forEach((it, i) => it.strong && it.sy && (focus = i));
    items.forEach((it, i) =>
      out.push({
        text: it.text,
        prep: it.prep,
        ...(opts.link ? { link: it.link } : {}),
        syllables:
          it.sy?.map(({ kana, lite, simple, long, rs, ipa, stress }) => ({ kana, lite, simple, long, rs, ipa, level: it.strong && (stress === 1 || flat) ? (i === focus ? 3 : 2) : 1 })) ?? null,
      }),
    );
  }
  return out;
}
