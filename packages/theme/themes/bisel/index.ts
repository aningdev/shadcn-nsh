/** Bisel as a sparse override over `base`. */
import { defineTheme } from "../../schema";
import { base } from "../nsh-gallery";

export const bisel = defineTheme({
  id: "bisel",
  label: "Bisel",
  extends: base,
  tokens: { radius: { control: 9 } },
});

export default bisel;
