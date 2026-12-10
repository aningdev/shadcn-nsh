import { colors } from "@shadcn-nsh/theme";
// ColorPicker: the official gallery's color scenes (`references/nsh/website/demos/el-color-picker.tsx`) with this
// library's parts — an area with its sliders, hue and opacity, the fields in the format the menu picks, presets, a
// field that opens the picker in a popover, and an overlay read over artwork.
import type { JSX } from "nsh";
import { signal, Text, View } from "nsh";
import { ColorPicker } from "nsh/base";

import { ColorPanel, ColorPopover, type ColorFormat } from "@/packages/ui/color-picker";

import { Caption, DemoCard, DemoPage, insetSurface } from "../kit";

// The presets are the app's content, not the interface's look.
const SWATCHES = [
  "#ef4444", // color: a swatch the user picks, not the interface's
  "#f97316", // color: a swatch the user picks, not the interface's
  "#eab308", // color: a swatch the user picks, not the interface's
  "#22c55e", // color: a swatch the user picks, not the interface's
  "#06b6d4", // color: a swatch the user picks, not the interface's
  "#3b82f6", // color: a swatch the user picks, not the interface's
  "#8b5cf6", // color: a swatch the user picks, not the interface's
  "#ec4899", // color: a swatch the user picks, not the interface's
];

const FORMATS: ColorFormat[] = ["hex", "rgb", "hsl", "hsb", "oklch"];

// The color model, which is the scene's own arithmetic: a color the user picks is not a theme role,
// so its channels are read and written here, not in the library.

/** The relative luminance at which black ink starts to read better than white on a color (sRGB's weights). */
const BLACK_INK_FROM = 0.36;

const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);

/** A `#rrggbbaa` color's channels, 0 to 1: red, green, blue, and the alpha (1 when it is left out). */
function channels(value: string): [number, number, number, number] {
  const hex = value.replace(/^#/, "");
  const at = (i: number) => parseInt(hex.slice(i, i + 2), 16) / 255;
  return [at(0), at(2), at(4), hex.length >= 8 ? at(6) : 1];
}

/** A number as a formatted field writes it: `decimals` places, its trailing zeros dropped. */
function numberText(v: number, decimals: number): string {
  const text = v.toFixed(decimals);
  const trimmed = text.includes(".") ? text.replace(/0+$/, "").replace(/\.$/, "") : text;
  return trimmed === "-0" ? "0" : trimmed;
}

/** The hue of an sRGB color, in degrees: `max` its largest channel, `delta` its largest less its smallest. */
function hue([r, g, b]: number[], max: number, delta: number): number {
  if (delta <= 0) return 0;
  const h =
    max === r ? ((g - b) / delta) % 6 : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4;
  return (h * 60 + 360) % 360;
}

/** A color the picker reported (`value`: `#rrggbbaa`) written as `format` writes it. */
function formatColor(value: string, format: ColorFormat): string {
  const hex = value.replace(/^#/, "").toLowerCase();
  const [r, g, b, a] = channels(value);
  const rgb = [r, g, b];
  const opaque = a >= 1;
  const tail = opaque ? "" : ` / ${numberText(a, 2)}`;
  const max = Math.max(...rgb);
  const min = Math.min(...rgb);
  const delta = max - min;
  switch (format) {
    case "hex":
      return `#${hex.slice(0, opaque ? 6 : 8)}`;
    case "rgb":
      return `rgb(${rgb.map((c) => Math.round(c * 255)).join(" ")}${tail})`;
    case "hsl": {
      const l = (max + min) / 2;
      const s = delta <= 0 ? 0 : delta / (1 - Math.abs(2 * l - 1));
      return `hsl(${numberText(hue(rgb, max, delta), 1)} ${numberText(s * 100, 1)}% ${numberText(l * 100, 1)}%${tail})`;
    }
    case "hsb": {
      const s = max <= 0 ? 0 : delta / max;
      return `hsb(${numberText(hue(rgb, max, delta), 1)} ${numberText(s * 100, 1)}% ${numberText(max * 100, 1)}%${tail})`;
    }
    case "oklch": {
      const [linR, linG, linB] = rgb.map(toLinear);
      const l = Math.cbrt(0.4122214708 * linR + 0.5363325363 * linG + 0.0514459929 * linB);
      const m = Math.cbrt(0.2119034982 * linR + 0.6806995451 * linG + 0.1073969566 * linB);
      const s = Math.cbrt(0.0883024619 * linR + 0.2817188376 * linG + 0.6299787005 * linB);
      const lightness = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
      const oa = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
      const ob = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
      const chroma = Math.hypot(oa, ob);
      const h = chroma < 1e-4 ? 0 : ((Math.atan2(ob, oa) * 180) / Math.PI + 360) % 360;
      return `oklch(${numberText(lightness * 100, 1)}% ${numberText(chroma, 3)} ${numberText(h, 1)}${tail})`;
    }
  }
}

/** Ink that reads on `value` (a color the user picks, not the theme's): black on a light one, white on a dark one. */
function inkOn(value: string): string {
  const [r, g, b] = channels(value).slice(0, 3).map(toLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > BLACK_INK_FROM ? "black" : "white"; // color: ink that reads on the user's colour
}

/** One format's text, named over it. */
function FormatLine(props: { format: ColorFormat; value: string }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 10, minHeight: 26 }}>
      <Text style={{ width: 52, fontSize: 12, color: colors.mutedForeground }}>{props.format}</Text>
      <Text
        style={{
          flex: 1,
          fontSize: 12.5,
          fontVariant: ["tabular-nums"],
          color: colors.foreground,
        }}
      >
        {formatColor(props.value, props.format)}
      </Text>
    </View>
  );
}

/** A label over its control. */
function Field(props: { label: string; detail: string; children: JSX.Element }) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={{ fontSize: 12.5, fontWeight: "500", color: colors.foreground }}>
        {props.label}
      </Text>
      <Text style={{ fontSize: 12, color: colors.mutedForeground }}>{props.detail}</Text>
      {props.children}
    </View>
  );
}

/** A wide swatch of the color at hand, on the checkerboard where it is translucent. */
function Preview(props: { value: string; height?: number; children?: JSX.Element }) {
  return (
    <View
      style={{
        height: props.height ?? 64,
        borderRadius: 10,
        backgroundColor: props.value,
        borderWidth: 1,
        borderColor: colors.line,
        justifyContent: "flex-end",
        padding: 10,
      }}
    >
      {props.children}
    </View>
  );
}

export function ColorPickerDemo() {
  const last = signal("—");

  const fill = signal("#6366f1ff"); // color: the picker's starting colour, the user's content
  const fillFormat = signal<ColorFormat>("hex");

  const accent = signal("#0ea5e9ff"); // color: the picker's accent, the user's content
  const accentFormat = signal<ColorFormat>("rgb");

  const overlay = signal("#0f172a8c"); // color: the overlay's colour, the user's content

  return (
    <DemoPage title="Color Picker" note={() => last()}>
      <DemoCard title="Fill" subtitle="The area, its sliders, the fields, the presets">
        <View style={{ gap: 12 }}>
          <Preview value={fill()}>
            <Text
              style={{ fontSize: 11, fontWeight: "600", letterSpacing: 0.6, color: inkOn(fill()) }}
            >
              {fillFormat() === "hex"
                ? formatColor(fill(), "hex")
                : formatColor(fill(), fillFormat())}
            </Text>
          </Preview>
          <ColorPicker
            value={fill()}
            format={fillFormat()}
            onChange={({ value }) => fill.set(value)}
            onChangeEnd={({ formatted }) => last.set(`Fill color: ${formatted}`)}
          >
            <ColorPanel
              name="Fill color"
              value={fill()}
              format={fillFormat()}
              onFormatChange={(format) => {
                fillFormat.set(format);
                last.set(`Fill fields: ${format}`);
              }}
              alpha
              swatches={SWATCHES}
            />
          </ColorPicker>
        </View>
      </DemoCard>

      <DemoCard title="Formats" subtitle="One color read five ways; the field opens the picker">
        <View style={{ gap: 12 }}>
          <View>
            <Each of={FORMATS}>
              {(format) => <FormatLine format={format()} value={accent()} />}
            </Each>
          </View>
          <Field label="Accent color" detail="Links, focus rings and primary buttons">
            <ColorPopover
              name="Accent color"
              value={accent()}
              format={accentFormat()}
              onValueChange={({ value }) => accent.set(value)}
              onFormatChange={(format) => accentFormat.set(format)}
              onValueCommit={({ formatted }) => last.set(`Accent ${formatted}`)}
            />
          </Field>
        </View>
      </DemoCard>

      <DemoCard title="Overlay" subtitle="Darken what is under it so the headline still reads">
        <View
          style={{
            ...insetSurface(),
            height: 150,
            justifyContent: "flex-end",
            padding: 16,
            overflow: "hidden",
            borderRadius: 10,
          }}
        >
          {/* The artwork is drawn from the theme, so the page paints the same every run. */}
          <View
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: colors.primary,
            }}
          />
          <View
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: colors.muted,
              opacity: 0.35,
            }}
          />
          <View
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: overlay(),
            }}
          />
          <Text
            style={{
              fontSize: 11,
              fontWeight: "600",
              letterSpacing: 0.6,
              color: inkOn(overlay()),
              opacity: 0.8,
            }}
          >
            NEW SEASON
          </Text>
          <Text style={{ fontSize: 18, fontWeight: "600", color: inkOn(overlay()) }}>
            Spring collection
          </Text>
        </View>
        <View style={{ gap: 10, marginTop: 12 }}>
          <ColorPopover
            name="Banner overlay"
            value={overlay()}
            format="rgb"
            alpha
            onValueChange={({ value }) => overlay.set(value)}
            onFormatChange={() => {}}
            onValueCommit={({ formatted }) => last.set(`Overlay ${formatted}`)}
          />
          <Caption>{`Overlay ${formatColor(overlay(), "rgb")}; the headline's ink follows it`}</Caption>
        </View>
      </DemoCard>
    </DemoPage>
  );
}
