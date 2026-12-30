export { wordKana, toLite, LITE_DROP, plainHiragana, PUA_SU, PUA_ZU, PUA_HU, PUA_RU, casualT, phoneIpa, type Accent, type WordOpts, type WordKana } from "./word.ts";
export { annotate, linkPair, parseCmudict, type AnnotateOpts, type Dict, type Word, type Syllable } from "./sentence.ts";
export { chooseSense, tokenize } from "./disambiguate.ts";
export { HOMOGRAPHS, OVERRIDES, type Sense } from "./homographs.ts";
export { ukPhones, ukCasual, ipaToCodes } from "./uk.ts";
export { auPhones } from "./au.ts";
export { inPhones } from "./in.ts";
