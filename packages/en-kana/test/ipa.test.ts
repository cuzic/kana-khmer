import { test } from "vitest";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { annotate, parseCmudict } from "../src/index.ts";

const dict = parseCmudict(readFileSync(new URL("../data/cmudict.dict", import.meta.url), "utf8"));
const ipa = (line: string, link = false) => annotate(line, dict, { link }).map((w) => w.syllables?.map((s) => s.ipa).join(".")).join(" ");

test("IPA per syllable: General American, broad, reduced vowels and r as said", () => {
  assert.equal(ipa("water"), "wɔ.ɾɚ");
  assert.equal(ipa("station"), "steɪ.ʃən");
  assert.equal(ipa("car"), "kɑr");
  assert.equal(ipa("thinking"), "θɪŋ.kɪŋ");
  assert.equal(ipa("I'm going to the station"), "aɪm goʊ.ɪŋ tə ðə steɪ.ʃən");
});

test("IPA follows liaison", () => {
  assert.equal(ipa("get out", true), "gɛ ɾaʊt");
});
