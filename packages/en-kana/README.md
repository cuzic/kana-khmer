# en-kana

English (CMUdict) to katakana, with a prominence level per syllable. Each syllable has four spellings:

- `kana`: detailed, with superscript marks (vowel quality, aspiration).
- `lite`: short, with marks drawn on the kana (th: bar, l: vertical line, ng: ン゚).
- `simple`: Sanseido-style (below). This is what Ruby Captions shows.
- `ipa`: General American, broad.

## `simple`

After the kana pronunciations of Sanseido's learners' dictionaries (Crown series: ジュニアクラウン, 初級クラウン), but where
that and the sound disagree it follows the sound (General American).

- **l, th, dh, f are hiragana; r is katakana.** l: ら り る れ ろ. r: ラ リ ル レ ロ. th: さ すィ す せ そ. dh: ざ ずィ ず ぜ ぞ. f: ふァ ふィ ふ ふェ ふォ.
- A consonant with no vowel after it is a small kana: ㇰ ㇳ ㇷ゚ ㇲ ㇱ ㇺ; voiced with U+3099 (ㇰ゙ ㇳ゙ ㇷ゙ ㇲ゙ ㇱ゙); n is ン.
- **Private-use small hiragana** (Unicode has none): U+E100 small す (th), U+E101 small ず (dh), U+E102 small ふ (f),
  U+E103 small る (the clear l of Indian English with no vowel: feel ふィー＋小る; elsewhere such an l is the dark l, ゥ).
  The range U+E100-U+E1FF is reserved for them. They exist only in `kana-multi.woff2`
  (`tools/glyph-check/scripts/add-en-small-hiragana.py`). Without that font they show as tofu: `plainHiragana(s)` maps them to
  full-size hiragana.
- Dark and syllabic l (after a vowel, before a consonant, word-final) is ゥ, with no bar: feel ふィーゥ, bottle バーラゥ.
  The t of bottle and little flaps, written as the ラ row (katakana): little りラゥ.
- æ is ケァ (cat ケァㇳ); ʌ ɑ ə are ア. r-colour is 〜 (bird バ〜ㇳ゙, father ふァーざ〜). A tense stressed vowel gets ー.
- ng: **ン゚ when no g is heard** (sing スィン゚; singer スィカ゚〜, the nasal カ゚ row before a vowel); **plain ン when g or k follows**
  (finger ふィンガ〜, think すィンㇰ).
- No aspiration mark, no stress mark (the level says it).
- **Before a voiced consonant** (b d g v ð z ʒ dʒ, in the same syllable) a stressed vowel is about 1.2 times longer (bad, bed, dog, leave, ride, card).
  The string does not change; `syllable.long = [from, to)` (code points of `simple`) names the one character to stretch: the last that stands for the
  vowel. That is the ー of a long vowel (dog ド**ー**ㇰ゙, leave り**ー**ゥ゙, seed, food), the イ / ウ of a diphthong (ride ラ**イ**ㇳ゙, loud ら**ウ**ㇳ゙),
  the 〜 of an r-coloured vowel (card カ**〜**ㇳ゙, bird バ**〜**ㇳ゙), else the vowel kana itself (bad ベ**ァ**ㇳ゙, bed **ベ**ㇳ゙); a ゛゜ after it goes
  with it. `null` if none (bat, seat, ride's twin write). A renderer may stretch that character about 1.5 times horizontally (Ruby Captions: CSS
  `scaleX`). ー stays in the string: it tells ɑ from ʌ. m n ŋ l do not lengthen (ン and ゥ are kana of their own). Text-only users get the plain
  string, with no mark: that is the fallback.
- **Casual t** (`wordKana(arpa, { casualT: true })`, `annotate(line, dict, { casualT: true })`; off by default; it changes the IPA too):
  n + t drops before an unstressed vowel (twenty ㇳウェニ, center セナ〜, internet イナ〜ネㇳ; not before -ted/-ded: wanted keeps its t; tr dr below); t before a syllabic n is a glottal stop ッ (button バッン, written リッン; mountain マウッン loses its n too).
- tr and dr: tree ㇳリー, dress ㇳ゙レㇲ; with `casualT` they are affricated, the r a small glide after チュ / ヂュ: tree チュィー, true チュー, train チュェイン, dream ヂュィーㇺ, drive ヂュァイゥ゙, street ㇲチュィーㇳ, country カンチュィ (the IPA gets tʃr dʒr).

## British English (`accent: 'uk'`)

`annotate(line, dict, { accent: 'uk' })` (and `wordKana(arpa, { accent: 'uk', word })`) reads the same CMUdict phones as British (RP / SSBE). `src/uk.ts` changes the phones first, then the usual code writes `simple`, `ipa`, the stretch range and the casual t from them.

- No r after a vowel (car カー, here ヒア, hair ヘア); r stays before a vowel (hurry ハリ, sorry ソリ, story ɔːɹ). ɑː ɔː ɜː uː iː always take ー (bird バーㇳ゙, water ウォータ); ɪə ɛə ʊə are イア エア ウア.
- ɒ is the o row (hot ホㇳ), əʊ is オウ (go ゴウ), t is not flapped (better ベタ, little りタゥ).
- LOT / CLOTH ɒ, THOUGHT ɔː, yod after t d n θ (tune ティューン, new ニュー), happy i, BATH words ɑː (bath バー＋小す, dance ダーンㇲ; 501 words in `src/uk-data.ts`), and 88 per-word readings (schedule, tomato, what, from ...).
- Casual (`casualT`): t is ッ after a vowel before a consonant or at the end (hot ホッ, button バッン), tj dj are チュ ジュ (tune チューン), tr dr as in American. No nt-drop, no flap.
- US stays the default and is unchanged.
- The BATH list comes from Britfone (MIT) and WikiPron (CC BY-SA 4.0): see `data/uk.LICENSE`. `eval/uk-measure.ts` measures the rules against Britfone and MFA English (UK) (not in the repo): Britfone, weighted by subtitle frequency, 97.2% of words get the right kana (93% the right sound); MFA UK 94.5% (89%); not weighted 81% and 66%.

## Australian English (`accent: 'au'`) and Indian English (`accent: 'in'`)

Both start from the British phones (`src/uk.ts`: no r after a vowel, LOT, CLOTH, THOUGHT, BATH) and change what each accent changes.

**Australian (General Australian, `src/au.ts`).** The British system with Australian qualities, in the HCE symbols in the IPA (Harrington, Cox & Evans):

| set | RP | AU IPA | kana (AU) | kana (UK) |
|---|---|---|---|---|
| FACE | eɪ | æɪ | デァイ (day; æ is ァ, as cat ケァㇳ) | デイ |
| PRICE | aɪ | ɑe | ㇷ゚ライㇲ (price) | same |
| GOAT | əʊ | əʉ | ガウ (go) | ゴウ |
| MOUTH | aʊ | æɔ | ナオ (now) | ナウ |
| SQUARE | ɛə | eː | ヘー (hair) | ヘア |
| happY | i | iː | ヘァピー (happy) | ヘァピ |
| GOOSE, START, STRUT, LOT, THOUGHT | uː ɑː ʌ ɒ ɔː | ʉː ɐː ɐ ɔ oː | unchanged (ウー アー ア オ オー) | |

- BATH: the British BATH words keep æ before a nasal (dance デァンㇲ, plant, sample, example, answer, demand), except can't, aunt, shan't (ɐː);
  before f θ s they are ɐː (bath バー＋小す, laugh, ask, after, half).
- A weak ɪ after the stressed syllable is ə (wanted -təd, boxes), except before k g ŋ (-ing). Before the stress (re-, de-, be-) and in weak
  function words it stays ɪ (see the measurements: Wiktionary keeps it there).
- Casual (`casualT`): the American flap and n + t (better ベラ, water ウォーラ, twenty), yod coalescence (tune チューン), and a word-final t is a glottal stop ッ (got ゴッ, wet ウェッ; not inside a word: water, Batman). Before a vowel the liaison takes it over as the flap (get it ゲ リッ).

**Indian (General Indian English, northern, non-rhotic, `src/in.ts`).**

- Consonants, written by word.ts from the same codes: t d are retroflex ʈ ɖ, kana タ行 ダ行 with `rs` ranges for a renderer to underline them
  (as Ruby Captions does for Hindi); th dh are the dental stops t̪ d̪, plain タ行 ダ行 (three ㇳリー, think ティンㇰ, the ダ); v and w are both ʋ, the
  ワ row (very ウェリ, wet ウェㇳ); r is the tap ɾ (katakana ラ row as always); l is clear, and with no vowel it is the small る (U+E103): feel
  ふィー＋小る (a dark l, ゥ, elsewhere). No aspiration (the simple notation has none anyway).
- FACE eː デー (day), GOAT oː ゴー (go); STRUT is ə in the IPA (MFA India writes but bəʈ, cup kəp).
- Spelling pronunciation of weak vowels (after Baby et al. 2021, kept where MFA India agrees for most subtitle words): a weak ə written i, y or
  ai is ɪ (promise, possible, captain), and so is that of a last -ed -es -et -em -est -ess -age (wanted, secret, system, business, village).
- Syllable-timed: in `annotate`, every syllable of a strong word has the word's level (water: 3 3, not 3 1).
- `casualT` changes nothing (no study of casual Indian English was found; the retroflex t d are always on).
- Not done: a rhotic (southern) option; the yod (kept as British: tune ティューン).

`eval/accent-measure.ts` measures both, by sound and by kana, as `uk-measure.ts` does (yardsticks not in the repo):

- AU against Wiktionary's AU-labelled transcriptions (CC BY-SA 4.0; fetched for the 15,000 most frequent subtitle words in CMUdict, 2,219 of
  them have one), normalised by lexical set (eɪ æɪ ɛɪ are all FACE, happY i is iː ...): weighted by subtitle frequency 92.3% of words get the right
  kana (92.0% the right sound); not weighted 80.7%. Of the 73 words with a stressed æ before f θ s or a nasal + consonant, the BATH rule gets 72
  right (the British BATH as is: 63). aunt is ɐː there; can't has no AU row.
- IN against MFA English (India) v3.1.0 (CC BY 4.0), its allophones folded (ʈʲ ʈ, ʎ l; fʲʉː is fjuː, kʷ is kʋ), ɹ and ɾ both the tap:
  22,785 words; weighted by subtitle frequency 96.4% of words get the right kana (94.7% the right sound); top 5000 87.0%; not weighted 73.5%.

Kana match (exact words, %), before and after the rules; UK for reference:

| rules | kana right, weighted | not weighted |
|---|---|---|
| AU: British phones, written with the Australian vowels | 92.2 | 81.8 |
| AU: + BATH æ before a nasal | 92.3 | 82.0 |
| AU: + weak ɪ → ə after the stress (the rules now) | **92.3** | **80.7** |
| AU: weak ɪ → ə everywhere (the plan of the research note, not taken) | 91.8 | 78.4 |
| IN: British phones, written with the Indian consonants and eː oː | 95.5 | 69.2 |
| IN: + spelling pronunciation of weak vowels (the rules now) | **96.4** | **73.5** |
| UK (reference): Britfone / MFA English (UK) | 97.2 / 94.5 | 81.1 / 65.6 |

By sound, writing STRUT as ə rather than ʌ for IN took the weighted match from 88.0% to 93.8% (the kana are the same). The AU weak-vowel merger
is kept after the stress because the descriptions of Australian English have it (the research note §2.3, after Cox & Palethorpe 2007); Wiktionary writes ɪ in most such words,
so against it the merger costs 1.3 points not weighted and nothing weighted.

```
node eval/accent-measure.ts au au_gold.tsv data/cmudict.dict en_full.txt     # MISSES=40 PAIRS=1 for the misses and the commonest substitutions
node eval/accent-measure.ts in english_india_mfa.dict data/cmudict.dict en_full.txt
```
