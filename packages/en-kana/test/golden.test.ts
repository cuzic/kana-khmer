// golden.json was produced by the Python prototype the rules were designed with, then regenerated
// for the 2026-12 lite notation and archaic yi/ye/wu (the detailed notation otherwise unchanged).
// Sentences: Tatoeba (CC BY 2.0 FR) plus a few written for the design doc; none contains a homograph.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import golden from "./golden.json" with { type: "json" };
import { annotate, parseCmudict, wordKana } from "../src/index.ts";

describe("wordKana matches the prototype", () => {
  it.each(golden.words.map((g) => [g.word, g] as const))("%s", (_, g) => {
    const k = wordKana(g.arpa.split(" "));
    expect([k.full, k.lite]).toEqual([g.full, g.lite]);
    expect(k.syllables.map((s) => [s.kana, s.stress])).toEqual(g.sylls);
  });
});

describe("annotate matches the prototype", () => {
  const dict = parseCmudict(readFileSync(new URL("../data/cmudict.dict", import.meta.url), "utf8"));
  it.each(golden.sentences.map((g) => [g.sentence, g] as const))("%s", (_, g) => {
    const got = annotate(g.sentence, dict);
    got.forEach((w, i) => {
      const want = g.words[i];
      expect(w.text).toBe(want?.word);
      expect(w.syllables?.map((s) => [s.kana, s.level]) ?? null).toEqual(want?.syllables);
      expect(w.prep).toBe(want?.prep);
    });
  });
});
