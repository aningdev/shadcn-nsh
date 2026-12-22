import { describe, expect, test } from "bun:test";

import {
  isNotFound,
  parseRegistry,
  parseRegistryIndex,
  parseRegistryItem,
  RegistryShapeError,
} from "./registry-schema";

const item = {
  name: "button",
  type: "registry:ui",
  title: "Button",
  registryDependencies: ["theme"],
  files: [
    { path: "packages/ui/button.tsx", type: "registry:ui", target: "components/ui/button.tsx" },
  ],
};

describe("parseRegistryItem", () => {
  test("keeps the fields in the order they were written", () => {
    const parsed = parseRegistryItem(item, "item");
    expect(JSON.stringify(parsed)).toBe(JSON.stringify(item));
  });

  test("carries free-form meta, checking its platform", () => {
    const withMeta = {
      name: "button",
      type: "registry:ui",
      title: "Button",
      meta: { platform: "mobile", note: "touch" },
      registryDependencies: ["theme"],
      files: item.files,
    };
    expect(JSON.stringify(parseRegistryItem(withMeta, "item"))).toBe(JSON.stringify(withMeta));
    expect(parseRegistryItem({ ...item, meta: {} }, "item").meta).toEqual({});
    expect(() => parseRegistryItem({ ...item, meta: "desktop" }, "item")).toThrow(
      "item: meta: expected an object",
    );
    expect(() => parseRegistryItem({ ...item, meta: { platform: "tablet" } }, "item")).toThrow(
      'item: meta.platform: expected "desktop" or "mobile"',
    );
  });

  test("names the place that has the wrong shape", () => {
    expect(() => parseRegistryItem({ ...item, files: [] }, "registry.json: items[0]")).toThrow(
      "registry.json: items[0]: no files",
    );
    expect(() =>
      parseRegistryItem({ ...item, files: [{ path: 1, type: "registry:ui" }] }, "item"),
    ).toThrow(RegistryShapeError);
    expect(() => parseRegistryItem({ ...item, type: "module" }, "item")).toThrow(
      'type "module" is not a registry: type',
    );
    expect(() => parseRegistryItem({ name: "package", private: true }, "item")).toThrow(
      RegistryShapeError,
    );
  });

  test("accepts base64 and rejects any other encoding", () => {
    const binary = {
      ...item,
      files: [{ ...item.files[0]!, content: "YQ==", encoding: "base64" }],
    };
    expect(parseRegistryItem(binary, "item").files[0]?.encoding).toBe("base64");
    expect(() =>
      parseRegistryItem({ ...item, files: [{ ...item.files[0]!, encoding: "utf8" }] }, "item"),
    ).toThrow('item: files[0].encoding: expected "base64"');
  });

  test("rejects empty, absolute, or parent-traversing file targets", () => {
    for (const target of ["", "  ", "/etc/passwd", "C:\\evil.tsx", "../escape.tsx", "a/../../b"]) {
      expect(() =>
        parseRegistryItem(
          {
            ...item,
            files: [{ path: "packages/ui/button.tsx", type: "registry:ui", target }],
          },
          "item",
        ),
      ).toThrow(RegistryShapeError);
    }
  });
});

describe("parseRegistryIndex", () => {
  test("accepts a valid index and rejects malformed structures", () => {
    const valid = {
      name: "shadcn-nsh",
      homepage: "https://example.com",
      items: [
        {
          name: "button",
          type: "registry:ui",
          title: "Button",
          files: [
            {
              path: "packages/ui/button.tsx",
              type: "registry:ui",
              target: "components/ui/button.tsx",
            },
          ],
        },
      ],
    };
    expect(parseRegistryIndex(valid, "index.json")).toEqual(valid);
    expect(() => parseRegistryIndex(null, "index.json")).toThrow("index.json: not a JSON object");
    expect(() => parseRegistryIndex({ name: "r", homepage: "" }, "index.json")).toThrow(
      "index.json: no items list",
    );
    expect(() =>
      parseRegistryIndex({ name: "r", homepage: "", items: [{ name: "x" }] }, "index.json"),
    ).toThrow(RegistryShapeError);
    expect(() =>
      parseRegistryIndex(
        {
          name: "r",
          homepage: "",
          items: [
            {
              name: "evil",
              type: "registry:ui",
              files: [{ path: "x.tsx", type: "registry:ui", target: "../x.tsx" }],
            },
          ],
        },
        "index.json",
      ),
    ).toThrow(RegistryShapeError);
  });
});

describe("parseRegistry", () => {
  test("checks the name, the homepage and every item", () => {
    const registry = { name: "r", homepage: "https://example.com", items: [item] };
    expect(parseRegistry(registry, "registry.json")).toEqual(registry);
    expect(() => parseRegistry({ items: [item] }, "registry.json")).toThrow(
      "registry.json: name: expected a string",
    );
    expect(() => parseRegistry({ ...registry, items: [{}] }, "registry.json")).toThrow(
      "registry.json: items[0]",
    );
  });

  test("keeps a move whose from is gone and whose to is still installed", () => {
    const registry = {
      name: "r",
      homepage: "https://example.com",
      moved: [
        { from: "lib/ui/material-resolve.ts" },
        { from: "lib/ui/surface.tsx", to: "components/ui/button.tsx" },
      ],
      items: [item],
    };
    expect(parseRegistry(registry, "registry.json")).toEqual(registry);
    expect(
      parseRegistryIndex(
        { name: "r", homepage: "https://example.com", moved: registry.moved, items: [item] },
        "index.json",
      ).moved,
    ).toEqual(registry.moved);
  });

  test("rejects a move that is not a list, repeats a path, or names a live target wrong", () => {
    const registry = { name: "r", homepage: "https://example.com", items: [item] };
    expect(() =>
      parseRegistry({ ...registry, moved: { from: "lib/ui/a.tsx" } }, "registry.json"),
    ).toThrow("registry.json: moved: expected a list of moves");
    expect(() =>
      parseRegistry(
        {
          ...registry,
          moved: [
            { from: "lib/ui/a.tsx" },
            { from: "lib/ui/a.tsx", to: "components/ui/button.tsx" },
          ],
        },
        "registry.json",
      ),
    ).toThrow('registry.json: moved[1].from: "lib/ui/a.tsx" is already listed');
    expect(() =>
      parseRegistry(
        { ...registry, moved: [{ from: "components/ui/button.tsx" }] },
        "registry.json",
      ),
    ).toThrow('registry.json: moved[0].from "components/ui/button.tsx" is still a target');
    expect(() =>
      parseRegistry(
        { ...registry, moved: [{ from: "lib/ui/old.tsx", to: "lib/ui/missing.tsx" }] },
        "registry.json",
      ),
    ).toThrow('registry.json: moved[0].to "lib/ui/missing.tsx" is not a target');
  });
});

describe("isNotFound", () => {
  test("is true for ENOENT only", () => {
    expect(isNotFound(Object.assign(new Error("gone"), { code: "ENOENT" }))).toBe(true);
    expect(isNotFound(Object.assign(new Error("denied"), { code: "EACCES" }))).toBe(false);
    expect(isNotFound("ENOENT")).toBe(false);
  });
});
