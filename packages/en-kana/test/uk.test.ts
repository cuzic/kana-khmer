// British (RP) English: accent 'uk' changes the phones (uk.ts), then the kana, IPA, stretch and casual t follow.
import { describe, expect, it } from "vitest";
import { annotate, ipaToCodes, parseCmudict, ukPhones, wordKana } from "../src/index.ts";

const D = parseCmudict(`
bath B AE1 TH
ask AE1 S K
cat K AE1 T
car K AA1 R
hot HH AA1 T
go G OW1
here HH IH1 R
better B EH1 T ER0
water W AO1 T ER0
tune T UW1 N
dance D AE1 N S
schedule S K EH1 JH UW0 L
bird B ER1 D
hair HH EH1 R
poor P UH1 R
hurry HH ER1 IY0
sorry S AA1 R IY0
story S T AO1 R IY0
dog D AO1 G
thought TH AO1 T
new N UW1
happy HH AE1 P IY0
mary M EH1 R IY0
married M EH1 R IY0 D
hero HH IH1 R OW0
button B AH1 T AH0 N
tree T R IY1
little L IH1 T AH0 L
card K AA1 R D
bad B AE1 D
bed B EH1 D
fire F AY1 ER0
`);
const uk = (w: string, o: { casualT?: boolean } = {}) => {
  const a = annotate(w, D, { accent: "uk", ...o })[0]?.syllables ?? [];
  return { simple: a.map((s) => s.simple).join(""), ipa: a.map((s) => s.ipa).join(".") };
};

describe("kana (simple)", () => {
  it.each([
    ["car", "カー"], ["hot", "ホㇳ"], ["go", "ゴウ"], ["here", "ヒア"], ["bath", "バー\uE100"], ["better", "ベタ"], ["water", "ウォータ"],
    ["tune", "ティューン"], ["dance", "ダーンㇲ"], ["schedule", "シェジューゥ"], ["bird", "バーㇳ゙"], ["hair", "ヘア"], ["poor", "ポー"],
    ["hurry", "ハリ"], ["sorry", "ソリ"], ["thought", "そーㇳ"], ["new", "ニュー"],
    ["happy", "ヘァピ"], ["mary", "メアリ"], ["married", "メァリㇳ゙"], ["hero", "ヒアロウ"], ["little", "りタゥ"], ["cat", "ケァㇳ"], ["fire", "ふァイア"],
  ])("%s -> %s", (w, k) => {
    expect(uk(w).simple).toBe(k);
  });
  it("dog is ɒ, story is ɔː", () => {
    expect(uk("dog").simple).toBe("ドㇰ゙");
    expect(uk("story").ipa).toBe("stɔː.ri");
  });
  it("t is not flapped: better ベタ, little りタゥ (US: ベラ〜, りラゥ)", () => {
    expect(uk("better").simple).toBe("ベタ");
    expect(annotate("better", D)[0]?.syllables?.map((s) => s.simple).join("")).toBe("ベラ〜");
  });
  it("US notation is the default and unchanged", () => {
    expect(annotate("car", D)[0]?.syllables?.map((s) => s.simple).join("")).toBe("カ〜");
    expect(annotate("car", D, { accent: "us" })).toEqual(annotate("car", D));
  });
});

describe("IPA is British", () => {
  it.each([
    ["car", "kɑː"], ["hot", "hɒt"], ["go", "gəʊ"], ["here", "hɪə"], ["bath", "bɑːθ"], ["better", "bɛ.tə"], ["water", "wɔː.tə"], ["tune", "tjuːn"],
    ["bird", "bɜːd"], ["hair", "hɛə"], ["happy", "hæ.pi"], ["hurry", "hʌ.ri"], ["fire", "faɪ.ə"],
  ])("%s -> /%s/", (w, ipa) => expect(uk(w).ipa).toBe(ipa));
});

describe("rules", () => {
  const codes = (w: string, a: string) => ukPhones(w, a.split(" ")).join(" ");
  it("r only before a vowel", () => {
    expect(codes("car", "K AA1 R")).toBe("K AA1");
    expect(codes("hurry", "HH ER1 IY0")).toBe("HH AH1 R IX0"); // hurry hʌɹi
  });
  it("sorry ɒɹ, story ɔːɹ, Mary ɛəɹ, married æɹ, hero ɪəɹ", () => {
    expect(codes("sorry", "S AA1 R IY0")).toMatch(/^S OH1 R/);
    expect(codes("story", "S T AO1 R IY0")).toMatch(/^S T AO1 R/);
    expect(codes("mary", "M EH1 R IY0")).toMatch(/^M EA1 R/);
    expect(codes("married", "M EH1 R IY0 D")).toMatch(/^M AE1 R/);
    expect(codes("hero", "HH IH1 R OW0")).toMatch(/^HH IA1 R OW0/);
  });
  it("BATH words get ɑː, others keep æ", () => {
    expect(codes("ask", "AE1 S K")).toBe("AA1 S K");
    expect(codes("cat", "K AE1 T")).toBe("K AE1 T");
    expect(codes("chances", "CH AE1 N S IH0 Z")).toMatch(/^CH AA1/);
  });
  it("the word table wins", () => {
    expect(codes("schedule", "S K EH1 JH UW0 L")).toBe("SH EH1 JH UW0 L");
  });
  it("ipaToCodes keeps stress and reads the true phones the same way", () => {
    expect(ipaToCodes(["h", "ɒ", "t"])).toEqual(["HH", "OH1", "T"]);
    expect(wordKana(ipaToCodes(["h", "ɒ", "t"]), { accent: "uk", raw: true }).simple).toBe("ホㇳ");
  });
});

describe("stretch and casual speech follow the accent", () => {
  it("long vowels stretch their ー before a voiced consonant, a short one stays still before a voiceless one", () => {
    const f = (w: string) => annotate(w, D, { accent: "uk" })[0]?.syllables?.[0];
    expect(f("card")?.simple).toBe("カード".replace("ド", "ㇳ゙"));
    expect(f("card")?.long).toEqual([1, 2]);
    expect(f("bad")?.long).not.toBeNull();
    expect(f("dog")?.long).toEqual([0, 1]);
    expect(f("cat")?.long).toBeNull();
  });
  it("casual: t is ッ after a vowel before a consonant or at the end; tune チューン; button バッン; tree チュィー", () => {
    expect(uk("hot", { casualT: true }).simple).toBe("ホッ");
    expect(uk("hot", { casualT: true }).ipa).toBe("hɒʔ");
    expect(uk("tune", { casualT: true }).simple).toBe("チューン");
    expect(uk("button", { casualT: true }).simple).toBe("バッン");
    expect(uk("tree", { casualT: true }).simple).toBe("チュィー");
    expect(uk("better", { casualT: true }).simple).toBe("ベタ");
  });
  it("US casual t is still the US one (no ッ at the end of hot)", () => {
    expect(annotate("hot", D, { casualT: true })[0]?.syllables?.map((s) => s.simple).join("")).toBe("ハーㇳ");
  });
});
