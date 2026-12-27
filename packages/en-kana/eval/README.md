# Homograph evaluation

`dev/` and `test/` each hold `tasks.json` (sentences containing a homograph, with the senses to choose from) and `labels-*.json` (the sense a reader hears there).

- Sentences come from [Tatoeba](https://tatoeba.org) and are licensed [CC BY 2.0 FR](https://creativecommons.org/licenses/by/2.0/fr/); each task keeps its Tatoeba sentence id in `tatoeba`.
- Labels were made by a Claude model that saw only the sentence and the sense glosses, never the rules.
- `dev/` was used to tune the rules in `src/disambiguate.ts`. `test/` was sampled afterwards with a different seed and no overlap; use it only to measure, not to tune.

```
node eval/sample.ts eng_sentences.tsv <seed> [exclude/tasks.json] > <dir>/tasks.json
node eval/score.ts eval/test        # MISSES=1 lists the misses
```
