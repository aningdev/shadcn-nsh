import defaultMdxComponents from "fumadocs-ui/mdx";
import type { MDXComponents } from "mdx/types";
import type { ReactNode } from "react";

/** The old docs pages keep their own DOM: the section wrappers are transparent there. */
function Section({ children }: { children?: ReactNode }) {
  return <>{children}</>;
}

function Example({ children }: { children?: ReactNode }) {
  return <>{children}</>;
}

/** Only the new component page draws the Composition copy inside the API block. */
function ApiComposition() {
  return null;
}

export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    Section,
    Example,
    ApiComposition,
    ...components,
  } satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
