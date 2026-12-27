// The lite notation: th / l marked on the kana (U+0335 / U+030D), ng as ン゚, æ as e-row + ァ, r-colour as 〜.
import { expect, it } from "vitest";
import { wordKana } from "../src/index.ts";

const lite = (arpa: string) => wordKana(arpa.split(" ")).lite;

it.each([
  ["TH IH1 NG K", "ス\u0335ィン\u309Aㇰ"], // think
  ["DH AH0", "ザ\u0335"], // the
  ["W IH1 DH", "ウィㇲ\u3099\u0335"], // with: small ㇲ, dakuten, then the bar
  ["L AY1 T", "ラ\u030Dイㇳ"], // light
  ["R AY1 T", "ライㇳ"], // right: r unmarked
  ["M IH1 L K", "ミゥ\u030Dㇰ"], // milk: dark l
  ["K AE1 T", "ケァㇳ"], // cat
  ["F ER1 S T", "ファ〜ㇲㇳ"], // first
  ["B AE1 TH", "ベァㇲ\u0335"], // bath
])("%s -> %s", (arpa, want) => expect(lite(arpa)).toBe(want));

it("archaic yi / ye / wu in both notations", () => {
  expect(wordKana("Y EH1 S".split(" ")).full).toBe("\u{1B121}ㇲ");
  expect(wordKana("W UH1 D".split(" ")).lite).toBe("\u{1B122}ㇳ\u3099");
  expect(wordKana("Y IH1 R".split(" ")).lite).toBe("\u{1B120}〜");
});

it("ng before a vowel is the カ゚ row in both notations; ng + g keeps ン", () => {
  const k = (a: string) => wordKana(a.split(" "));
  expect([k("S IH1 NG ER0").full, k("S IH1 NG ER0").lite]).toEqual(["ˈスィᶦカ\u309Aᵊ˞", "ˈスィカ\u309A〜"]); // singer
  expect(k("S IH1 NG IH0 NG").lite).toBe("ˈスィキ\u309Aン\u309A"); // singing
  expect(k("F IH1 NG G ER0").lite).toBe("ˈフィン\u309Aガ〜"); // finger
});
