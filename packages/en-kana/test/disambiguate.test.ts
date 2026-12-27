import { describe, expect, it } from "vitest";
import { chooseSense, tokenize } from "../src/disambiguate.ts";
import { HOMOGRAPHS } from "../src/homographs.ts";

const sense = (sentence: string, word: string) => {
  const w = tokenize(sentence);
  return chooseSense(w, w.findIndex((x) => x.toLowerCase() === word));
};

describe("chooseSense", () => {
  it.each([
    ["I want to read it.", "read", "present"],
    ["Have you read it?", "read", "past"],
    ["Tom read the letter.", "read", "past"],
    ["Where did she read that?", "read", "present"],
    ["I used to swim.", "used", "habit"],
    ["It was used to cut bread.", "used", "past"],
    ["I'm used to it.", "used", "habit"],
    ["Please close the door.", "close", "verb"],
    ["We're very close.", "close", "adj"],
    ["He lives in Boston.", "lives", "verb"],
    ["They saved our lives.", "lives", "noun"],
    ["I object to that.", "object", "verb"],
    ["Tear the paper.", "tear", "rip"],
    ["It's normal wear and tear.", "tear", "rip"],
    ["Tom's resume is long.", "resume", "cv"],
  ])("%s → %s = %s", (s, w, want) => expect(sense(s, w)).toBe(want));

  it("falls back to the first sense", () => {
    for (const [w, senses] of Object.entries(HOMOGRAPHS)) expect(sense(`${w}`, w)).toBe(senses[0]?.id);
  });
});
