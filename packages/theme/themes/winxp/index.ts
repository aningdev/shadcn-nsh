/** XP.css as a sparse override over `base`. */
import { defineTheme } from "../../schema";
import { base } from "../nsh-gallery";

export const winxp = defineTheme({
  id: "winxp",
  label: "XP.css",
  extends: base,
  tokens: { radius: { control: 9 } },
});

export default winxp;
