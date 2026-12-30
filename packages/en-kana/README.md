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
- **Private-use small hiragana** (Unicode has none): U+E100 small す (th), U+E101 small ず (dh), U+E102 small ふ (f).
  The range U+E100-U+E1FF is reserved for them. They exist only in `kana-multi.woff2`
  (`tools/glyph-check/scripts/add-en-small-hiragana.py`). Without that font they show as tofu: `plainHiragana(s)` maps them to
  full-size hiragana. There is no small る: l with no vowel is the dark l (ゥ), so a bare light l never occurs.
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
