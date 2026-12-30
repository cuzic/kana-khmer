// Measures the Australian (src/au.ts) or Indian (src/in.ts) rules against a pronunciation list, by sound and by kana, as uk-measure.ts does for British.
//   node eval/accent-measure.ts au <au_gold.tsv> <cmudict.dict> <en_full.txt (FrequencyWords)>
//   node eval/accent-measure.ts in <english_india_mfa.dict> <cmudict.dict> <en_full.txt>
// au: the yardstick is Wiktionary's AU-labelled transcriptions (CC BY-SA 4.0, not in the repo), one "word<TAB>phones" line per reading, with the
//   phones already normalised by lexical set to the HCE symbols en-kana writes (FACE æɪ, GOAT əʉ, START ɐː ...; RP-style eɪ ɑː əʊ map to them).
// in: MFA English (India) v3.1.0 (CC BY 4.0, not in the repo); its allophones are folded (ʈʲ ʈ, ʎ l, ɲ n, c k, ɟ ɡ, mʲ m ...; but before ʉː they are
//   C + j: few fʲʉː is fjuː; a labialised kʷ is k + ʋ) and its symbols mapped to
//   en-kana's (a æ, ɒː ɔː, ɛː ɛə, ʉː uː, aj aɪ, aw aʊ; ɹ and ɾ are both the tap ɾ, w is ʋ).
// Sound: phone strings compared as normalised (strict) and with ɪ=ə, i=iː, ʌ=ɐ=ə, centring diphthongs split, tj=tʃ (loose). Kana: the produced and the
// true phones go through the same wordKana (the accent's) and the kana strings are compared. Produced = the first CMUdict reading; true = the closest
// of the list's readings. Each number: share of words exactly right / edit distance over the true length; unweighted, weighted by subtitle frequency,
// the 5000 most frequent. MISSES=n prints the n most frequent words whose kana differ; PAIRS=1 the commonest phone substitutions.
import { readFileSync } from "node:fs";
import { type Accent, auPhones, inPhones, phoneIpa, wordKana } from "../src/index.ts";

const [acc = "", goldPath = "", cmuPath = "", freqPath = ""] = process.argv.slice(2) as [Accent, string, string, string];
if (acc !== "au" && acc !== "in") throw new Error("accent: au or in");
const phones = acc === "au" ? auPhones : inPhones;

const MFA_IN: Record<string, string> = {
  a: "æ", "ɒː": "ɔː", "ɛː": "ɛə", "ʉː": "uː", ʉ: "uː", "aː": "ɑː", ɑ: "ɑː", ɜ: "ɜː", aj: "aɪ", aw: "aʊ", ɔj: "ɔɪ", ç: "h", ɹ: "ɾ", w: "ʋ",
  c: "k", ɟ: "ɡ", ʎ: "l", ɲ: "n", ɱ: "m", ʔ: "ʈ", g: "ɡ", t: "ʈ", d: "ɖ", v: "ʋ",
};
function norm(toks: string[]): string[] | null {
  const out: string[] = [];
  toks.forEach((p0, i) => {
    let p = p0;
    if (!p) return;
    if (acc === "in") {
      // MFA writes C + j before uː as a palatal(ised) C (few fʲʉː, new ɲʉː, student sʈʲʉː) and C + w as a labialised one (quite kʷajʈ)
      const pal = /ʲ$|^[ɲʎcɟ]$/.test(p) && /^ʉ/.test(toks[i + 1] ?? "");
      const lab = p.endsWith("ʷ");
      p = p.replace(/[ʲʷ]$/, "");
      out.push(MFA_IN[p] ?? p);
      if (pal) out.push("j");
      if (lab) out.push("ʋ");
      return;
    }
    out.push(p === "ɹ" ? "r" : p);
  });
  return toks.includes("spn") ? null : out;
}
const gold = new Map<string, string[][]>();
for (const line of readFileSync(goldPath, "utf8").split("\n")) {
  if (!line) continue;
  const parts = line.split("\t");
  const w = (parts[0] ?? "").toLowerCase();
  if (!/^[a-z']+$/.test(w) || w.startsWith("'")) continue;
  const g = norm((parts.at(-1) ?? "").split(" "));
  if (!g) continue;
  const l = gold.get(w) ?? [];
  if (!l.some((x) => x.join(" ") === g.join(" "))) l.push(g);
  gold.set(w, l);
}
const cmu = new Map<string, string[]>();
for (const line of readFileSync(cmuPath, "utf8").split("\n")) {
  const [w0, ...ph] = (line.split("#")[0] ?? "").trim().split(/\s+/);
  const w = (w0 ?? "").replace(/\(\d+\)$/, "").toLowerCase();
  if (w && ph.length && /^[a-z']+$/.test(w) && !cmu.has(w)) cmu.set(w, ph);
}
const freq = new Map<string, number>();
for (const line of readFileSync(freqPath, "utf8").split("\n")) {
  const [w, c] = line.split(" ");
  if (w && c && !freq.has(w)) freq.set(w, Number(c));
}

// code <-> the accent's IPA token (as phoneIpa writes it); the true phones go back to codes through it, to be written as kana
const CODES = "IY IH EY EH AE AA OH AO OW UH UW ER AY AW OY IA EA UA IX".split(" ");
const toCode = new Map<string, string>();
for (const c of "P B T D K G F V TH DH S Z SH ZH CH JH HH M N NG L R W Y Q".split(" ")) if (!toCode.has(phoneIpa(c, acc))) toCode.set(phoneIpa(c, acc), c);
for (const v of CODES) toCode.set(phoneIpa(v + "1", acc), v + "1");
toCode.set(phoneIpa("AH1", acc), "AH1");
toCode.set("ə", "AH0");
toCode.set("r", "R");
const codeIpa = (c: string) => (c === "R" && acc === "au" ? "r" : phoneIpa(c, acc));
const goldCodes = (g: string[]) =>
  g.map((t) => {
    const c = toCode.get(t);
    if (!c) throw new Error(`no code for ${t}`);
    return c;
  });

const lev = (a: string[], b: string[]) => {
  const dp = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0] as number;
    dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const t = dp[j] as number;
      dp[j] = Math.min(t + 1, (dp[j - 1] as number) + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = t;
    }
  }
  return dp[b.length] as number;
};
const loose = (toks: string[]) => {
  const split: Record<string, string[]> = { ɪə: ["ɪ", "ə"], ɛə: ["ɛ", "ə"], ʊə: ["ʊ", "ə"] };
  let o = toks.flatMap((t) => (split[t] ?? [t]).map((q) => ({ ɪ: "ə", i: "iː", ʌ: "ə", ɐ: "ə" })[q] ?? q));
  o = o.filter((q, i) => !(q === "ə" && o[i - 1] === "ə"));
  const r: string[] = [];
  for (let i = 0; i < o.length; i++) {
    const t = o[i] as string;
    if (/^[tdʈɖ]$/.test(t) && o[i + 1] === "j") (r.push(/[tʈ]/.test(t) ? "tʃ" : "dʒ"), i++);
    else r.push(t);
  }
  return r;
};
const kanaOf = (codes: string[]) => wordKana(codes, { accent: acc, raw: true }).simple;

type Row = [number, number, number, number, number, number]; // sound d,len ; loose d,len ; kana d,len
const res = new Map<string, Row>();
const shown = new Map<string, [string, string, string, string]>(); // word -> produced phones, true phones, produced kana, true kana
const pairs = new Map<string, number>();
for (const [w, gs] of [...gold].sort()) {
  const arpa = cmu.get(w);
  if (!arpa) continue;
  try {
    const codes = phones(w, arpa);
    const prod = codes.map(codeIpa);
    const pk = [...kanaOf(codes)];
    let s: [number, number] | undefined, l: [number, number] | undefined, k: [number, number] | undefined, best: string[] = [], bk = "";
    const lp = loose(prod);
    for (const g of gs) {
      const d = lev(prod, g);
      if (!s || d < s[0] || (d === s[0] && g.length < s[1])) (s = [d, g.length]), (best = g);
      const lg = loose(g);
      const dl = lev(lp, lg);
      if (!l || dl < l[0] || (dl === l[0] && lg.length < l[1])) l = [dl, lg.length];
      try {
        const gk = [...kanaOf(goldCodes(g))];
        const dk = lev(pk, gk);
        if (!k || dk < k[0] || (dk === k[0] && gk.length < k[1])) (k = [dk, gk.length]), (bk = gk.join(""));
      } catch {}
    }
    if (s && l && k) {
      res.set(w, [...s, ...l, ...k] as Row);
      shown.set(w, [prod.join(" "), best.join(" "), pk.join(""), bk]);
      if (prod.length === best.length) prod.forEach((p, i) => p !== best[i] && pairs.set(`${p}>${best[i]}`, (pairs.get(`${p}>${best[i]}`) ?? 0) + 1));
    }
  } catch {}
}
const agg = (sel: string[], wt: (w: string) => number) => {
  const tot = sel.reduce((a, w) => a + wt(w), 0) || 1;
  return [0, 2, 4].map((di) => {
    const ex = sel.reduce((a, w) => a + ((res.get(w) as Row)[di] === 0 ? wt(w) : 0), 0) / tot;
    const num = sel.reduce((a, w) => a + wt(w) * (res.get(w) as Row)[di]!, 0);
    const den = sel.reduce((a, w) => a + wt(w) * (res.get(w) as Row)[di + 1]!, 0) || 1;
    return `${(100 * ex).toFixed(1).padStart(5)}/${((100 * num) / den).toFixed(1).padStart(5)}`;
  });
};
const ws = [...res.keys()];
const fw = ws.filter((w) => freq.has(w));
const byFreq = [...fw].sort((a, b) => (freq.get(b) as number) - (freq.get(a) as number));
const top = byFreq.slice(0, 5000);
console.log(`${acc}: ${res.size} words, ${fw.length} with frequency   (sound | loose | kana: exact% / error%)`);
for (const [name, sel, wt] of [["unweighted", ws, () => 1], ["weighted  ", fw, (w: string) => freq.get(w) as number], ["top 5000  ", top, () => 1]] as const)
  console.log(name, agg([...sel], wt).join(" | "));
const nMiss = Number(process.env.MISSES ?? 0);
if (nMiss) for (const w of byFreq.filter((w) => (res.get(w) as Row)[4] > 0).slice(0, nMiss)) console.log(w, "|", ...(shown.get(w) ?? []).join(" | "));
if (process.env.PAIRS) console.log([...pairs].sort((a, b) => b[1] - a[1]).slice(0, 40).map(([p, n]) => `${p} ${n}`).join(", "));
