// Suggestions loaded asynchronously: debounce typing, abort a stale request, and expose one
// status — idle, loading, empty or error — as plain snapshots a control can mirror into signals.

/** What an async suggestions source is doing: resting with items (`idle`), waiting, none, or failed. */
export type AsyncOptionsStatus = "idle" | "loading" | "empty" | "error";

/** One immutable snapshot of the source. */
export interface AsyncOptionsState<T> {
  /** The query the state is for. */
  readonly query: string;
  readonly status: AsyncOptionsStatus;
  /** The current suggestions; previous ones stay while a newer query loads. */
  readonly items: readonly T[];
  /** Why the last load failed, while `status` is `error`. */
  readonly error: unknown;
}

/** Why the snapshot changed. */
export type AsyncOptionsChangeReason =
  | "query"
  | "loading"
  | "success"
  | "error"
  | "cancel"
  | "dispose";

/** What `load` gets besides the query: the signal of its request, aborted when it goes stale. */
export interface AsyncOptionsLoadContext {
  readonly signal: AbortSignal;
}

/** How a source loads suggestions. */
export type AsyncOptionsLoader<T> = (
  query: string,
  context: AsyncOptionsLoadContext,
) => Promise<readonly T[] | void>;

/** Options of `createAsyncOptions`. */
export interface AsyncOptionsOptions<T> {
  /** Fetches suggestions for a query; the request is aborted when the query changes or it is cancelled. */
  load: AsyncOptionsLoader<T>;
  /** Milliseconds to wait after typing before loading.
   * @default 200
   */
  debounce?: number;
  /** The query to start with.
   * @default ""
   */
  query?: string;
  /** Load the starting query at once (without waiting for the debounce). A starting query that is
   * not empty is loaded after the debounce unless this is true.
   * @default false
   */
  immediate?: boolean;
  /** Queries shorter than this load nothing and rest `idle`.
   * @default 0
   */
  minLength?: number;
}

/** A controller over one async suggestions source. */
export interface AsyncOptionsController<T> {
  /** The current snapshot. */
  getState: () => AsyncOptionsState<T>;
  /** Hear each change; returns an unsubscribe function. */
  subscribe: (
    listener: (state: AsyncOptionsState<T>, reason: AsyncOptionsChangeReason) => void,
  ) => () => void;
  /** Change the query: clears what the old query scheduled, shows `loading` when it will load, and
   * loads after the debounce. The same query while loading or settled is left alone; after an
   * error it retries. */
  setQuery: (query: string) => void;
  /** Load the current query now, dropping the debounce and any request in flight. */
  reload: () => void;
  /** Stop waiting and abort the request in flight; the state rests `idle` with its current items. */
  cancel: () => void;
  /** Cancel and stop listening; nothing loads or notifies afterwards. */
  dispose: () => void;
}

function isAbortError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "name" in error &&
    (error as { name?: unknown }).name === "AbortError"
  );
}

/**
 * Create an async suggestions source. `setQuery` starts `loading` immediately, waits the debounce,
 * then calls `load`; a newer query aborts the old request and drops its result even if the loader
 * ignores the signal. A successful load empty of items has status `empty`; a failed one `error`.
 */
export function createAsyncOptions<T>(options: AsyncOptionsOptions<T>): AsyncOptionsController<T> {
  const debounce = Math.max(0, options.debounce ?? 200);
  const minLength = Math.max(0, options.minLength ?? 0);
  let state: AsyncOptionsState<T> = {
    query: options.query ?? "",
    status: "idle",
    items: [],
    error: null,
  };
  let timer: ReturnType<typeof setTimeout> | undefined;
  let controller: AbortController | undefined;
  let request = 0;
  let disposed = false;
  let pending = false;
  const listeners = new Set<
    (state: AsyncOptionsState<T>, reason: AsyncOptionsChangeReason) => void
  >();

  const emit = (reason: AsyncOptionsChangeReason) => {
    if (disposed) return;
    for (const listener of [...listeners]) listener(state, reason);
  };

  const clearTimer = () => {
    if (timer !== undefined) {
      clearTimeout(timer);
      timer = undefined;
    }
    pending = false;
  };

  const stop = () => {
    clearTimer();
    if (controller) {
      controller.abort();
      controller = undefined;
    }
    request++;
  };

  const write = (next: Omit<AsyncOptionsState<T>, "query">, reason: AsyncOptionsChangeReason) => {
    state = { query: state.query, ...next };
    emit(reason);
  };

  const run = (query: string) => {
    clearTimer();
    if (disposed) return;
    if (query.length < minLength) {
      stop();
      state = { query, status: "idle", items: [], error: null };
      emit("query");
      return;
    }
    if (controller) controller.abort();
    const own = new AbortController();
    controller = own;
    const token = ++request;
    if (state.status !== "loading" || state.query !== query) {
      write({ status: "loading", items: state.items, error: null }, "loading");
    }
    let result: Promise<readonly T[] | void>;
    try {
      result = Promise.resolve(options.load(query, { signal: own.signal }));
    } catch (error) {
      result = Promise.reject(error);
    }
    result.then(
      (items) => {
        if (disposed || token !== request || own.signal.aborted) return;
        if (controller === own) controller = undefined;
        const next = items ? Array.from(items) : [];
        state = {
          query,
          status: next.length === 0 ? "empty" : "idle",
          items: next,
          error: null,
        };
        emit("success");
      },
      (error: unknown) => {
        if (disposed || token !== request || own.signal.aborted || isAbortError(error)) return;
        if (controller === own) controller = undefined;
        state = { query, status: "error", items: state.items, error };
        emit("error");
      },
    );
  };

  const schedule = (query: string, delay: number) => {
    if (delayedQuery === query && (pending || state.status === "loading")) return;
    stop();
    delayedQuery = query;
    if (query.length < minLength) {
      state = { query, status: "idle", items: [], error: null };
      emit("query");
      return;
    }
    pending = true;
    // Show loading while waiting for the debounce, keeping the items on screen until the answer.
    state = { query, status: "loading", items: state.items, error: null };
    emit("loading");
    timer = setTimeout(() => {
      timer = undefined;
      pending = false;
      run(query);
    }, delay);
  };

  let delayedQuery: string | undefined;

  const setQuery = (query: string) => {
    if (disposed) return;
    if (query === state.query) {
      if (pending || state.status === "loading" || state.status !== "error") return;
    }
    if (query.length < minLength) {
      stop();
      delayedQuery = query;
      state = { query, status: "idle", items: [], error: null };
      emit("query");
      return;
    }
    schedule(query, debounce);
  };

  const cancel = () => {
    if (disposed) return;
    stop();
    delayedQuery = undefined;
    if (state.status === "loading")
      write({ status: "idle", items: state.items, error: null }, "cancel");
    else emit("cancel");
  };

  const reload = () => {
    if (disposed) return;
    stop();
    delayedQuery = state.query;
    if (state.query.length < minLength) {
      state = { query: state.query, status: "idle", items: [], error: null };
      emit("query");
      return;
    }
    run(state.query);
  };

  const dispose = () => {
    if (disposed) return;
    stop();
    disposed = true;
    listeners.clear();
  };

  const initial = state.query;
  if (initial.length >= minLength && (initial !== "" || options.immediate)) {
    delayedQuery = initial;
    if (options.immediate) run(initial);
    else schedule(initial, debounce);
  }

  return {
    getState: () => state,
    subscribe: (listener) => {
      if (disposed) return () => {};
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    setQuery,
    reload,
    cancel,
    dispose,
  };
}
