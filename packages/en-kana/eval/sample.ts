// Picks sentences containing each homograph from Tatoeba (CC BY 2.0 FR) for labelling.
// usage: node eval/sample.ts <eng_sentences.tsv> [seed] [exclude-tasks.json] > eval/tasks.json
import { existsSync, readFileSync } from "node:fs";
import { HOMOGRAPHS } from "../src/homographs.ts";

const PER_WORD = 12;
const lines = readFileSync(process.argv[2], "utf8").split("\n");
const seed = process.argv[3] ?? "";
const exclude = new Set<number>(existsSync(process.argv[4] ?? "") ? JSON.parse(readFileSync(process.argv[4], "utf8")).map((t: { tatoeba: number }) => t.tatoeba) : []);
const hash = (s: string) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const tasks = [];
for (const [word, senses] of Object.entries(HOMOGRAPHS)) {
  const re = new RegExp(`(^|[^A-Za-z'])${word}([^A-Za-z']|$)`, "i");
  const hits = lines
    .map((l) => l.split("\t"))
    .filter((c) => c.length === 3 && c[2].length <= 120 && re.test(c[2]) && !exclude.has(Number(c[0])))
    .sort((a, b) => hash(seed + word + a[0]) - hash(seed + word + b[0]))
    .slice(0, PER_WORD);
  for (const [tid, , text] of hits)
    tasks.push({ id: `${word}-${tid}`, word, tatoeba: Number(tid), sentence: text, options: senses.map(({ id, gloss }) => ({ id, gloss })) });
}
console.log(JSON.stringify(tasks, null, 1));
