// One English word: ARPAbet (CMUdict) -> syllables -> kana, detailed and lite.
// Rules: the "英語カナ表記 設計書（案）" Claude Doc.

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

type Row = "a" | "i" | "u" | "e" | "o";
const ROWS = "aiueo";
// ARPAbet vowel -> quality, kana row, second half of a diphthong, tense (long when stressed)
const VOW: Record<string, [string, Row, string, boolean]> = {
  IY: ["i", "i", "", true], IH: ["ɪ", "i", "", false], EY: ["e", "e", "イ", false], EH: ["ɛ", "e", "", false],
  AE: ["æ", "a", "", false], AH: ["ʌ", "a", "", false], AA: ["ɑ", "a", "", true], AO: ["ɔ", "o", "", true],
  OW: ["o", "o", "ウ", false], UH: ["ʊ", "u", "", false], UW: ["u", "u", "", true], ER: ["ə", "a", "", true],
  AY: ["a", "a", "イ", false], AW: ["a", "a", "ウ", false], OY: ["ɔ", "o", "イ", false],
};
// ARPAbet vowel -> IPA (General American, broad, as learners' dictionaries write it)
const IPA_V: Record<string, string> = {
  IY: "i", IH: "ɪ", EY: "eɪ", EH: "ɛ", AE: "æ", AH: "ʌ", AA: "ɑ", AO: "ɔ", OW: "oʊ", UH: "ʊ", UW: "u", ER: "ɝ", AY: "aɪ", AW: "aʊ", OY: "ɔɪ",
};
const CONS: Record<string, string> = {
  P: "p", B: "b", T: "t", D: "d", K: "k", G: "g", F: "f", V: "v", TH: "θ", DH: "ð", S: "s", Z: "z", SH: "ʃ", ZH: "ʒ",
  CH: "tʃ", JH: "dʒ", HH: "h", M: "m", N: "n", NG: "ŋ", L: "l", R: "r", W: "w", Y: "j",
};
const ONSET: Record<string, string[]> = Object.fromEntries(
  Object.entries({
    p: "パ ピ プ ペ ポ", b: "バ ビ ブ ベ ボ", t: "タ ティ トゥ テ ト", d: "ダ ディ ドゥ デ ド", k: "カ キ ク ケ コ", g: "ガ ギ グ ゲ ゴ",
    f: "ファ フィ フ フェ フォ", v: "ヴァ ヴィ ヴ ヴェ ヴォ", θ: "サ スィ ス セ ソ", ð: "ザ ズィ ズ ゼ ゾ", s: "サ スィ ス セ ソ",
    z: "ザ ズィ ズ ゼ ゾ", ʃ: "シャ シ シュ シェ ショ", ʒ: "ジャ ジ ジュ ジェ ジョ", tʃ: "チャ チ チュ チェ チョ",
    dʒ: "ジャ ジ ジュ ジェ ジョ", h: "ハ ヒ フ ヘ ホ", m: "マ ミ ム メ モ", n: "ナ ニ ヌ ネ ノ", l: "ラ リ ル レ ロ",
    r: "ラ リ ル レ ロ", w: "ワ ウィ \u{1B122} ウェ ウォ", j: "ヤ \u{1B120} ユ \u{1B121} ヨ", // 𛄢 wu, 𛄠 yi, 𛄡 ye
    ɾ: "ラ リ ル レ ロ", // unmarked ラ row = flap; l and r are always marked, so it is free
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
  /** Kana per syllable, detailed (ˈ included) and lite, with the dictionary stress 0/1/2; ipa: the same syllable in IPA, no stress mark. */
  syllables: { kana: string; lite: string; ipa: string; stress: number }[];
}

/** The old lite: the detailed kana without vowel quality and aspiration. Kept for callers with only a detailed string. */
export const toLite = (s: string) => [...s].filter((c) => !LITE_DROP.has(c)).join("");

/** linked: the word's first consonant came from the previous word (liaison); open: that word now ends in a vowel. */
export interface LinkOpts {
  linked?: boolean;
  open?: boolean;
}

export function wordKana(arpa: string[], opts: LinkOpts = {}): WordKana {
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
    const [q0, row, second, tense] = VOW[vowel] ?? fail(vowel);
    const q = vowel === "AH" && st === 0 ? "ə" : q0; // unstressed AH is schwa
    const rhotic = vowel === "ER" || coda[0] === "r"; // post-vocalic r colours the vowel
    if (coda[0] === "r") coda = coda.slice(1);
    // flap: a lone t/d after a vowel, before an unstressed vowel; not before syllabic n (button)
    const linked = idx === 0 && !!opts.linked; // across words a t / d flaps before any vowel: get up, a lot of
    const flap = onset.length === 1 && (onset[0] === "t" || onset[0] === "d") && prevOpen && (st === 0 || linked) && !(vowel === "AH" && coda[0] === "n");
    if (flap) onset = ["ɾ"];
    const asp0 = !linked && onset.length > 0 && ["p", "t", "k", "tʃ"].includes(onset[0] ?? "") && (idx === 0 || st === 1);
    prevOpen = coda.length === 0;
    // lite: th / l marked on the kana, r and vowel quality unmarked except æ (ケァ) and r-colour (〜), no aspiration
    const make = (lite: boolean) => {
    let asp = asp0 && !lite;
    const small = (c: string) => (lite ? LITE_SMALL[c] : undefined) ?? SMALL[c] ?? fail(c);
    const r = lite && q === "æ" ? "e" : row;
    let s = multi && st === 1 ? STRESS : "";
    let main = onset.at(-1) ?? "";
    let pre = onset.slice(0, -1);
    let yoon = false;
    if (main === "j" && pre.length) {
      main = pre.at(-1) ?? "";
      pre = pre.slice(0, -1);
      yoon = true;
    }
    s += pre.map((c, i) => small(c) + (asp && i === 0 ? ASP : "")).join("");
    if (pre.length) asp = false;
    const kana = ONSET[main] ?? fail(main);
    let cv = yoon ? (kana[1] ?? "") + YOON[r] : kana[ROWS.indexOf(r)] ?? "";
    const cmod = ((lite ? LITE_CMOD[main] : CMOD[main]) ?? "") + (asp ? ASP : "");
    const chars = [...cv];
    cv = cmod && chars.length === 2 && "ァィゥェォャュョ".includes(chars[1] ?? "") ? chars[0] + cmod + chars[1] : cv + cmod; // チʰャ
    if (lite) s += cv + (q === "æ" ? "ァ" : "") + (rhotic ? "〜" : "");
    else s += cv + (VMOD[q] ?? "") + (rhotic ? RHOTIC : "");
    if ((tense || rhotic) && (st === 1 || st === 2) && !second && !(lite && rhotic)) s += "ー";
    s += second;
    s += coda
      .map(small)
      .join("")
      .replaceAll("ㇳ" + DAK + "ㇲ" + DAK, "ヅ" + NONSYL)
      .replaceAll("ㇳㇲ", "ツ" + NONSYL);
    return s;
    };
    // IPA: unstressed AH / ER reduce (ə ɚ); a flap or moved ng shows as said; aspiration is left out (broad)
    const v = vowel === "AH" && st === 0 ? "ə" : vowel === "ER" && st === 0 ? "ɚ" : (IPA_V[vowel] ?? fail(vowel));
    const ipa = onset.join("") + v + (cd[0] === "r" ? "r" : "") + coda.join("");
    syllables.push({ kana: make(false), lite: make(true), ipa, stress: st });
  });
  const full = syllables.map((x) => x.kana).join("");
  return { full, lite: syllables.map((x) => x.lite).join(""), syllables };
}

/** Row (a i u e o) of the first vowel: used for the silent ナ-row cue before l. */
export function firstVowelRow(arpa: string[]): Row | undefined {
  for (const p of arpa) {
    const v = /^([A-Z]+)\d$/.exec(p)?.[1];
    if (v) return VOW[v]?.[1];
  }
  return undefined;
}
