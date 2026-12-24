/** system.css as a sparse override over `base`. */
import { defineTheme } from "../../schema";
import { base } from "../nsh-gallery";

export const systemCss = defineTheme({
  id: "system-css",
  label: "system.css",
  extends: base,
  tokens: { radius: { control: 9 } },
});

export default systemCss;
