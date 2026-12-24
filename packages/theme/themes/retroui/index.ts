/** RetroUI as a sparse override over `base`. */
import { defineTheme } from "../../schema";
import { base } from "../nsh-gallery";

export const retroui = defineTheme({
  id: "retroui",
  label: "RetroUI",
  extends: base,
  tokens: { radius: { control: 9 } },
});

export default retroui;
