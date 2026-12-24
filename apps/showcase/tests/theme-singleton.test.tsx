// The repo resolves the installed theme path and the package entry to one file. Theme state is a
// module singleton, so the two specifiers must be that same module.
// eslint-disable-next-line import/no-duplicates -- the two specifiers are the point: they must be one module.
import { selectTheme as fromPackage } from "@shadcn-nsh/theme";
import { expect, test } from "nsh/test";

// eslint-disable-next-line import/no-duplicates -- the two specifiers are the point: they must be one module.
import { selectTheme as fromApp } from "@/lib/ui/theme";

test("the installed theme path and the package name are one module", () => {
  expect(fromApp).toBe(fromPackage);
});
