export { wordKana, toLite, LITE_DROP, type WordKana } from "./word.ts";
export { annotate, linkPair, parseCmudict, type AnnotateOpts, type Dict, type Word, type Syllable } from "./sentence.ts";
export { chooseSense, tokenize } from "./disambiguate.ts";
export { HOMOGRAPHS, OVERRIDES, type Sense } from "./homographs.ts";
