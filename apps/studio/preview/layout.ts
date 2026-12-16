// The preview pane's responsive board: two columns once its usable width reaches 760 points,
// one below it. Card-like children share `itemStyle`, so each column stretches to fill its half.
import { type ViewStyle, windowSize } from "nsh";

/** The preview pane's width after the configuration column and its padding on desktop. */
export function previewWidth(): number {
  const width = windowSize().width;
  return width >= 760 ? width - 320 - 1 - 40 : width - 32;
}

/** Whether the preview board has room for two columns. */
export function twoColumns(): boolean {
  return previewWidth() >= 760;
}

export function boardStyle(): ViewStyle {
  return {
    width: "100%",
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "flex-start",
    gap: 16,
  };
}

export function itemStyle(): ViewStyle {
  return {
    flexBasis: twoColumns() ? "45%" : "100%",
    flexGrow: 1,
    minWidth: 0,
  };
}
