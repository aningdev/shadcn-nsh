// The repo resolves the installed theme path and the package entry to one file. Theme state is a
// module singleton, so the two specifiers must be that same module.
import { selectTheme as fromPackage } from "@shadcn-nsh/theme";
import { expect, test } from "nsh/test";

import { selectTheme as fromApp } from "@/lib/ui/theme";

test("the installed theme path and the package name are one module", () => {
  expect(fromApp).toBe(fromPackage);
});
