// British English (RP / SSBE) from CMUdict's General American phones: rules, a BATH word list and a small word table.
// The output is ARPAbet-like phone codes for word.ts: the CMUdict vowels plus
//   OH ɒ   IA ɪə   EA ɛə   UA ʊə   IX i (happy), with AA = ɑː, AO = ɔː, OW = əʊ, ER = ɜː, UW = uː, IY = iː
// and no post-vocalic r. Prototype and its measurements: research_notes (accent-research/proto/uk.py).
import { BATH, WORDS } from "./uk-data.ts";

// Australian (au.ts): the BATH words keep æ before a nasal (dance, plant, sample) except these, which are ɐː as in Britain
export const AU_NASAL_BATH = new Set(["can't", "aunt", "aunts", "auntie", "shan't"]);

const VOWELS = new Set(["AA", "AE", "AH", "AO", "AW", "AY", "EH", "ER", "EY", "IH", "IY", "OW", "OY", "UH", "UW"]);
const isV = (p: string | undefined) => p !== undefined && VOWELS.has(p);
const has = (word: string, re: string) => new RegExp(re).test(word);

// IPA phone (as the Britfone / MFA yardsticks write them) -> phone code
const IPA_CODE: Record<string, string> = {
  "iː": "IY", ɪ: "IH", eɪ: "EY", ɛ: "EH", æ: "AE", ʌ: "AH", ə: "AH", "ɑː": "AA", ɒ: "OH", "ɔː": "AO", əʊ: "OW", ʊ: "UH", "uː": "UW", "ɜː": "ER",
  aɪ: "AY", aʊ: "AW", ɔɪ: "OY", ɪə: "IA", ɛə: "EA", ʊə: "UA", i: "IX",
  p: "P", b: "B", t: "T", d: "D", k: "K", ɡ: "G", g: "G", f: "F", v: "V", θ: "TH", ð: "DH", s: "S", z: "Z", ʃ: "SH", ʒ: "ZH", tʃ: "CH", dʒ: "JH",
  h: "HH", m: "M", n: "N", ŋ: "NG", l: "L", ɹ: "R", r: "R", w: "W", j: "Y", ʔ: "Q",
};

const VOWEL_CODE = /^(IY|IH|EY|EH|AE|AH|AA|OH|AO|OW|UH|UW|ER|AY|AW|OY|IA|EA|UA|IX)$/;

/** IPA phones -> codes. stresses: the stress digit of each vowel in order (else the first full vowel is 1, ə is 0, the rest 1). */
export function ipaToCodes(tokens: string[], stresses?: number[]): string[] {
  const nv = tokens.filter((t) => VOWEL_CODE.test(IPA_CODE[t] ?? "")).length;
  let k = 0;
  let first = true;
  return tokens.map((t) => {
    const c = IPA_CODE[t] ?? "";
    if (!c) throw new Error(`unknown IPA phone: ${t}`);
    if (!VOWEL_CODE.test(c)) return c;
    let st: number;
    if (t === "ə") st = 0;
    else if (stresses && stresses.length === nv) st = stresses[k] ?? 0;
    else st = first ? 1 : stresses ? 0 : 1;
    if (t !== "ə") first = false;
    k++;
    return c + (c === "AH" && t === "ə" ? "0" : String(st));
  });
}

/**
 * British phones for a CMUdict word.
 * Rules: r only before a vowel (hurry ʌɹ, sorry ɒɹ, story ɔːɹ); START / NORTH / NEAR / SQUARE / CURE vowels; LOT and CLOTH ɒ, THOUGHT ɔː;
 * GOAT əʊ; yod after t d n θ (tune, new); happy i; weak IY0 ɪ; BATH words ɑː; word table for the rest.
 * `word` is the lower-case spelling (several rules read it).
 */
export function ukPhones(word: string, arpa: string[], au = false): string[] {
  const tab = WORDS[word];
  if (tab) {
    const st = arpa.flatMap((p) => (/\d$/.test(p) ? [Number(p.slice(-1))] : []));
    let t = tab.split(" ");
    if (au && !AU_NASAL_BATH.has(word)) t = t.map((x, i) => (x === "ɑː" && /^[nm]$/.test(t[i + 1] ?? "") && arpa.some((p) => p.startsWith("AE")) ? "æ" : x)); // dance
    // liaison (sentence.ts) may have moved the word's last consonants to the next word, or given it the previous word's: keep that
    const vw = (p: string) => /\d$/.test(p), res = ipaToCodes(t, st), lead = (x: string[]) => x.findIndex(vw), trail = (x: string[]) => { let n = 0; while (n < x.length && !vw(x[x.length - 1 - n]!)) n++; return n; };
    if (lead(arpa) >= 0 && lead(res) >= 0) {
      if (trail(arpa) === 0) res.splice(res.length - trail(res)); // what about: the t went over
      if (lead(res) === 0) res.unshift(...arpa.slice(0, lead(arpa))); // the word took the previous word's consonant
      if (res[0] === "Y" && /^(CH|JH|SH|ZH)$/.test(arpa[0] ?? "")) res[0] = arpa[0]!; // got you: the y became ch
    }
    return res;
  }
  const toks = arpa.map((p) => {
    const m = /^([A-Z]+)(\d)?$/.exec(p);
    if (!m?.[1]) throw new Error(`bad phone: ${p}`);
    return { p: m[1], s: m[2] === undefined ? -1 : Number(m[2]) };
  });
  const n = toks.length;
  const out: string[] = [];
  const e = (code: string, s: number) => out.push(code + String(Math.max(s, 0)));
  const P = (i: number) => toks[i]?.p;
  for (let i = 0; i < n; i++) {
    const { p, s } = toks[i] as { p: string; s: number };
    const nxt = P(i + 1);
    const n2 = P(i + 2);
    const nxtV = isV(nxt);
    const rAfter = nxt === "R";
    const rLink = rAfter && isV(n2);
    if (!isV(p)) {
      out.push(p);
      continue;
    }
    switch (p) {
      case "ER":
        if (s === 0) {
          e("AH", 0);
          if (nxtV) out.push("R");
        } else if (nxtV && !(n2 === "NG" || (n2 === "IH" && P(i + 3) === "NG"))) out.push("AH" + String(s), "R");
        else e("ER", s);
        break;
      case "AH":
        e("AH", s);
        break;
      case "AA":
        if (rLink && has(word, "or") && !has(word, "oor")) e("OH", s);
        else if ((rAfter && !isV(n2)) || rLink) e("AA", s);
        else if (has(word, "au|aw") && !word.includes("o")) e("AO", s);
        else if (has(word, "o|wa|qua|wha")) e("OH", s);
        else e("AA", s);
        break;
      case "AO":
        if (rAfter && isV(n2)) e(has(word, "(ory|ore|oar|oor|our)") ? "AO" : "OH", s);
        else if (has(word, "o") && !has(word, "ou|oa|aw|au|al|ough|oo|oi|oy|ow|or|ar") && ["F", "TH", "S", "NG", "G", "N", "K", "D", "T", "M", "L", "B", "Z", "V"].includes(nxt ?? "")) e("OH", s);
        else if (has(word, "^(off|of|cost|loss|lost|long|song|strong|wrong|gone|dog|god|cloth|broth|froth|moth|cross|across|toss|boss|moss|gloss|frost|soft|often|coffee|office|offer|officer|tong|throng|gong|prong|along|belong|among|doll|dolly|golf|salon)")) e("OH", s);
        else e("AO", s);
        break;
      case "AE":
        e(BATH.has(word) && (s === 1 || s === 2) && !(au && (nxt === "N" || nxt === "M") && !AU_NASAL_BATH.has(word)) ? "AA" : "AE", s);
        break;
      case "EH":
        if (rAfter) {
          if (!isV(n2)) e("EA", s);
          else if (has(word, "(air|are|ear|eir|ere|ary|aria|arious|aring|arent|arity)") && !has(word, "rr")) e("EA", s);
          else if (has(word, "ar")) e("AE", s);
          else e("EH", s);
        } else e("EH", s);
        break;
      case "IH":
        if (rAfter) e(!isV(n2) || !has(word, "(ir|yr|rr|ur)") ? "IA" : "IH", s);
        else e("IH", s);
        break;
      case "IY":
        if (rAfter && !isV(n2)) e("IA", s);
        else if (s === 0) {
          if (i === n - 1 || (nxt === "Z" && i + 2 === n)) e("IX", 0);
          else e("IH", 0);
        } else e("IY", s);
        break;
      case "EY":
        e(rAfter && !isV(n2) ? "EA" : "EY", s);
        break;
      case "UH":
        e(rAfter ? "UA" : "UH", s);
        break;
      case "UW": {
        if (rAfter) {
          e("UA", s);
          break;
        }
        const prv = P(i - 1);
        const yod1 = ["T", "D", "N", "TH"].includes(prv ?? "") && s !== -1 && has(word, "u|ew|eu|iew") && !has(word, "oo|ou|ough|o[^a-z]*$|ui|oe|oup|ous|ovo") && !(prv === "N" && has(word, "gnu"));
        const yod2 = ["S", "Z", "L"].includes(prv ?? "") && s === 1 && has(word, "(su|zu|lu)[^a-z]*(e|t|per|it|pr|me|re)") && has(word, "^(sue|suit|super|suitable|assum|presum|consum|resum|resume|sum?ed|lure|luminous|absolute|resolut|issue)");
        if (yod1 || yod2) out.push("Y");
        e("UW", s);
        break;
      }
      default:
        e(p, s); // OW AY AW OY keep their code (OW is əʊ in British)
    }
  }
  // r that is neither before a vowel: gone (car, hurt)
  const res: string[] = [];
  out.forEach((c, j) => {
    if (c === "R" && res.length && /\d$/.test(res[res.length - 1] ?? "") && !/\d$/.test(out[j + 1] ?? "")) return;
    res.push(c);
  });
  return res;
}

/**
 * Casual British speech on the phones above: t is a glottal stop (Q) after a vowel before a consonant or at the end of a word (hot ホッ),
 * tj dj before uː are tʃ dʒ (tune チューン). (t before a syllabic n is done in casualT.) glottal "final": only a word-final t is a glottal
 * stop (Australian, au.ts: got ガッ; water keeps its flap).
 */
export function ukCasual(a: string[], glottal: boolean | "final" = true): string[] {
  const out: string[] = [];
  for (let i = 0; i < a.length; i++) {
    const c = a[i] as string;
    const nx = a[i + 1];
    if ((c === "T" || c === "D") && nx === "Y" && /^UW\d/.test(a[i + 2] ?? "")) {
      out.push(c === "T" ? "CH" : "JH");
      i++;
      continue;
    }
    if (glottal && c === "T" && /\d$/.test(out[out.length - 1] ?? "") && (glottal === "final" ? nx === undefined : !/\d$/.test(nx ?? "") && nx !== "Y" && nx !== "R")) {
      out.push("Q");
      continue;
    }
    out.push(c);
  }
  return out;
}
