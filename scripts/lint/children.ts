/**
 * Children build once, for every control: each read of `props.children` builds the children again
 * (new native views, see https://nsh.dev/docs/jsx-and-components), so a control reads them once,
 * in the place where the children go: the JSX that draws them, or the element it hands to the
 * host that draws them.
 *
 * What the control wants of them besides drawing — a string is its text, drawn in a `Text` — is
 * asked of that one read, through `AsText` (`packages/ui/lib/utils.tsx`) where a `Text` is the
 * difference — a forward in the child position, `<AsText …>{props.children}</AsText>`, whose own
 * read is where it draws them — or through a value that reads them once,
 * `const kids = computed(() => props.children)`, so later `kids()` calls share the same build and
 * a branch on the kind (`<If when={typeof kids() === "string"} else={kids()}>`) switches hosts
 * when the child changes between a string and an element.
 *
 * The rule covers every `.tsx` under `packages/ui` and `packages/ui/lib` (#55). In one:
 *   - a component reads `props.children` at most once;
 *   - the read sits in the component's own body, in a function that runs where it is written
 *     (`(() => …)()`), or in a `computed(() => …)` callback; an ordinary function kept for later
 *     (a thunk, a getter, a callback) reads the children again on every call, and calling it two
 *     or more times is a repeated read even with a `children-lint:` comment;
 *   - `computed` sits inside the Provider whose context the children read, or its first read
 *     happens inside that Provider.
 *
 * One read may sit in an ordinary function kept for later when the place it runs is the only
 * place the children may be built: a portal's content builder, which `nsh/base` makes on each
 * opening (`Popover`'s `#[prop(lazy)] children`), so building them while it is closed would build
 * views nobody shows. That read — and only that one — carries a `children-lint: <why>` comment on
 * its line or the line before; it still counts as the component's one read, so a second read or
 * repeated calls to the function remain violations. The comment is required: it is how the next
 * reader learns why the read is there.
 */
import fs from "node:fs";
import path from "node:path";

import { columnAt, lineAt, type Node, parseSource } from "./source";

/** The directories whose every component is checked: the controls, and the parts they share. */
const DIRS = ["packages/ui", "packages/ui/lib"] as const;

/** Every `.tsx` under `dirs` (`root` prefixes the paths), sorted: a new component is checked
 * without anyone listing it. */
export function files(root: string): string[] {
  return DIRS.flatMap((dir) =>
    fs
      .readdirSync(path.join(root, dir), { withFileTypes: true })
      .filter((entry) => entry.isFile() && entry.name.endsWith(".tsx"))
      .map((entry) => `${dir}/${entry.name}`),
  ).toSorted();
}

/** One file's finding: where, the component, and what is wrong with its read. */
export interface Violation {
  file: string;
  line: number;
  column: number;
  /** The component the read belongs to. */
  where: string;
  /** `count`: more than one read in the component; `nested`: a read inside a function kept for
   * later. */
  kind: "count" | "nested";
  /** How many reads (`count`). */
  reads: number;
}

const FUNCTIONS = new Set(["FunctionDeclaration", "FunctionExpression", "ArrowFunctionExpression"]);

/** The name a function's first parameter gives its props (`props`), when it is a plain name. */
function propName(node: Node): string | undefined {
  const params = node.params as Node[] | undefined;
  const first = params?.[0];
  return first?.type === "Identifier" ? (first.name as string) : undefined;
}

/** Whether `node` is a function whose body can hold a read. */
function isFunctionNode(node: Node | null | undefined): boolean {
  return node != null && FUNCTIONS.has(node.type);
}

/** The function's name, or `the component` for an arrow bound to nothing. */
function functionName(node: Node): string {
  const id = node.id as Node | null | undefined;
  return id?.type === "Identifier" ? (id.name as string) : "the component";
}

/** The name of a member's property: `children`, or `"children"` when it is computed. */
function memberName(node: Node): string | undefined {
  const property = node.property as Node | undefined;
  if (!property) return undefined;
  if (node.computed === true) {
    return property.type === "Literal" ? String(property.value) : undefined;
  }
  return property.type === "Identifier" ? (property.name as string) : undefined;
}

/** A callee without the parentheses around it: `(() => { … })()` calls the arrow. */
function unwrapParens(node: Node | undefined): Node | undefined {
  let current = node;
  while (current?.type === "ParenthesizedExpression")
    current = current.expression as Node | undefined;
  return current;
}

const SANCTIONED = "children-lint:";

/** Whether a comment on `line`, or the line before, sanctions a read kept for later (`line` is 1-based). */
function sanctioned(lines: string[], line: number): boolean {
  return (
    (lines[line - 1] ?? "").includes(SANCTIONED) || (lines[line - 2] ?? "").includes(SANCTIONED)
  );
}

/** Every read of `props.children` in `source` that is more than one, or that sits in a function
 * kept for later. */
export function violations(source: string, file: string): Violation[] {
  const parsed = parseSource(file, source);
  const lines = source.split("\n");
  const program = parsed.program as unknown as Node;
  const found: Violation[] = [];
  const stack: Node[] = [];
  // The functions that run where they are written (`(() => …)()`): a read inside one is a read now.
  const inline = new Set<Node>();
  // The callbacks `computed` caches: a read inside one is the component's one build, however many
  // times the computed value is read afterwards.
  const computedCallbacks = new Set<Node>();
  // The function-valued names each function scope binds: a later call to one can rebuild children.
  const bindings = new Map<Node, Map<string, Node>>();
  const bind = (scope: Node, name: string, fn: Node) => {
    let names = bindings.get(scope);
    if (!names) {
      names = new Map();
      bindings.set(scope, names);
    }
    if (!names.has(name)) names.set(name, fn);
  };

  /** Collect function-valued bindings in their own scope. */
  const collect = (node: unknown, scope: Node) => {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) {
      for (const item of node) collect(item, scope);
      return;
    }
    const current = node as Node;
    if (typeof current.type !== "string") return;
    const isFunction = isFunctionNode(current);
    if (isFunction && current.type === "FunctionDeclaration") {
      const id = current.id as Node | undefined;
      if (id?.type === "Identifier") bind(scope, id.name as string, current);
    }
    if (current.type === "VariableDeclarator") {
      const id = current.id as Node | undefined;
      const init = unwrapParens(current.init as Node | undefined);
      if (id?.type === "Identifier" && init && isFunctionNode(init)) {
        bind(scope, id.name as string, init);
      }
    }
    const inner = isFunction ? current : scope;
    for (const [key, value] of Object.entries(current)) {
      if (key === "type" || key === "start" || key === "end") continue;
      collect(value, inner);
    }
  };
  collect(program, program);

  /** The function-valued binding `name` resolves to from `scopes`. */
  const resolve = (scopes: Node[], name: string): Node | undefined => {
    for (let i = scopes.length - 1; i >= 0; i -= 1) {
      const fn = bindings.get(scopes[i])?.get(name);
      if (fn) return fn;
    }
    return bindings.get(program)?.get(name);
  };

  /** Mark the function `computed` wraps so its read is a cached value, not a repeated build. */
  const findComputed = (node: unknown, scopes: Node[]) => {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) {
      for (const item of node) findComputed(item, scopes);
      return;
    }
    const current = node as Node;
    if (typeof current.type !== "string") return;
    const nextScopes = isFunctionNode(current) ? [...scopes, current] : scopes;
    if (current.type === "CallExpression") {
      const callee = unwrapParens(current.callee as Node | undefined);
      if (callee?.type === "Identifier" && callee.name === "computed") {
        const args = current.arguments as Node[] | undefined;
        const first = unwrapParens(args?.[0]);
        if (first && isFunctionNode(first)) computedCallbacks.add(first);
        else if (first?.type === "Identifier") {
          const fn = resolve(nextScopes, first.name as string);
          if (fn && isFunctionNode(fn)) computedCallbacks.add(fn);
        }
      }
    }
    for (const [key, value] of Object.entries(current)) {
      if (key === "type" || key === "start" || key === "end") continue;
      findComputed(value, nextScopes);
    }
  };
  findComputed(program, []);

  const callCounts = new Map<Node, { count: number; first: Node }>();
  const rawReads: {
    node: Node;
    owner: Node;
    intervening: Node[];
    sanctioned: boolean;
  }[] = [];

  /** The innermost function whose first parameter is `name`: the one that reads it. */
  const owner = (name: string) => {
    for (let i = stack.length - 1; i >= 0; i -= 1) if (propName(stack[i]) === name) return i;
    return -1;
  };

  const walk = (node: unknown) => {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) {
      for (const item of node) walk(item);
      return;
    }
    const current = node as Node;
    if (typeof current.type !== "string") return;

    const isFunction = isFunctionNode(current);
    if (isFunction) stack.push(current);

    if (current.type === "MemberExpression") {
      const object = current.object as Node | undefined;
      if (object?.type === "Identifier" && memberName(current) === "children") {
        const index = owner(object.name as string);
        if (index >= 0) {
          rawReads.push({
            node: current,
            owner: stack[index],
            intervening: stack.slice(index + 1),
            sanctioned: sanctioned(lines, lineAt(source, current.start)),
          });
        }
      }
    }

    if (current.type === "CallExpression") {
      const callee = unwrapParens(current.callee as Node | undefined);
      if (callee && isFunctionNode(callee)) {
        inline.add(callee);
      } else if (callee?.type === "Identifier") {
        const fn = resolve(stack, callee.name as string);
        if (fn && isFunctionNode(fn)) {
          const seen = callCounts.get(fn);
          if (seen) seen.count += 1;
          else callCounts.set(fn, { count: 1, first: current });
        }
      }
    }

    for (const [key, value] of Object.entries(current)) {
      if (key === "type" || key === "start" || key === "end") continue;
      walk(value);
    }

    if (isFunction) stack.pop();
  };

  walk(program);

  // The builds of each component, and where its first one is (the position reported).
  const reads = new Map<Node, { where: string; count: number; first: Node }>();
  const addBuilds = (buildOwner: Node, builds: number, first: Node) => {
    const seen = reads.get(buildOwner);
    if (seen) seen.count += builds;
    else reads.set(buildOwner, { where: functionName(buildOwner), count: builds, first });
  };

  for (const raw of rawReads) {
    // Inline functions and computed callbacks run their read once per build; every other function
    // kept between the read and its component rebuilds the children each time it is called.
    if (raw.intervening.every((fn) => inline.has(fn) || computedCallbacks.has(fn))) {
      addBuilds(raw.owner, 1, raw.node);
      continue;
    }
    const repeated = raw.intervening.find((fn) => (callCounts.get(fn)?.count ?? 0) >= 2);
    if (repeated) {
      const calls = callCounts.get(repeated)?.count ?? 2;
      addBuilds(raw.owner, calls, raw.node);
      continue;
    }
    if (raw.sanctioned) addBuilds(raw.owner, 1, raw.node);
    else {
      found.push({
        file,
        line: lineAt(source, raw.node.start),
        column: columnAt(source, raw.node.start),
        where: functionName(raw.owner),
        kind: "nested",
        reads: 1,
      });
    }
  }

  for (const { where, count: times, first } of reads.values()) {
    if (times < 2) continue;
    found.push({
      file,
      line: lineAt(source, first.start),
      column: columnAt(source, first.start),
      where,
      kind: "count",
      reads: times,
    });
  }
  return found;
}
