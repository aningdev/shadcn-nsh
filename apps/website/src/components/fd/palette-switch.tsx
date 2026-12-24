"use client";

/**
 * The demos' theme, in the demo panel's toolbar: a dropdown of the palettes the demos offer
 * (`apps/showcase/lib/palettes.ts`), NSH Gallery (the one the demos are built with) first, and one of the accent
 * colors to try them under (`apps/showcase/lib/accents.ts`), the palette's own first. A choice goes into the
 * demo app's storage and the panels load again — a running app cannot see a later write
 * (`src/lib/palette.ts` says why).
 */
import { ChevronDown } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";

import { CONTROL_FOCUS, CONTROL_WIDTH } from "@/components/fd/toolbar";
import {
  chooseAccent,
  choosePalette,
  onDemoThemeChange,
  storedAccent,
  storedPalette,
} from "@/lib/palette";

import { ACCENT_COLORS, type AccentColor } from "../../../../showcase/lib/accents";
import { CORE_PALETTES, type PaletteId, PRESET_PALETTES } from "../../../../showcase/lib/palettes";

/** The accent switch's value for the palette's own primary: no entry in the demos' storage. */
const OWN_ACCENT = "theme";

type ToolbarOption = { id: string; label: string };

const optionOf = (option: ToolbarOption) => (
  <option key={option.id} value={option.id}>
    {option.label}
  </option>
);

/** A toolbar dropdown: the browser's own list under a control drawn like the others. */
function ToolbarSelect(props: {
  label: string;
  value: string;
  options: readonly ToolbarOption[];
  /** Named sections listed after `options`. */
  groups?: readonly { label: string; options: readonly ToolbarOption[] }[];
  onChange: (id: string) => void;
  /** Drawn before the label. */
  leading?: ReactNode;
}) {
  // Chrome counts a click on a `<select>` as a focus to show, so the ring would stay on after a
  // choice made with the pointer until the next click elsewhere. A choice made with the pointer
  // lets the focus go; one made with the keys keeps it, ring and all.
  const byPointer = useRef(false);

  // The browser's own arrow sits where the platform puts it (hard against the edge on macOS):
  // it is hidden, and the chevron drawn here sits on the same inset as the label.
  return (
    <span className={`relative inline-flex ${CONTROL_WIDTH}`}>
      {props.leading ? (
        <span className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2">
          {props.leading}
        </span>
      ) : null}
      <select
        aria-label={props.label}
        title={props.label}
        value={props.value}
        onPointerDown={() => (byPointer.current = true)}
        onKeyDown={() => (byPointer.current = false)}
        onChange={(event) => {
          props.onChange(event.currentTarget.value);
          if (byPointer.current) event.currentTarget.blur();
        }}
        className={`bg-fd-muted text-fd-foreground h-8 w-full appearance-none rounded-lg border pr-8 text-sm ${props.leading ? "pl-8" : "pl-2.5"} ${CONTROL_FOCUS}`}
      >
        {props.options.map(optionOf)}
        {props.groups?.map((group) => (
          <optgroup key={group.label} label={group.label}>
            {group.options.map(optionOf)}
          </optgroup>
        ))}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="text-fd-muted-foreground pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2"
      />
    </span>
  );
}

export function PaletteSwitch() {
  // The stored choice is read after mount: it is the visitor's, not the build's.
  const [current, setCurrent] = useState<PaletteId>("nsh-gallery");
  useEffect(() => {
    setCurrent(storedPalette());
    return onDemoThemeChange(() => setCurrent(storedPalette()));
  }, []);

  return (
    <ToolbarSelect
      label="Demo theme"
      value={current}
      options={CORE_PALETTES}
      groups={[{ label: "Style presets", options: PRESET_PALETTES }]}
      onChange={(id) => choosePalette(id as PaletteId)}
    />
  );
}

export function AccentSwitch() {
  const [current, setCurrent] = useState<AccentColor | null>(null);
  useEffect(() => {
    setCurrent(storedAccent());
    return onDemoThemeChange(() => setCurrent(storedAccent()));
  }, []);

  return (
    <ToolbarSelect
      label="Demo accent color"
      value={current ?? OWN_ACCENT}
      options={[
        { id: OWN_ACCENT, label: "Built-in" },
        ...ACCENT_COLORS.map(({ color, label }) => ({ id: color, label })),
      ]}
      onChange={(id) => chooseAccent(id === OWN_ACCENT ? null : (id as AccentColor))}
      leading={
        <span
          aria-hidden="true"
          className={`block size-3 rounded-full ${current ? "" : "border-fd-muted-foreground border border-dashed"}`}
          style={current ? { backgroundColor: current } : undefined}
        />
      }
    />
  );
}
