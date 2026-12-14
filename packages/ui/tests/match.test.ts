// Text matching: case- and diacritic-insensitive, ranked best-first, with original-text ranges for
// highlighting.

import { expect, test } from "bun:test";

import { matchAny, matchText } from "../lib/match";

test("an empty query matches everything with score 0 and no ranges", () => {
  expect(matchText("Apple", "")).toEqual({ score: 0, ranges: [] });
  expect(matchText("Apple", "   ")).toEqual({ score: 0, ranges: [] });
});

test("case and diacritics fold away while ranges point into the original text", () => {
  expect(matchText("CAFE", "café")).toEqual({ score: 1, ranges: [{ start: 0, end: 4 }] });
  expect(matchText("Crème brûlée", "creme")).toEqual({
    score: 0.9 + (0.09 * 5) / 12,
    ranges: [{ start: 0, end: 5 }],
  });
  expect(matchText("Crème brûlée", "brulee")?.ranges).toEqual([{ start: 6, end: 12 }]);
  expect(matchText("ÉCOLE", "ecole")).toEqual({ score: 1, ranges: [{ start: 0, end: 5 }] });
});

test("exact beats prefix, word start, substring and subsequence", () => {
  const exact = matchText("apple", "apple")!;
  const prefix = matchText("apple pie", "apple")!;
  const word = matchText("green apple", "app")!;
  const substring = matchText("pineapple", "app")!;
  const subsequence = matchText("apple", "aple")!;

  expect(exact.score).toBe(1);
  expect(prefix.score).toBeGreaterThan(word.score);
  expect(word.score).toBeGreaterThan(substring.score);
  expect(substring.score).toBeGreaterThan(subsequence.score);
  expect(word.ranges).toEqual([{ start: 6, end: 9 }]);
  expect(subsequence.ranges).toEqual([
    { start: 0, end: 2 },
    { start: 3, end: 5 },
  ]);
});

test("a word-start substring is preferred over an earlier mid-word one", () => {
  const result = matchText("pineapple apple", "app");
  expect(result?.ranges).toEqual([{ start: 10, end: 13 }]);
  expect(result?.score).toBeGreaterThan(0.75);
});

test("a subsequence matches in order, skipping gaps and spaces in the query", () => {
  const result = matchText("cafe au lait", "c a l");
  expect(result).not.toBeNull();
  expect(result!.ranges.length).toBeGreaterThan(0);
  expect(result!.ranges[0]!.start).toBe(0);
  expect(matchText("apple", "pl")).not.toBeNull();
  expect(matchText("apple", "ppa")).toBeNull();
});

test("no letter in order means no match", () => {
  expect(matchText("banana", "xyz")).toBeNull();
  expect(matchText("", "a")).toBeNull();
});

test("matchAny picks the best-scoring text and its ranges", () => {
  expect(matchAny(["pear", "apple pie", "pineapple"], "apple")).toEqual(
    matchText("apple pie", "apple"),
  );
  expect(matchAny(["banana", "pear"], "app")).toBeNull();
  expect(matchAny([], "a")).toBeNull();
});
