import { isDark } from "@shadcn-nsh/theme";
import { Image } from "nsh";

import brandMarkDark from "../../assets/brand-mark-dark.svg";
import brandMark from "../../assets/brand-mark.svg";

/** shadcn-nsh's own mark, in the ink of the appearance shown: `brand/`'s files, copied into
 * `assets` since an app ships only what is in its directory. */
export function BrandMark(props: { size: number }) {
  return (
    <Image
      src={isDark() ? brandMarkDark : brandMark}
      style={{ width: props.size, height: props.size, flexShrink: 0 }}
    />
  );
}
