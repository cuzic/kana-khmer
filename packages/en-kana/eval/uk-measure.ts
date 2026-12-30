// Measures the British rules (src/uk.ts) against a British pronunciation dictionary, by sound and by kana.
//   node eval/uk-measure.ts <britfone.csv|mfa-uk.dict> <britfone|mfa> <cmudict.dict> <en_full.txt (FrequencyWords)> [--proto-g]
// The yardstick data (Britfone, MIT; MFA English UK, CC BY 4.0) and the frequency list (FrequencyWords, CC BY-SA 4.0) are not in the repo.
// Sound: phone strings compared as written (strict) and with ɪ=ə, i=iː, diphthongs split, tj=tʃ (loose). Kana: the produced and the true phones go through
// the same wordKana (accent uk) and the kana strings are compared. Produced = the first CMUdict reading; true = the closest of the dictionary's variants.
// Each number is: share of words exactly right / edit distance over the true length, unweighted, weighted by subtitle frequency, and for the 5000 most frequent.
// --proto-g reproduces the prototype's slip (it wrote g, the yardstick ɡ) so the sound numbers can be compared with the prototype's.
import { readFileSync } from "node:fs";
import { ipaToCodes, ukPhones, wordKana } from "../src/index.ts";

const [goldPath = "", kind = "", cmuPath = "", freqPath = "", ...flags] = process.argv.slice(2);
const protoG = flags.includes("--proto-g");

const MFA_MAP: Record<string, string[]> = {
  ej: ["eɪ"], aj: ["aɪ"], aw: ["aʊ"], əw: ["əʊ"], ɔj: ["ɔɪ"], "ʉː": ["uː"], ʉ: ["uː"], "ɒː": ["ɔː"], ɫ: ["l"], ʎ: ["l"], ɲ: ["n"], c: ["k"], ɟ: ["ɡ"], ç: ["h"],
  a: ["æ"], ɑ: ["ɑː"], ɜ: ["ɜː"], "ɛː": ["ɛə"], "ɫ̩": ["ə", "l"], "n̩": ["ə", "n"], "m̩": ["ə", "m"], g: ["ɡ"], ɐ: ["ʌ"], "t̪": ["t"], "d̪": ["d"], e: ["ɛ"],
};
function normGold(toks: string[], src: string): string[] | null {
  const out: string[] = [];
  for (let p of toks) {
    p = p.replace(/[ˈˌ]/g, "");
    if (!p) continue;
    if (src === "mfa") {
      p = p.replace(/[ʰʲʷ]$/, "");
      if (p === "spn") return null;
    }
    for (let q of MFA_MAP[p] ?? [p]) {
      if (q === "ɐ") q = "ʌ";
      if (q === "g") q = "ɡ";
      out.push(q);
    }
  }
  return out;
}
const gold = new Map<string, string[][]>();
for (const line of readFileSync(goldPath, "utf8").split("\n")) {
  if (!line) continue;
  let w: string, ph: string[];
  if (kind === "mfa") {
    const parts = line.split("\t");
    w = (parts[0] ?? "").toLowerCase();
    ph = (parts.at(-1) ?? "").split(" ");
  } else {
    const i = line.indexOf(",");
    w = line.slice(0, i).replace(/\(\d+\)$/, "").toLowerCase();
    ph = line.slice(i + 1).split(" ");
  }
  if (!/^[a-z']+$/.test(w) || w.startsWith("'")) continue;
  const g = normGold(ph, kind);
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
  let o = toks.flatMap((t) => (split[t] ?? [t]).map((q) => ({ ɪ: "ə", i: "iː" })[q] ?? q));
  o = o.filter((q, i) => !(q === "ə" && o[i - 1] === "ə"));
  const r: string[] = [];
  for (let i = 0; i < o.length; i++) {
    if ((o[i] === "t" || o[i] === "d") && o[i + 1] === "j") (r.push(o[i] === "t" ? "tʃ" : "dʒ"), i++);
    else r.push(o[i] as string);
  }
  return r;
};
// phone code -> the IPA token the yardsticks use
const CODE_IPA: Record<string, string> = {
  IY: "iː", IH: "ɪ", EY: "eɪ", EH: "ɛ", AE: "æ", AA: "ɑː", OH: "ɒ", AO: "ɔː", OW: "əʊ", UH: "ʊ", UW: "uː", ER: "ɜː", AY: "aɪ", AW: "aʊ", OY: "ɔɪ", IA: "ɪə", EA: "ɛə", UA: "ʊə", IX: "i",
  P: "p", B: "b", T: "t", D: "d", K: "k", G: protoG ? "g" : "ɡ", F: "f", V: "v", TH: "θ", DH: "ð", S: "s", Z: "z", SH: "ʃ", ZH: "ʒ", CH: "tʃ", JH: "dʒ", HH: "h", M: "m", N: "n", NG: "ŋ", L: "l", R: "ɹ", W: "w", Y: "j", Q: "ʔ",
};
const codeIpa = (c: string) => (c.startsWith("AH") ? (c.endsWith("0") ? "ə" : "ʌ") : (CODE_IPA[c.replace(/\d$/, "")] ?? c));
const kanaOf = (codes: string[]) => wordKana(codes, { accent: "uk", raw: true }).simple;

type Row = [number, number, number, number, number, number]; // sound d,len ; loose d,len ; kana d,len
const res = new Map<string, Row>();
for (const [w, gs] of [...gold].sort()) {
  const arpa = cmu.get(w);
  if (!arpa) continue;
  try {
    const codes = ukPhones(w, arpa);
    const prod = codes.map(codeIpa);
    const pk = [...kanaOf(codes)];
    let s: [number, number] | undefined, l: [number, number] | undefined, k: [number, number] | undefined;
    const lp = loose(prod);
    for (const g of gs) {
      const d = lev(prod, g);
      if (!s || d < s[0] || (d === s[0] && g.length < s[1])) s = [d, g.length];
      const lg = loose(g);
      const dl = lev(lp, lg);
      if (!l || dl < l[0] || (dl === l[0] && lg.length < l[1])) l = [dl, lg.length];
      try {
        const gk = [...kanaOf(ipaToCodes(g))];
        const dk = lev(pk, gk);
        if (!k || dk < k[0] || (dk === k[0] && gk.length < k[1])) k = [dk, gk.length];
      } catch {}
    }
    if (s && l && k) res.set(w, [...s, ...l, ...k] as Row);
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
const top = [...fw].sort((a, b) => (freq.get(b) as number) - (freq.get(a) as number)).slice(0, 5000);
console.log(`${kind}: ${res.size} words, ${fw.length} with frequency   (sound | loose | kana: exact% / error%)`);
for (const [name, sel, wt] of [["unweighted", ws, () => 1], ["weighted  ", fw, (w: string) => freq.get(w) as number], ["top 5000  ", top, () => 1]] as const)
  console.log(name, agg([...sel], wt).join(" | "));
