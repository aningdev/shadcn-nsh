// The site is written in English, so its demos speak English too: the components' own words
// (`locales/ui.yml`) would otherwise follow the browser's language and sit beside the demos'
// English data. Imported for its effect by `kit.tsx` and `stage.tsx`, which every demo uses.
import { setLocale } from "nsh/i18n";

setLocale("en-US");
