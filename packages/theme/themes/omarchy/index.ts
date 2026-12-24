/** Omarchy as a sparse override over `base`. */
import { defineTheme } from "../../schema";
import { base } from "../nsh-gallery";

export const omarchy = defineTheme({
  id: "omarchy",
  label: "Omarchy",
  extends: base,
  tokens: { radius: { control: 9 } },
});

export default omarchy;
