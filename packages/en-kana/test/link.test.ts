// Liaison (annotate with { link: true }): consonant + vowel, t flap across words, linking r, y / w glides, t d s z + y.
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { annotate, parseCmudict } from "../src/index.ts";

const dict = parseCmudict(readFileSync(new URL("../data/cmudict.dict", import.meta.url), "utf8"));
const lite = (line: string) =>
  annotate(line, dict, { link: true }).map((w) => (w.syllables?.map((s) => s.lite).join("") ?? "") + (w.link ? "‿" : "")).join(" ");

it.each([
  ["Check it out.", "チェ‿ キ‿ ラウㇳ"], // consonant + vowel, then t flaps across the words
  ["Get up", "ゲ‿ ラㇷ゚"], // flap before a stressed vowel too
  ["far away", "ファ〜‿ ラウェイ"], // linking r: far keeps its r colour
  ["I am here", "アイ‿ ヤㇺ ヒ〜"], // y glide
  ["go on", "ゴウ‿ ワーン"], // w glide
  ["did you", "ディ‿ ジャ"], // d + y
  ["the end", "ズ\u0335ィ‿ \u{1B121}ンㇳ\u3099"], // "the" before a vowel is ði, then a y glide
])("%s", (line, want) => expect(lite(line)).toBe(want));

it("no liaison across punctuation or without the option", () => {
  expect(lite("Get, up")).toBe("ゲㇳ アㇷ゚");
  expect(annotate("an apple", dict).some((w) => w.link)).toBe(false);
});
