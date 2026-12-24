/** Arwes as a sparse override over `base`. */
import { defineTheme } from "../../schema";
import { base } from "../nsh-gallery";

export const arwes = defineTheme({
  id: "arwes",
  label: "Arwes",
  extends: base,
  tokens: { radius: { control: 9 } },
});

export default arwes;
