// Australian English (General Australian) from the British phones (uk.ts). Australian has the British system of phonemes (no
// post-vocalic r, LOT, BATH, CLOTH) with other vowel qualities; the qualities are word.ts's business (its AU tables write the codes as
// FACE æɪ, PRICE ɑe, GOAT əʉ, MOUTH æɔ, GOOSE ʉː, START ɐː, STRUT ɐ, LOT ɔ, THOUGHT oː, SQUARE eː, happY iː, HCE symbols).
// What changes the phones: the BATH words keep æ before a nasal (dance, plant, sample; uk.ts), and a weak ɪ after the stressed syllable is ə
// except before a velar (wanted -təd, boxes -səz, but -ing ɪŋ). Before the stress (re- de- be-) and in a weak function word (it, in) ɪ stays:
// Wiktionary's AU rows keep it there (64 of 81 words), and merging it made the kana match less. Measured: eval/accent-measure.ts.
import { ukPhones } from "./uk.ts";

const VELAR = new Set(["K", "G", "NG"]);

export function auPhones(word: string, arpa: string[]): string[] {
  const a = ukPhones(word, arpa, true);
  const main = a.findIndex((c) => c.endsWith("1"));
  return a.map((c, i) => {
    const nx = a[i + 1];
    return main >= 0 && i > main && c === "IH0" && nx !== undefined && !/\d$/.test(nx) && !VELAR.has(nx) ? "AH0" : c;
  });
}
