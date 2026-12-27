// Scores the homograph rules against labelled tasks.
// usage: node eval/score.ts [eval/dev | eval/test]   (MISSES=1 lists the misses)
import { readFileSync, readdirSync } from "node:fs";
import { chooseSense, tokenize } from "../src/disambiguate.ts";
import { HOMOGRAPHS } from "../src/homographs.ts";

const dir = process.argv[2] ?? "eval/dev";
const files = readdirSync(dir).filter((f) => /^labels-.*\.json$/.test(f)).map((f) => `${dir}/${f}`);
const tasks = new Map<string, { word: string; sentence: string }>();
for (const t of JSON.parse(readFileSync(`${dir}/tasks.json`, "utf8"))) tasks.set(t.id, t);
const per = new Map<string, { ok: number; n: number; base: number }>();
const misses: string[] = [];
for (const f of files)
  for (const { id, label } of JSON.parse(readFileSync(f, "utf8"))) {
    const t = tasks.get(id);
    if (!t || label === "unclear") continue;
    const words = tokenize(t.sentence);
    const i = words.findIndex((w) => w.toLowerCase() === t.word);
    if (i < 0) continue;
    const got = chooseSense(words, i);
    const s = per.get(t.word) ?? { ok: 0, n: 0, base: 0 };
    s.n++; if (got === label) s.ok++; else misses.push(`${t.word}\t${label}\t${got}\t${t.sentence}`);
    if (label === HOMOGRAPHS[t.word][0].id) s.base++;
    per.set(t.word, s);
  }
let ok = 0, n = 0, base = 0;
for (const [w, s] of per) { ok += s.ok; n += s.n; base += s.base; }
console.log(`all\t${ok}/${n}\t${(100 * ok / n).toFixed(1)}%\t(always first sense: ${(100 * base / n).toFixed(1)}%)`);
for (const [w, s] of [...per].sort((a, b) => a[1].ok / a[1].n - b[1].ok / b[1].n))
  if (s.ok < s.n) console.log(`${w}\t${s.ok}/${s.n}\tbase ${s.base}/${s.n}`);
if (process.env.MISSES) console.log(misses.join("\n"));
