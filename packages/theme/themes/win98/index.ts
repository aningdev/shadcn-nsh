/** 98.css as a sparse override over `base`. */
import { defineTheme } from "../../schema";
import { base } from "../nsh-gallery";

export const win98 = defineTheme({
  id: "win98",
  label: "98.css",
  extends: base,
  tokens: { radius: { control: 9 } },
});

export default win98;
