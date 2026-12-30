// One English word: ARPAbet (CMUdict) -> syllables -> kana: detailed (full), lite, and simple (Sanseido-style, see below).
// Rules: the "英語カナ表記 設計書（案）" Claude Doc.

import { auPhones } from "./au.ts";
import { inPhones } from "./in.ts";
import { ukCasual, ukPhones } from "./uk.ts";
export const STRESS = "\u02C8"; // ˈ
const RHOTIC = "\u02DE"; // ˞
const NONSYL = "\u032F"; // ◌̯ no vowel
const DAK = "\u3099"; // combining dakuten on small kana
const ASP = "\u02B0"; // ʰ
const NG = "\u1D51"; // ᵑ
const VMOD: Record<string, string> = { ɪ: "\u1DA6", æ: "\u{10783}", ʌ: "\u1DBA", ɑ: "\u1D45", ɔ: "\u1D53", ʊ: "\u1DB7", ə: "\u1D4A" };
const CMOD: Record<string, string> = { θ: "\u1DBF", ð: "\u1D9E", l: "\u02E1", r: "\u02B3" };
/** Marks the lite notation drops: vowel quality and aspiration. */
export const LITE_DROP = new Set([...Object.values(VMOD), ASP]);
// Lite notation: marks drawn on the kana itself instead of superscripts (kana-multi places them).
const OVER = "\u0335"; // th: a bar across サ行/ザ行
const VBAR = "\u030D"; // l: a vertical bar over ラ行
const HANDAK = "\u309A"; // ng: ン゚
const LITE_CMOD: Record<string, string> = { θ: OVER, ð: OVER, l: VBAR };
const LITE_SMALL: Record<string, string> = { θ: "ㇲ" + OVER, ð: "ㇲ" + DAK + OVER, ŋ: "ン" + HANDAK, l: "ゥ" + VBAR };

// Simple notation (`simple`): after the kana pronunciations of Sanseido's learners' dictionaries (Crown series), but
// where that and the sound disagree it follows the sound (General American). l th dh f are hiragana, r is katakana;
// a consonant with no vowel is a small kana (ㇰ ㇳ ㇷ゚ ㇲ ㇱ ㇺ, voiced with U+3099). th dh f with no vowel have no small
// hiragana in Unicode: they are private-use glyphs in kana-multi.woff2 (README.md, tools/glyph-check/scripts/add-en-small-hiragana.py).
export const PUA_SU = "\uE100"; // small す  th (bath)
export const PUA_ZU = "\uE101"; // small ず  dh (bathe)
export const PUA_HU = "\uE102"; // small ふ  f (if)
export const PUA_RU = "\uE103"; // small る  clear l with no vowel (Indian English: feel ふィーる)
const PUA_PLAIN: Record<string, string> = { [PUA_SU]: "す", [PUA_ZU]: "ず", [PUA_HU]: "ふ", [PUA_RU]: "る" };
/** For a font without kana-multi's private-use glyphs: the small hiragana as full-size ordinary hiragana. */
export const plainHiragana = (s: string) => [...s].map((c) => PUA_PLAIN[c] ?? c).join("");
const SIMPLE_ONSET: Record<string, string> = {
  // casual t: tr dr are affricated, the r a small vowel glide after チュ / ヂュ: tree チュィー, train チュェイン, true チュー
  tr: "チュァ チュィ チュ チュェ チュォ", dr: "ヂュァ ヂュィ ヂュ ヂュェ ヂュォ",
  l: "ら り る れ ろ", θ: "さ すィ す せ そ", ð: "ざ ずィ ず ぜ ぞ", f: "ふァ ふィ ふ ふェ ふォ",
};
const SIMPLE_SMALL: Record<string, string> = { θ: PUA_SU, ð: PUA_ZU, f: PUA_HU, l: "ゥ", ʔ: "ッ" }; // dark l (coda, syllabic) is heard as ウ

type Row = "a" | "i" | "u" | "e" | "o";
const ROWS = "aiueo";
// ARPAbet vowel -> quality, kana row, second half of a diphthong, tense (long when stressed)
const VOW: Record<string, [string, Row, string, boolean]> = {
  IY: ["i", "i", "", true], IH: ["ɪ", "i", "", false], EY: ["e", "e", "イ", false], EH: ["ɛ", "e", "", false],
  AE: ["æ", "a", "", false], AH: ["ʌ", "a", "", false], AA: ["ɑ", "a", "", true], AO: ["ɔ", "o", "", true],
  OW: ["o", "o", "ウ", false], UH: ["ʊ", "u", "", false], UW: ["u", "u", "", true], ER: ["ə", "a", "", true],
  AY: ["a", "a", "イ", false], AW: ["a", "a", "ウ", false], OY: ["ɔ", "o", "イ", false],
  // British only (uk.ts): ɒ ɪə ɛə ʊə, the happy vowel i
  OH: ["ɒ", "o", "", false], IA: ["ɪ", "i", "ア", false], EA: ["ɛ", "e", "ア", false], UA: ["ʊ", "u", "ア", false], IX: ["i", "i", "", false],
};
// Australian (au.ts) and Indian (in.ts) write the British codes with other qualities. AU: FACE æɪ デァイ (æ is ケァ, as cat), GOAT əʉ ガウ,
// MOUTH æɔ ナオ, SQUARE eː ヘー, happY iː ピー (PRICE ɑe stays アイ). IN: FACE eː デー, GOAT oː ゴー.
const VOW_ACC: Record<string, Record<string, [string, Row, string, boolean]>> = {
  au: { EY: ["æ", "a", "イ", false], OW: ["ə", "a", "ウ", false], AW: ["a", "a", "オ", false], EA: ["e", "e", "", true], IX: ["i", "i", "", true] },
  in: { EY: ["e", "e", "", true], OW: ["o", "o", "", true] },
};
// ARPAbet vowel -> IPA (General American, broad, as learners' dictionaries write it)
const IPA_V: Record<string, string> = {
  IY: "i", IH: "ɪ", EY: "eɪ", EH: "ɛ", AE: "æ", AH: "ʌ", AA: "ɑ", AO: "ɔ", OW: "oʊ", UH: "ʊ", UW: "u", ER: "ɝ", AY: "aɪ", AW: "aʊ", OY: "ɔɪ",
};
// British (RP), broad: no post-vocalic r, long vowels marked ː
const IPA_V_UK: Record<string, string> = {
  IY: "iː", IH: "ɪ", EY: "eɪ", EH: "ɛ", AE: "æ", AH: "ʌ", AA: "ɑː", AO: "ɔː", OW: "əʊ", UH: "ʊ", UW: "uː", ER: "ɜː", AY: "aɪ", AW: "aʊ", OY: "ɔɪ",
  OH: "ɒ", IA: "ɪə", EA: "ɛə", UA: "ʊə", IX: "i",
};
// General Australian in the HCE symbols (Harrington, Cox & Evans 1997), as Australian dictionaries and Wiktionary write it
const IPA_V_AU: Record<string, string> = {
  IY: "iː", IH: "ɪ", EY: "æɪ", EH: "e", AE: "æ", AH: "ɐ", AA: "ɐː", AO: "oː", OW: "əʉ", UH: "ʊ", UW: "ʉː", ER: "ɜː", AY: "ɑe", AW: "æɔ", OY: "oɪ",
  OH: "ɔ", IA: "ɪə", EA: "eː", UA: "ʊə", IX: "iː",
};
const IPA_V_IN: Record<string, string> = { ...IPA_V_UK, EY: "eː", OW: "oː", AH: "ə" }; // STRUT is ə (MFA India: but bət, cup kəp)
// Indian consonants: the code's sound -> the Indian one (written in kana by ONSET / SMALL); t d are retroflex (underlined by `rs`), th dh dental stops
const IN_C: Record<string, string> = { t: "ʈ", d: "ɖ", θ: "t̪", ð: "d̪", v: "ʋ", w: "ʋ", r: "ɾ" };
const RS_ON = "\u0001", RS_OFF = "\u0002"; // around a retroflex's kana while a syllable is written
const CONS: Record<string, string> = {
  P: "p", B: "b", T: "t", D: "d", K: "k", G: "g", F: "f", V: "v", TH: "θ", DH: "ð", S: "s", Z: "z", SH: "ʃ", ZH: "ʒ",
  CH: "tʃ", JH: "dʒ", Q: "ʔ", HH: "h", M: "m", N: "n", NG: "ŋ", L: "l", R: "r", W: "w", Y: "j",
};
const ONSET: Record<string, string[]> = Object.fromEntries(
  Object.entries({
    p: "パ ピ プ ペ ポ", b: "バ ビ ブ ベ ボ", t: "タ ティ トゥ テ ト", d: "ダ ディ ドゥ デ ド", k: "カ キ ク ケ コ", g: "ガ ギ グ ゲ ゴ",
    f: "ファ フィ フ フェ フォ", v: "ヴァ ヴィ ヴ ヴェ ヴォ", θ: "サ スィ ス セ ソ", ð: "ザ ズィ ズ ゼ ゾ", s: "サ スィ ス セ ソ",
    z: "ザ ズィ ズ ゼ ゾ", ʃ: "シャ シ シュ シェ ショ", ʒ: "ジャ ジ ジュ ジェ ジョ", tʃ: "チャ チ チュ チェ チョ",
    dʒ: "ジャ ジ ジュ ジェ ジョ", h: "ハ ヒ フ ヘ ホ", m: "マ ミ ム メ モ", n: "ナ ニ ヌ ネ ノ", l: "ラ リ ル レ ロ",
    r: "ラ リ ル レ ロ", w: "ワ ウィ \u{1B122} ウェ ウォ", j: "ヤ \u{1B120} ユ \u{1B121} ヨ", // 𛄢 wu, 𛄠 yi, 𛄡 ye
    ɾ: "ラ リ ル レ ロ", // unmarked ラ row = flap; l and r are always marked, so it is free (Indian r, a tap, is katakana as r)
    ʈ: "タ ティ トゥ テ ト", ɖ: "ダ ディ ドゥ デ ド", "t̪": "タ ティ トゥ テ ト", "d̪": "ダ ディ ドゥ デ ド", // Indian: retroflex (underlined), dental th
    ʋ: "ワ ウィ \u{1B122} ウェ ウォ", // Indian v and w: ʋ, between v and w, nearest to ワ
    ŋ: "カ\u309A キ\u309A ク\u309A ケ\u309A コ\u309A", // ng before a vowel: singer スィカ゚〜, like Japanese 鼻濁音
    "": "ア イ ウ エ オ",
  }).map(([k, v]) => [k, v.split(" ")]),
);
const YOON: Record<Row, string> = { a: "ャ", u: "ュ", o: "ョ", e: "ェ", i: "" };
const SMALL: Record<string, string> = {
  p: "ㇷ゚", b: "ㇷ" + DAK, t: "ㇳ", d: "ㇳ" + DAK, k: "ㇰ", g: "ㇰ" + DAK, f: "ㇷ", v: "ゥ" + DAK,
  θ: "ㇲ" + CMOD.θ, ð: "ㇲ" + DAK + CMOD.ð, s: "ㇲ", z: "ㇲ" + DAK, ʃ: "ㇱ", ʒ: "ㇱ" + DAK,
  tʃ: "チ" + NONSYL, dʒ: "ジ" + NONSYL, h: "ㇹ", m: "ㇺ", n: "ン", ŋ: "ン" + NG,
  l: "ゥ" + CMOD.l, // coda l is dark l, heard as ウ
  ʔ: "ッ", // glottal stop (casual t: button バッン)
  ʈ: "ㇳ", ɖ: "ㇳ" + DAK, "t̪": "ㇳ", "d̪": "ㇳ" + DAK, ʋ: "ゥ" + DAK,
};
const LEGAL_ONSETS = new Set(
  `p|b|t|d|k|g|f|v|θ|ð|s|z|ʃ|ʒ|tʃ|dʒ|h|m|n|l|r|w|j|p l|b l|k l|g l|f l|s l|p r|b r|t r|d r|k r|g r|f r|θ r|ʃ r|t w|d w|k w|g w|s w|θ w|h w|s p|s t|s k|s m|s n|s f|s p l|s p r|s t r|s k r|s k w|s k l|p j|b j|t j|d j|k j|g j|f j|v j|m j|n j|h j|l j|s k j|s p j`.split("|"),
);

interface Syll {
  onset: string[];
  vowel: string; // ARPAbet vowel without stress
  stress: number;
  coda: string[];
}

function syllabify(arpa: string[]): Syll[] {
  const segs = arpa.map((p) => {
    const m = /^([A-Z]+)(\d)?$/.exec(p);
    if (!m?.[1]) throw new Error(`bad phone: ${p}`);
    return m[2] === undefined ? { c: CONS[m[1]] ?? fail(p) } : { v: m[1], st: Number(m[2]) };
  });
  const vi = segs.flatMap((s, i) => ("v" in s ? [i] : []));
  const out: Syll[] = [];
  let start = 0;
  vi.forEach((v, n) => {
    const seg = segs[v] as { v: string; st: number };
    const cons = (a: number, b?: number) => segs.slice(a, b).map((s) => (s as { c: string }).c);
    const onset = cons(start, v);
    const next = vi[n + 1];
    let coda: string[];
    if (next === undefined) {
      coda = cons(v + 1);
      start = segs.length;
    } else {
      const between = cons(v + 1, next);
      let k = 0; // the longest legal onset goes to the next syllable
      while (k < between.length && !LEGAL_ONSETS.has(between.slice(k).join(" "))) k++;
      coda = between.slice(0, k);
      start = v + 1 + k;
    }
    out.push({ onset, vowel: seg.v, stress: seg.st, coda });
  });
  return out;
}

function fail(p: string): never {
  throw new Error(`unknown phone: ${p}`);
}

export interface WordKana {
  full: string;
  lite: string;
  /** Sanseido-style kana (hiragana l th dh f, katakana r), may contain the private-use small hiragana U+E100-E103. No stress mark. */
  simple: string;
  /**
   * Kana per syllable, detailed (ˈ included), lite and simple, with the dictionary stress 0/1/2; ipa: the same syllable in IPA, no stress mark.
   * rs: [from, to) code points of `simple` that stand for a retroflex consonant (Indian t d), to be underlined; empty otherwise.
   */
  syllables: { kana: string; lite: string; simple: string; long: [number, number] | null; rs: [number, number][]; ipa: string; stress: number }[];
}

/** The old lite: the detailed kana without vowel quality and aspiration. Kept for callers with only a detailed string. */
export const toLite = (s: string) => [...s].filter((c) => !LITE_DROP.has(c)).join("");

/** linked: the word's first consonant came from the previous word (liaison); open: that word now ends in a vowel. */
export interface LinkOpts {
  linked?: boolean;
  open?: boolean;
}

export type Accent = "us" | "uk" | "au" | "in";

export interface WordOpts extends LinkOpts {
  /** casual t (see casualT) */
  casualT?: boolean;
  /**
   * 'us' General American (default), 'uk' British (RP), 'au' General Australian, 'in' General Indian English (non-rhotic): the phones are
   * changed first (uk.ts, au.ts, in.ts), then written the same way with the accent's vowel qualities, consonants and IPA.
   */
  accent?: Accent;
  /** the word's spelling, lower case: some British rules read it (the BATH list, o / a spellings) */
  word?: string;
  /** with accent 'uk', 'au' or 'in': the phones are already British codes (see ipaToCodes), change nothing */
  raw?: boolean;
}

/**
 * Casual American t: after n it drops before an unstressed vowel (twenty, center, internet; not -nted: wanted keeps its t),
 * and before a syllabic n it is a glottal stop (button, written; mountain loses its n too: Q = ʔ). tr dr are affricated too, but
 * that is the notation's business (`simple`: tree チュィー; the IPA gets tʃr dʒr), so it is done in wordKana, not here.
 */
export function casualT(a: string[], uk = false): string[] {
  const out = [...a];
  const n = out.length;
  if (n >= 3 && out[n - 1] === "N" && out[n - 2] === "AH0" && out[n - 3] === "T") {
    const before = out[n - 4];
    if (before && isVowelPhone(before)) return [...out.slice(0, n - 3), "Q", "N"];
    if (before === "N" && n >= 5 && isVowelPhone(out[n - 5] ?? "")) return [...out.slice(0, n - 4), "Q", "N"];
    return out;
  }
  if (uk) return out; // British keeps its n t
  for (let i = out.length - 2; i >= 1; i--) {
    const v = out[i + 1] ?? "";
    if (out[i] === "T" && out[i - 1] === "N" && /0$/.test(v) && !(["IH0", "AH0"].includes(v) && out[i + 2] === "D")) out.splice(i, 1);
  }
  return out;
}
const isVowelPhone = (p: string) => /\d$/.test(p);
const VOICED = new Set(["b", "d", "g", "v", "ð", "z", "ʒ", "dʒ"]);

export function wordKana(arpa0: string[], opts: WordOpts = {}): WordKana {
  const acc = opts.accent ?? "us";
  const uk = acc !== "us"; // non-rhotic, British codes
  const india = acc === "in";
  const casual = !!opts.casualT && !india; // Indian English: no casual forms (none studied); the retroflex t d are always on
  const ipaV = { us: IPA_V, uk: IPA_V_UK, au: IPA_V_AU, in: IPA_V_IN }[acc];
  const vow = VOW_ACC[acc] ?? {};
  const cmap = (c: string) => (india ? (IN_C[c] ?? c) : c);
  let arpa = arpa0;
  if (uk && !opts.raw) arpa = (acc === "au" ? auPhones : acc === "in" ? inPhones : ukPhones)(opts.word ?? "", arpa);
  if (casual) arpa = acc === "uk" ? ukCasual(casualT(arpa, true)) : acc === "au" ? ukCasual(casualT(arpa), "final") : casualT(arpa); // AU: n + t and the flap as American, tj as British, a word-final t glottal
  const sylls = syllabify(arpa);
  // ng then a vowel (sing-er) is heard as the nasal ga row: move it to the next syllable
  sylls.forEach((sy, i) => {
    const next = sylls[i + 1];
    if (next && next.onset.length === 0 && sy.coda.at(-1) === "ŋ") {
      sy.coda = sy.coda.slice(0, -1);
      next.onset = ["ŋ"];
    }
  });
  const multi = sylls.length > 1;
  const syllables: WordKana["syllables"] = [];
  let prevOpen = !!opts.open; // previous syllable ends in a vowel (r-colouring counts)
  sylls.forEach(({ onset: on, vowel, stress: st, coda: cd }, idx) => {
    let onset = on;
    let coda = cd;
    const [q0, row, second, tense] = vow[vowel] ?? VOW[vowel] ?? fail(vowel);
    const q = vowel === "AH" && st === 0 ? "ə" : q0; // unstressed AH is schwa
    const rhotic = !uk && (vowel === "ER" || coda[0] === "r"); // post-vocalic r colours the vowel (British: no r, ɜː is a long vowel)
    if (!uk && coda[0] === "r") coda = coda.slice(1);
    // flap: a lone t/d after a vowel, before an unstressed vowel; not before syllabic n (button)
    const linked = idx === 0 && !!opts.linked; // across words a t / d flaps before any vowel: get up, a lot of
    const flap = (!uk || (acc === "au" && casual)) && onset.length === 1 && (onset[0] === "t" || onset[0] === "d") && prevOpen && (st === 0 || linked) && !(vowel === "AH" && coda[0] === "n");
    if (flap) onset = ["ɾ"];
    const asp0 = !linked && onset.length > 0 && ["p", "t", "k", "tʃ"].includes(onset[0] ?? "") && (idx === 0 || st === 1);
    prevOpen = coda.length === 0;
    // simple: ng is plain ン when a g or k sounds right after it (finger, think), else ン゚ (sing)
    const nx = sylls[idx + 1];
    const ngPlain = ["k", "g"].includes(coda[coda.indexOf("ŋ") + 1] ?? (coda.at(-1) === "ŋ" ? nx?.onset[0] : undefined) ?? "");
    // lite: th / l marked on the kana, r and vowel quality unmarked except æ (ケァ) and r-colour (〜), no aspiration
    let lg: [number, number] | null = null;
    const make = (mode: "full" | "lite" | "simple") => {
    const lite = mode !== "full";
    const simple = mode === "simple";
    let asp = asp0 && !lite;
    const rsw = (c: string, k: string) => (india && (c === "t" || c === "d") ? RS_ON + k + RS_OFF : k);
    const small = (c0: string) => {
      const c = cmap(c0);
      return rsw(c0, (simple ? (c === "ŋ" ? "ン" + (ngPlain ? "" : HANDAK) : india && c === "l" ? PUA_RU : SIMPLE_SMALL[c]) : lite ? LITE_SMALL[c] : undefined) ?? SMALL[c] ?? fail(c));
    };
    const r = lite && q === "æ" ? "e" : row;
    let s = multi && st === 1 && !simple ? STRESS : "";
    const aff = simple && casual && onset.length >= 2 && onset.at(-1) === "r" && (onset.at(-2) === "t" || onset.at(-2) === "d");
    let main = aff ? onset.at(-2) + "r" : (onset.at(-1) ?? "");
    let pre = onset.slice(0, aff ? -2 : -1);
    let yoon = false;
    if (main === "j" && pre.length) {
      main = pre.at(-1) ?? "";
      pre = pre.slice(0, -1);
      yoon = true;
    }
    s += pre.map((c, i) => small(c) + (asp && i === 0 ? ASP : "")).join("");
    if (pre.length) asp = false;
    const mm = cmap(main);
    const kana = (simple ? SIMPLE_ONSET[mm]?.split(" ") : undefined) ?? ONSET[mm] ?? fail(main);
    let cv = yoon ? (kana[1] ?? "") + YOON[r] : kana[ROWS.indexOf(r)] ?? "";
    const cmod = simple || india ? "" : ((lite ? LITE_CMOD[main] : CMOD[main]) ?? "") + (asp ? ASP : "");
    const chars = [...cv];
    cv = cmod && chars.length === 2 && "ァィゥェォャュョ".includes(chars[1] ?? "") ? chars[0] + cmod + chars[1] : cv + cmod; // チʰャ
    cv = rsw(main, cv);
    if (lite) s += cv + (q === "æ" ? "ァ" : "") + (rhotic ? "〜" : "");
    else s += cv + (VMOD[q] ?? "") + (rhotic ? RHOTIC : "");
    if (uk ? tense && !second : (tense || rhotic) && (st === 1 || st === 2) && !second && !(lite && rhotic)) s += "ー"; // British long vowels are long whatever the stress
    s += second;
    // simple: before a voiced consonant (b d g v ð z ʒ dʒ) in its syllable a stressed vowel is a little longer (about 1.2x): the string stays
    // the same, `long` says which character a renderer may stretch: the last one that stands for the vowel (ー of a long vowel, the イ / ウ of a
    // diphthong, 〜 of an r-coloured vowel, else the vowel kana itself; a ゛゜ after it goes with it)
    lg = null;
    if (simple && (st === 1 || st === 2) && VOICED.has(coda[0] ?? "")) {
      const cs = [...s.replace(/[\u0001\u0002]/g, "")];
      let b = cs.length - 1;
      while (b > 0 && /[\u3099\u309A]/.test(cs[b] ?? "")) b--;
      lg = [b, cs.length];
    }
    s += coda
      .map(small)
      .join("")
      .replaceAll("ㇳ" + DAK + "ㇲ" + DAK, "ヅ" + NONSYL)
      .replaceAll("ㇳㇲ", "ツ" + NONSYL);
    return s;
    };
    // IPA: unstressed AH / ER reduce (ə ɚ); a flap or moved ng shows as said; aspiration is left out (broad)
    const v = vowel === "AH" && st === 0 ? "ə" : vowel === "ER" && st === 0 && !uk ? "ɚ" : (ipaV[vowel] ?? fail(vowel));
    const ipaOnset = casual && onset.at(-1) === "r" && (onset.at(-2) === "t" || onset.at(-2) === "d") ? [...onset.slice(0, -2), onset.at(-2) === "t" ? "tʃ" : "dʒ", "r"] : onset;
    const ipa = ipaOnset.map(cmap).join("") + v + (cd[0] === "r" ? "r" : "") + coda.map(cmap).join("");
    const strip = (x: string) => x.replace(/[\u0001\u0002]/g, "");
    const kana = strip(make("full")), lite = strip(make("lite")), marked = make("simple");
    const rs: [number, number][] = [];
    let n = 0;
    for (const ch of marked) {
      if (ch === RS_ON) rs.push([n, n]);
      else if (ch === RS_OFF) (rs.at(-1) as [number, number])[1] = n;
      else n++;
    }
    syllables.push({ kana, lite, simple: strip(marked), long: lg, rs, ipa, stress: st });
  });
  const full = syllables.map((x) => x.kana).join("");
  return { full, lite: syllables.map((x) => x.lite).join(""), simple: syllables.map((x) => x.simple).join(""), syllables };
}

/** IPA of one phone code (ARPAbet or the British codes, with the stress digit for a vowel) as wordKana writes it for the accent. */
export function phoneIpa(code: string, accent: Accent = "us"): string {
  const m = /^([A-Z]+)(\d)?$/.exec(code);
  if (!m?.[1]) throw new Error(`bad phone: ${code}`);
  const [, p, st] = m;
  if (st === undefined) return accent === "in" ? (IN_C[CONS[p] ?? ""] ?? CONS[p] ?? fail(p)) : (CONS[p] ?? fail(p));
  if (p === "AH" && st === "0") return "ə";
  if (p === "ER" && st === "0" && accent === "us") return "ɚ";
  return { us: IPA_V, uk: IPA_V_UK, au: IPA_V_AU, in: IPA_V_IN }[accent][p] ?? fail(p);
}

/** Row (a i u e o) of the first vowel: used for the silent ナ-row cue before l. */
export function firstVowelRow(arpa: string[]): Row | undefined {
  for (const p of arpa) {
    const v = /^([A-Z]+)\d$/.exec(p)?.[1];
    if (v) return VOW[v]?.[1];
  }
  return undefined;
}
