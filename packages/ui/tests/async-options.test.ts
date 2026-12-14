// Async suggestions: debounce typing, abort a stale request, drop its response even when the loader
// ignores the signal, and expose idle/loading/empty/error.

import { expect, test } from "bun:test";

import {
  createAsyncOptions,
  type AsyncOptionsChangeReason,
  type AsyncOptionsLoader,
} from "../lib/async-options";

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

test("debounce coalesces rapid queries and exposes loading then success", async () => {
  const calls: string[] = [];
  const reasons: AsyncOptionsChangeReason[] = [];
  const options = createAsyncOptions<string>({
    debounce: 10,
    load: async (query) => {
      calls.push(query);
      await wait(1);
      return [`${query}!`];
    },
  });
  options.subscribe((_state, reason) => reasons.push(reason));

  options.setQuery("a");
  options.setQuery("ab");
  options.setQuery("abc");

  expect(options.getState()).toMatchObject({ query: "abc", status: "loading", items: [] });
  expect(calls).toEqual([]);
  await wait(40);
  expect(calls).toEqual(["abc"]);
  expect(options.getState()).toEqual({
    query: "abc",
    status: "idle",
    items: ["abc!"],
    error: null,
  });
  expect(reasons).toEqual(["loading", "loading", "loading", "success"]);
  options.dispose();
});

test("a query shorter than minLength loads nothing and rests idle", async () => {
  let calls = 0;
  const options = createAsyncOptions<string>({
    debounce: 5,
    minLength: 2,
    load: async (query) => {
      calls++;
      return [query];
    },
  });

  options.setQuery("a");
  await wait(20);
  expect(calls).toBe(0);
  expect(options.getState()).toEqual({ query: "a", status: "idle", items: [], error: null });

  options.setQuery("ab");
  await wait(20);
  expect(calls).toBe(1);
  expect(options.getState().items).toEqual(["ab"]);
  options.dispose();
});

test("no results rest empty, and an error keeps the items and retries on the same query", async () => {
  let fail = false;
  const options = createAsyncOptions<string>({
    debounce: 5,
    load: async (query) => {
      if (fail) throw new Error("offline");
      return query === "none" ? [] : [query];
    },
  });

  options.setQuery("none");
  await wait(20);
  expect(options.getState()).toMatchObject({ query: "none", status: "empty", items: [] });

  options.setQuery("apple");
  await wait(20);
  expect(options.getState()).toMatchObject({ status: "idle", items: ["apple"] });

  fail = true;
  options.setQuery("pear");
  await wait(20);
  expect(options.getState().status).toBe("error");
  expect(options.getState().items).toEqual(["apple"]);
  expect((options.getState().error as Error).message).toBe("offline");

  fail = false;
  options.setQuery("pear");
  await wait(20);
  expect(options.getState()).toMatchObject({ query: "pear", status: "idle", items: ["pear"] });
  options.dispose();
});

test("a newer query aborts the stale request and drops its response even if the loader ignores the signal", async () => {
  const first = deferred<readonly string[]>();
  const second = deferred<readonly string[]>();
  const signals: AbortSignal[] = [];
  const load: AsyncOptionsLoader<string> = (query, { signal }) => {
    signals.push(signal);
    return query === "first" ? first.promise : second.promise;
  };
  const options = createAsyncOptions<string>({ debounce: 5, load });

  options.setQuery("first");
  await wait(15);
  expect(signals.length).toBe(1);
  expect(signals[0]!.aborted).toBe(false);

  options.setQuery("second");
  expect(signals[0]!.aborted).toBe(true);
  // The stale answer lands during the new query's debounce: it must be ignored.
  first.resolve(["stale"]);
  await Promise.resolve();
  expect(options.getState()).toMatchObject({ query: "second", status: "loading", items: [] });

  await wait(15);
  expect(signals.length).toBe(2);
  second.resolve(["fresh"]);
  await wait(1);
  expect(options.getState()).toEqual({
    query: "second",
    status: "idle",
    items: ["fresh"],
    error: null,
  });

  // Resolving the old request again later changes nothing.
  first.resolve(["stale again"]);
  await wait(1);
  expect(options.getState().items).toEqual(["fresh"]);
  options.dispose();
});

test("reload skips the debounce and cancels the request in flight", async () => {
  const pending = deferred<readonly string[]>();
  let calls = 0;
  const options = createAsyncOptions<string>({
    debounce: 1000,
    load: async (query) => {
      calls++;
      if (calls === 1) return pending.promise;
      return [`${query} ${calls}`];
    },
  });

  options.setQuery("apple");
  await wait(5);
  expect(calls).toBe(0);
  options.reload();
  expect(calls).toBe(1);
  expect(options.getState().status).toBe("loading");

  options.reload();
  await wait(1);
  expect(calls).toBe(2);
  expect(options.getState().items).toEqual(["apple 2"]);
  pending.resolve(["stale"]);
  await wait(1);
  expect(options.getState().items).toEqual(["apple 2"]);
  options.dispose();
});

test("cancel aborts and rests idle with the current items; dispose stops notifications", async () => {
  let signal: AbortSignal | undefined;
  const pending = deferred<readonly string[]>();
  const options = createAsyncOptions<string>({
    debounce: 5,
    load: async (_query, context) => {
      signal = context.signal;
      return pending.promise;
    },
  });

  options.setQuery("apple");
  await wait(15);
  expect(signal?.aborted).toBe(false);
  options.cancel();
  expect(signal?.aborted).toBe(true);
  expect(options.getState()).toMatchObject({ query: "apple", status: "idle", items: [] });

  let notified = 0;
  options.subscribe(() => notified++);
  options.setQuery("pear");
  options.dispose();
  await wait(20);
  expect(signal?.aborted).toBe(true);
  expect(notified).toBe(1);
  expect(options.getState().query).toBe("pear");
  pending.resolve(["late"]);
  await wait(1);
  expect(notified).toBe(1);
});
