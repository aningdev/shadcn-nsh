/** WebTUI as a sparse override over `base`. */
import { defineTheme } from "../../schema";
import { base } from "../nsh-gallery";

export const webtui = defineTheme({
  id: "webtui",
  label: "WebTUI",
  extends: base,
  tokens: { radius: { control: 9 } },
});

export default webtui;
