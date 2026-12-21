/**
 * Wraps every level-two markdown section in `<Section name="…">` so the new component pages can
 * choose how each section is drawn while the existing `/docs` pages keep the same DOM (their MDX
 * mapping renders `Section` as a fragment). Under `## Examples`, every level-three group becomes
 * an `<Example>` card; the old pages render that as a fragment too.
 *
 * `## Composition` is also cloned into the start of `## API` as `<ApiComposition>`, so the new
 * component page can put both under one collapsed API block without changing their order on the
 * old docs pages (the old mapping renders the clone as `null`).
 */
type AstNode = {
  type?: string;
  depth?: number;
  value?: string;
  name?: string;
  attributes?: unknown[];
  children?: AstNode[];
  [key: string]: unknown;
};

type AstRoot = { type?: string; children?: AstNode[] };

function textOf(node: AstNode): string {
  if (typeof node.value === "string") return node.value;
  return (node.children ?? []).map(textOf).join("");
}

function cloneAst<T>(value: T): T {
  if (Array.isArray(value)) return value.map((item) => cloneAst(item)) as T;
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(value as Record<string, unknown>)) {
      out[key] = cloneAst(item);
    }
    return out as T;
  }
  return value;
}

function jsxElement(name: string, children: AstNode[], extra: Partial<AstNode> = {}): AstNode {
  return {
    type: "mdxJsxFlowElement",
    name,
    attributes: [],
    children,
    ...extra,
  };
}

function section(name: string, children: AstNode[]): AstNode {
  return jsxElement("Section", children, {
    attributes: [{ type: "mdxJsxAttribute", name: "name", value: name }],
  });
}

function sectionName(node: AstNode): string | undefined {
  if (node.type !== "mdxJsxFlowElement" || node.name !== "Section") return undefined;
  for (const attribute of node.attributes ?? []) {
    const attr = attribute as { name?: string; value?: unknown };
    if (attr.name === "name" && typeof attr.value === "string") return attr.value;
  }
  return undefined;
}

/** Groups `###` heading runs inside an Examples section into `<Example>` cards. */
function wrapExamples(children: AstNode[]): AstNode[] {
  const out: AstNode[] = [];
  let card: AstNode[] | null = null;
  const flush = () => {
    if (card) {
      out.push(jsxElement("Example", card));
      card = null;
    }
  };
  for (const node of children) {
    if (node.type === "heading" && node.depth === 3) {
      flush();
      card = [node];
    } else if (card) {
      card.push(node);
    } else {
      out.push(node);
    }
  }
  flush();
  return out;
}

export function remarkSections() {
  return (tree: AstRoot) => {
    if (!tree || tree.type !== "root" || !Array.isArray(tree.children)) return;

    const result: AstNode[] = [];
    let currentName: string | null = null;
    let currentChildren: AstNode[] | null = null;

    const flush = () => {
      if (currentName !== null && currentChildren !== null) {
        result.push(section(currentName, currentChildren));
      }
      currentName = null;
      currentChildren = null;
    };

    for (const node of tree.children) {
      if (node.type === "heading" && node.depth === 2) {
        flush();
        currentName = textOf(node).trim();
        currentChildren = [node];
      } else if (currentChildren) {
        currentChildren.push(node);
      } else {
        result.push(node);
      }
    }
    flush();

    const sections = result.filter((node) => sectionName(node) !== undefined);
    const examples = sections.find((node) => sectionName(node) === "Examples");
    if (examples?.children) examples.children = wrapExamples(examples.children);

    const composition = sections.find((node) => sectionName(node) === "Composition");
    const api = sections.find((node) => sectionName(node) === "API");
    if (composition?.children && api?.children) {
      api.children = [
        jsxElement("ApiComposition", cloneAst(composition.children)),
        ...api.children,
      ];
    }

    tree.children = result;
  };
}
