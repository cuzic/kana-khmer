// Indian English (General Indian English, northern, non-rhotic) from the British phones (uk.ts).
// The consonants are word.ts's business (its IN tables write t d as retroflex ʈ ɖ, th dh as dental t̪ d̪, v w as ʋ, r as the tap ɾ, l clear,
// no aspiration), and so are FACE eː, GOAT oː and STRUT ə. Here: the phone changes. Measured against MFA English (India): eval/accent-measure.ts.
import { ukPhones } from "./uk.ts";

const isV = (c: string) => /\d$/.test(c);

/** The vowel letters of a spelling, one group per vowel sound if the count fits: qu's u, a first y, a silent final e (and that of -es -ed) are not. */
function vowelLetters(word: string, n: number): { s: string; next: string }[] | null {
  const w = word.replace(/qu/g, "qw").replace(/^y/, "j").replace(/y(?=[aeiou])/g, "j");
  let g = [...w.matchAll(/[aeiouy]+/g)].map((m) => {
    const end = (m.index ?? 0) + m[0].length;
    return { s: m[0], end, next: /^[^aeiouy]*/.exec(w.slice(end))?.[0] ?? "" };
  });
  const drop = (re: RegExp) => {
    const last = g.at(-1);
    if (g.length > n && last?.s === "e" && re.test(w.slice(last.end - 1))) g = g.slice(0, -1);
  };
  drop(/^e$/);
  drop(/^e[sd]$/);
  return g.length === n ? g : null;
}

/**
 * Spelling pronunciation (after Baby et al. 2021's vowel rules, kept where MFA India says so for most of the subtitle words): a weak ə
 * written i, y or ai is ɪ (promise, possible, captain), and so is that of a last syllable -ed -es -et -em -est -ess (wanted, boxes, secret,
 * system, business) and -age (village). Other weak ə stay (-er -en -el -le -ent -ion, a, o, u: 97-100% ə in MFA India).
 */
export function inPhones(word: string, arpa: string[]): string[] {
  const a = ukPhones(word, arpa);
  const vs = a.flatMap((c, i) => (isV(c) ? [i] : []));
  const letters = vowelLetters(word, vs.length);
  if (!letters) return a;
  const out = [...a];
  vs.forEach((i, k) => {
    const { s: l, next } = letters[k] as { s: string; next: string };
    if (a[i] !== "AH0") return;
    const last = k === vs.length - 1;
    if (/^(i|y|ai)$/.test(l) || (last && l === "e" && /^(d|s|t|m|st|ss)$/.test(next)) || (last && l === "a" && next === "g")) out[i] = "IH0";
  });
  return out;
}
