// Australian (accent 'au') and Indian (accent 'in') English: the phones (au.ts, in.ts on top of uk.ts), then kana, IPA, retroflex marks, stretch and casual t.
import { describe, expect, it } from "vitest";
import { annotate, auPhones, inPhones, parseCmudict, phoneIpa, plainHiragana } from "../src/index.ts";

const D = parseCmudict(`
what W AH1 T
about AH0 B AW1 T
day D EY1
go G OW1
now N AW1
price P R AY1 S
dance D AE1 N S
plant P L AE1 N T
bath B AE1 TH
can't K AE1 N T
water W AO1 T ER0
better B EH1 T ER0
tune T UW1 N
very V EH1 R IY0
wet W EH1 T
three TH R IY1
think TH IH1 NG K
hair HH EH1 R
happy HH AE1 P IY0
wanted W AO1 N T IH0 D
going G OW1 IH0 NG
feel F IY1 L
dead D EH1 D
promise P R AA1 M AH0 S
village V IH1 L AH0 JH
lemon L EH1 M AH0 N
the DH AH0
`);
type O = { casualT?: boolean; link?: boolean };
const say = (acc: "au" | "in" | "uk", line: string, o: O = {}) => annotate(line, D, { accent: acc, ...o });
const kana = (acc: "au" | "in", w: string, o: O = {}) => plainHiragana(say(acc, w, o)[0]?.syllables?.map((s) => s.simple).join("") ?? "");
const ipa = (acc: "au" | "in", w: string, o: O = {}) => say(acc, w, o)[0]?.syllables?.map((s) => s.ipa).join(".");

describe("Australian", () => {
  it.each([
    ["day", "デァイ", "dæɪ"], ["go", "ガウ", "gəʉ"], ["now", "ナオ", "næɔ"], ["price", "ㇷ゚ライㇲ", "prɑes"], ["hair", "ヘー", "heː"],
    ["happy", "ヘァピー", "hæ.piː"], ["bath", "バーす", "bɐːθ"], ["dance", "デァンㇲ", "dæns"], ["plant", "ㇷ゚れァンㇳ", "plænt"], ["can't", "カーンㇳ", "kɐːnt"],
    ["water", "ウォータ", "woː.tə"], ["better", "ベタ", "be.tə"], ["tune", "ティューン", "tjʉːn"],
  ])("%s -> %s /%s/ (formal)", (w, k, i) => {
    expect(kana("au", w)).toBe(k);
    expect(ipa("au", w)).toBe(i);
  });
  it("weak ɪ is ə except before a velar: wanted -təd, going -ɪŋ", () => {
    expect(auPhones("wanted", ["W", "AO1", "N", "T", "IH0", "D"]).join(" ")).toMatch(/T AH0 D$/);
    expect(auPhones("going", ["G", "OW1", "IH0", "NG"]).join(" ")).toBe("G OW1 IH0 NG");
  });
  it("casual: the American flap, yod coalescence, a word-final t glottal", () => {
    expect(kana("au", "water", { casualT: true })).toBe("ウォーラ");
    expect(kana("au", "better", { casualT: true })).toBe("ベラ");
    expect(ipa("au", "better", { casualT: true })).toBe("be.ɾə");
    expect(kana("au", "tune", { casualT: true })).toBe("チューン");
    expect(kana("au", "wet", { casualT: true })).toBe("ウェッ");
    expect(kana("au", "wet")).toBe("ウェㇳ");
    const line = (l: string, acc: "au" | "uk") => say(acc, l, { casualT: true, link: true }).map((w) => plainHiragana(w.syllables?.map((s) => s.simple).join("") ?? "")).join(" ");
    expect(line("wet it", "au")).toBe("ウェ リッ"); // before a vowel the t goes over as the flap
    expect(line("what about", "au")).toBe("ウォ ラバオッ"); // a word of the British table keeps the liaison
    expect(line("what about", "uk")).toBe("ウォ タバウッ");
  });
});

describe("Indian", () => {
  it.each([
    ["day", "デー", "ɖeː"], ["go", "ゴー", "goː"], ["very", "ウェリ", "ʋɛ.ɾi"], ["wet", "ウェㇳ", "ʋɛʈ"], ["three", "ㇳリー", "t̪ɾiː"], ["think", "ティンㇰ", "t̪ɪŋk"],
    ["water", "ウォータ", "ʋɔː.ʈə"], ["better", "ベタ", "bɛ.ʈə"], ["bath", "バーㇳ", "bɑːt̪"], ["feel", "ふィーる", "fiːl"], ["the", "ダ", "d̪ə"],
  ])("%s -> %s /%s/", (w, k, i) => {
    expect(kana("in", w)).toBe(k);
    expect(ipa("in", w)).toBe(i);
  });
  it("the retroflex t d are marked for underlining, the dental th dh are not", () => {
    const rs = (w: string) => say("in", w)[0]?.syllables?.map((s) => s.rs);
    expect(rs("day")).toEqual([[[0, 1]]]);
    expect(rs("wet")).toEqual([[[2, 3]]]);
    expect(rs("dead")).toEqual([[[0, 1], [1, 3]]]); // デ and ㇳ゙ (with its dakuten)
    expect(rs("three")).toEqual([[]]);
    expect(say("au", "day")[0]?.syllables?.[0]?.rs).toEqual([]);
  });
  it("a clear l with no vowel is the private-use small る", () => {
    expect(say("in", "feel")[0]?.syllables?.[0]?.simple.at(-1)).toBe("\uE103");
  });
  it("the stretch still sees the voiced consonant: dead's デ is long and retroflex", () => {
    expect(say("in", "dead")[0]?.syllables?.[0]?.long).toEqual([0, 1]);
  });
  it("spelling pronunciation of weak vowels: promise -ɪs, village -ɪdʒ, lemon keeps ə", () => {
    expect(inPhones("promise", ["P", "R", "AA1", "M", "AH0", "S"]).join(" ")).toMatch(/IH0 S$/);
    expect(inPhones("village", ["V", "IH1", "L", "AH0", "JH"]).join(" ")).toMatch(/IH0 JH$/);
    expect(inPhones("lemon", ["L", "EH1", "M", "AH0", "N"]).join(" ")).toMatch(/AH0 N$/);
  });
  it("syllable-timed: every syllable of a strong word has the word's level; casual changes nothing", () => {
    expect(say("in", "water")[0]?.syllables?.map((s) => s.level)).toEqual([3, 3]);
    expect(annotate("water", D, { accent: "uk" })[0]?.syllables?.map((s) => s.level)).toEqual([3, 1]);
    expect(say("in", "better tune", { casualT: true })).toEqual(say("in", "better tune"));
  });
  it("phoneIpa writes the accent's symbols", () => {
    expect(["T", "DH", "W", "R", "EY1", "AH1"].map((c) => phoneIpa(c, "in"))).toEqual(["ʈ", "d̪", "ʋ", "ɾ", "eː", "ə"]);
    expect(["EY1", "OW1", "AA1", "IX0"].map((c) => phoneIpa(c, "au"))).toEqual(["æɪ", "əʉ", "ɐː", "iː"]);
  });
});
