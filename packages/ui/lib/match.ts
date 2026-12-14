// Case- and diacritic-insensitive text matching with scores and ranges for highlighting.
// Shared by every autocomplete-like list that filters suggestions by what the user typed.

/** One span of the original text to highlight: a UTF-16 `[start, end)` pair. */
export interface MatchRange {
  readonly start: number;
  readonly end: number;
}

/** What a match found: how well it scores (0..1, higher first) and the ranges to mark. */
export interface MatchResult {
  readonly score: number;
  readonly ranges: readonly MatchRange[];
}

interface Folded {
  readonly text: string;
  /** The original `[start, end)` each folded code unit came from. */
  readonly starts: readonly number[];
  readonly ends: readonly number[];
}

const MARKS = /\p{M}/gu;
const WORD = /[\p{L}\p{N}]/u;

/** Lowercase and strip diacritics one original code point at a time, keeping its place in the source. */
function fold(input: string): Folded {
  let text = "";
  const starts: number[] = [];
  const ends: number[] = [];
  let offset = 0;
  for (const char of input) {
    const length = char.length;
    const clean = char
      .normalize("NFD")
      .replace(MARKS, "")
      .toLowerCase()
      .normalize("NFD")
      .replace(MARKS, "")
      .toLowerCase();
    for (const folded of clean) {
      text += folded;
      starts.push(offset);
      ends.push(offset + length);
    }
    offset += length;
  }
  return { text, starts, ends };
}

function whole(folded: Folded, start: number, end: number): MatchRange[] {
  if (end <= start) return [];
  return [{ start: folded.starts[start], end: folded.ends[end - 1] }];
}

/** Merge matching folded indices into contiguous ranges of the original text. */
function rangesOf(folded: Folded, indices: readonly number[]): MatchRange[] {
  const ranges: MatchRange[] = [];
  let i = 0;
  while (i < indices.length) {
    let start = folded.starts[indices[i]];
    let end = folded.ends[indices[i]];
    let j = i + 1;
    while (j < indices.length) {
      const nextStart = folded.starts[indices[j]];
      const nextEnd = folded.ends[indices[j]];
      if (nextStart > end) break;
      if (nextEnd > end) end = nextEnd;
      j++;
    }
    ranges.push({ start, end });
    i = j;
  }
  return ranges;
}

function isWordStart(text: string, index: number): boolean {
  return index === 0 || !WORD.test(text[index - 1] ?? "");
}

/**
 * Match `query` against `text`, ignoring case and diacritics. Returns `null` when the query does
 * not match at all; an empty query matches everything with score 0 and no ranges.
 *
 * The ranking is exact (1) over prefix (0.9+coverage) over a word-start substring (0.75+coverage)
 * over a substring (0.6+coverage) over an in-order subsequence (0.1..0.5, rewarded for word starts
 * and consecutive letters). `coverage` is the query's share of the text, at most 0.09.
 * Ranges point into the original `text`, so composed letters such as `é` are marked whole.
 */
export function matchText(text: string, query: string): MatchResult | null {
  const folded = fold(text);
  const needle = fold(query).text;
  if (needle === "" || needle.trim() === "") return { score: 0, ranges: [] };
  if (folded.text === "") return null;

  if (folded.text === needle) {
    return { score: 1, ranges: whole(folded, 0, folded.text.length) };
  }

  const coverage = Math.min(0.09, (0.09 * needle.length) / Math.max(1, folded.text.length));
  if (folded.text.startsWith(needle)) {
    return { score: 0.9 + coverage, ranges: whole(folded, 0, needle.length) };
  }

  let index = folded.text.indexOf(needle);
  if (index >= 0) {
    let first = index;
    let firstWordStart = isWordStart(folded.text, first);
    while (index >= 0 && !firstWordStart) {
      index = folded.text.indexOf(needle, index + 1);
      if (index >= 0) {
        first = index;
        firstWordStart = isWordStart(folded.text, first);
      }
    }
    return {
      score: (firstWordStart ? 0.75 : 0.6) + coverage,
      ranges: whole(folded, first, first + needle.length),
    };
  }

  // Subsequence: letters in order, skipping spaces in the query.
  const indices: number[] = [];
  let searchFrom = 0;
  let bonus = 0;
  let previous = -2;
  let letters = 0;
  for (const char of needle) {
    if (/\s/u.test(char)) continue;
    const found = folded.text.indexOf(char, searchFrom);
    if (found < 0) return null;
    letters++;
    if (isWordStart(folded.text, found)) bonus++;
    if (found === previous + 1) bonus++;
    indices.push(found);
    previous = found;
    searchFrom = found + 1;
  }
  if (letters === 0) return { score: 0, ranges: [] };
  const score = 0.1 + (0.4 * bonus) / (2 * letters);
  return { score: Math.min(0.5, score), ranges: rangesOf(folded, indices) };
}

/** Whether any of `texts` matches, choosing its cleanest match: the best score among them. */
export function matchAny(texts: readonly string[], query: string): MatchResult | null {
  let best: MatchResult | null = null;
  for (const text of texts) {
    const result = matchText(text, query);
    if (result && (!best || result.score > best.score)) best = result;
  }
  return best;
}
