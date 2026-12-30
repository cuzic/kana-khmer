// The simple notation (`simple`): Sanseido-style kana where the sound allows, the sound where it does not.
//   l th dh f: hiragana (ら す ず ふ); r: katakana (ラ). No vowel after the consonant: small kana (ㇰ ㇳ ㇷ゚ ㇲ ㇱ ㇺ, voiced with U+3099).
//   th dh f with no vowel: PRIVATE-USE glyphs in kana-multi.woff2 (U+E100 small す, U+E101 small ず, U+E102 small ふ).
//   Dark / syllabic l: ゥ (little りラゥ: the t flaps to ラ). æ: ケァ. r-colour: 〜. ng: ン゚ (g silent) or ン (before g / k).
import { expect, it } from "vitest";
import { annotate, casualT, plainHiragana, wordKana } from "../src/index.ts";

const simple = (arpa: string) => wordKana(arpa.split(" ")).simple;

it.each([
  ["S IH1 NG ER0", "スィカ゚〜"], // singer
  ["F IH1 NG G ER0", "ふィンガ〜"], // finger
  ["S IH1 NG", "スィン゚"], // sing
  ["L AO1 NG G ER0", "ろーンガ〜"], // longer
  ["TH IH1 NG K", "すィンㇰ"], // think
  ["HH AE1 NG ER0", "ヘァカ゚〜"], // hanger
  ["AE1 NG G ER0", "エァンガ〜"], // anger
  ["K AE1 T", "ケァㇳ"], // cat
  ["K AH1 T", "カㇳ"], // cut
  ["K AA1 T", "カーㇳ"], // cot
  ["L AY1 T", "らイㇳ"], // light
  ["R AY1 T", "ライㇳ"], // right
  ["DH IH1 S", "ずィㇲ"], // this
  ["B AE1 TH", "ベァ\uE100"], // bath
  ["B EY1 DH", "ベイ\uE101"], // bathe
  ["V EH1 R IY0", "ヴェリ"], // very
  ["F AY1 N", "ふァイン"], // fine
  ["L IH1 T AH0 L", "りラゥ"], // little
  ["W ER1 L D", "ワ〜ゥㇳ゙"], // world
  ["B ER1 D", "バ〜ㇳ゙"], // bird
  ["S T R IY1 T", "ㇲㇳリーㇳ"], // street
  ["F UW1 D", "ふーㇳ゙"], // food
  ["L UH1 K", "るㇰ"], // look
  ["B AA1 T AH0 L", "バーラゥ"], // bottle
  ["P IY1 P AH0 L", "ピーパゥ"], // people
  ["F IY1 L", "ふィーゥ"], // feel
  ["F AA1 DH ER0", "ふァーざ〜"], // father
  ["TH R IY1", "\uE100リー"], // three
  ["F R IY1", "\uE102リー"], // free
  ["TH IH1 NG", "すィン゚"], // thing
  ["TH IH1 NG Z", "すィン゚ㇲ゙"], // things
  ["S IH1 NG K", "スィンㇰ"], // sink
  ["OW1 L D", "オウゥㇳ゙"], // old
  ["K AA1 R", "カ〜"], // car
  ["HH AA1 R T", "ハ〜ㇳ"], // heart
  ["G ER1 L", "ガ〜ゥ"], // girl
  ["L AH1 V", "らゥ゙"], // love
  ["W AO1 T ER0", "ウォーラ〜"], // water
  ["B EH1 T ER0", "ベラ〜"], // better
  ["B AH1 T AH0 N", "バタン"], // button
  ["TH AE1 NG K", "せァンㇰ"], // thank
  ["W IH1 DH", "ウィ\uE101"], // with
])("%s -> %s", (arpa, want) => expect(simple(arpa)).toBe(want));

it("no vowel quality, aspiration or l / th bars; the lite and full notations are unchanged", () => {
  const k = wordKana("L AY1 T".split(" "));
  expect([k.full, k.lite, k.simple]).toEqual(["ラˡイㇳ", "ラ\u030Dイㇳ", "らイㇳ"]);
});

it("the small hiragana are private-use code points, and plainHiragana maps them to full-size hiragana", () => {
  const bath = simple("B AE1 TH");
  expect([...bath].at(-1)?.codePointAt(0)).toBe(0xe100); // small す
  expect(plainHiragana(bath)).toBe("ベァす");
  expect(plainHiragana(simple("B EY1 DH"))).toBe("ベイず");
  expect(plainHiragana(simple("F R IY1"))).toBe("ふリー");
});

it("annotate carries simple per syllable (weak words keep it too)", () => {
  const w = annotate("the bath", new Map([["bath", ["B", "AE1", "TH"]], ["the", ["DH", "AH0"]]]));
  expect(w.map((x) => x.syllables?.map((s) => s.simple).join(""))).toEqual(["ざ", "ベァ\uE100"]);
});

it("tr and dr are not affricated: tree ㇳリー, dress ㇳ゙レㇲ", () => {
  expect(simple("T R IY1")).toBe("ㇳリー");
  expect(simple("D R EH1 S")).toBe("ㇳ゙レㇲ");
});

// `long`: [from, to) in code points of the syllable's `simple`: the last character that stands for the vowel (the ー of a long vowel, the
// イ / ウ of a diphthong, the 〜 of an r-coloured vowel, else the vowel kana), when a voiced consonant (b d g v ð z ʒ dʒ) follows in the syllable.
const longOf = (arpa: string) => wordKana(arpa.split(" ")).syllables.map((s) => { const c = [...s.simple]; return s.long ? c.slice(s.long[0], s.long[1]).join("") : null; });
it.each([
  ["B AE1 D", "ァ"], // bad ベ[ァ]ㇳ゙
  ["B AE1 T", null], // bat
  ["B EH1 D", "ベ"], // bed
  ["B EH1 T", null], // bet
  ["HH IH1 Z", "ヒ"], // his
  ["HH IH1 S", null], // hiss
  ["L AH1 V", "ら"], // love
  ["B AE1 G", "ァ"], // bag
  ["D AO1 G", "ー"], // dog ド[ー]ㇰ゙
  ["D AA1 K", null], // dock
  ["L IY1 V", "ー"], // leave り[ー]ゥ゙
  ["L IY1 F", null], // leaf
  ["S IY1 D", "ー"], // seed
  ["S IY1 T", null], // seat
  ["R AY1 D", "イ"], // ride ラ[イ]ㇳ゙
  ["R AY1 T", null], // write
  ["M EY1 D", "イ"], // made
  ["M EY1 T", null], // mate
  ["L AW1 D", "ウ"], // loud
  ["L AW1 T", null], // lout
  ["K AA1 R D", "〜"], // card カ[〜]ㇳ゙
  ["K AA1 R T", null], // cart
  ["B ER1 D", "〜"], // bird
  ["F UW1 D", "ー"], // food
  ["B IH1 N", null], // bin: m n ng l do not lengthen (ン ゥ are kana of their own)
  ["B IH1 L", null], // bill
  ["K AH1 T ER0", null], // no voiced coda
  ["AH0 B AW1 T", null], // unstressed
])("long: %s -> %s", (arpa, want) => expect(longOf(arpa)[0]).toBe(want));

it("the string is the same with or without a stretch (text-only users just see no mark)", () => {
  expect(simple("B AE1 D")).toBe("ベァㇳ゙");
  expect(simple("B EH1 D")).toBe("ベㇳ゙");
});

// casual t (opt-in): n + t drops before an unstressed vowel; t before a syllabic n is a glottal stop (ッ)
const casual = (arpa: string) => wordKana(arpa.split(" "), { casualT: true }).simple;
it.each([
  ["T W EH1 N T IY0", "ㇳウェンティ", "ㇳウェニ"], // twenty
  ["S EH1 N T ER0", "センタ〜", "セナ〜"], // center
  ["IH1 N T ER0 N EH2 T", "インタ〜ネㇳ", "イナ〜ネㇳ"], // internet
  ["P L EH1 N T IY0", "ㇷ゚れンティ", "ㇷ゚れニ"], // plenty
  ["B AH1 T AH0 N", "バタン", "バッン"], // button
  ["R IH1 T AH0 N", "リタン", "リッン"], // written
  ["M AW1 N T AH0 N", "マウンタン", "マウッン"], // mountain (the n goes too)
  ["W AO1 N T IH0 D", "ウォーンティㇳ゙", "ウォーンティㇳ゙"], // wanted keeps its t (-nted)
  ["K AH1 N T R IY0", "カンㇳリ", "カンチュィ"], // country: tr is affricated
  ["W EH1 N T", "ウェンㇳ", "ウェンㇳ"], // went: no vowel after
  ["B IH1 T", "ビㇳ", "ビㇳ"],
])("casual t %s: %s -> %s", (arpa, off, on) => {
  expect(simple(arpa)).toBe(off);
  expect(casual(arpa)).toBe(on);
});
// casual t also affricates tr dr: チュ / ヂュ and a small glide for the vowel; off: ㇳリ ㇳ゙リ as before
it.each([
  ["T R IY1", "ㇳリー", "チュィー"], // tree
  ["T R UW1", "ㇳルー", "チュー"], // true
  ["T R EY1 N", "ㇳレイン", "チュェイン"], // train
  ["D R IY1 M", "ㇳ゙リーㇺ", "ヂュィーㇺ"], // dream
  ["D R AY1 V", "ㇳ゙ライゥ゙", "ヂュァイゥ゙"], // drive
  ["S T R IY1 T", "ㇲㇳリーㇳ", "ㇲチュィーㇳ"], // street
  ["K AH1 N T R IY0", "カンㇳリ", "カンチュィ"], // country
  ["T R AH1 K", "ㇳラㇰ", "チュァㇰ"], // truck
  ["T R AE1 P", "ㇳレァㇷ゚", "チュェァㇷ゚"], // trap
  ["D R AO1", "ㇳ゙ロー", "ヂュォー"], // draw
])("tr dr %s: off %s, on %s", (arpa, off, on) => {
  expect(simple(arpa)).toBe(off);
  expect(casual(arpa)).toBe(on);
});
it("casual tr is tʃr in the IPA too", () => {
  expect(wordKana("T R IY1".split(" "), { casualT: true }).syllables[0]?.ipa).toBe("tʃri");
  expect(wordKana("T R IY1".split(" ")).syllables[0]?.ipa).toBe("tri");
});

it("casualT works on ARPAbet and reaches the IPA", () => {
  expect(casualT("B AH1 T AH0 N".split(" "))).toEqual(["B", "AH1", "Q", "N"]);
  expect(wordKana("B AH1 T AH0 N".split(" "), { casualT: true }).syllables.map((s) => s.ipa)).toEqual(["bʌʔn"]);
});
it("annotate passes casualT and keeps no stress mark in simple", () => {
  const d = new Map([["button", ["B", "AH1", "T", "AH0", "N"]]]);
  expect(annotate("button", d)[0]?.syllables?.map((s) => s.simple).join("")).toBe("バタン");
  expect(annotate("button", d, { casualT: true })[0]?.syllables?.map((s) => s.simple).join("")).toBe("バッン");
});
