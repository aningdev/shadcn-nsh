import { expect, open, test } from "nsh/test";

import { CAPSULE_RADIUS } from "../../../packages/theme/index";
import { ALL_THEMES } from "../../../packages/theme/themes/index";
import { PopoverPanel } from "../../../packages/ui";

function invalidPanelMaterial() {
  // @ts-expect-error — a panel takes no material name; its material comes from the theme.
  return <PopoverPanel material="glass" />;
}
if (typeof invalidPanelMaterial !== "function") throw new Error("type check");

type RawCorner = string | number | { pointer: string | number; touch: string | number };

interface Radii {
  control: number;
  container: number;
  modal: number;
}

const EMPTY_WIDTHS = [0, 0, 0, 0];
const ZERO = 0;

function tokenRadius(theme: (typeof ALL_THEMES)[number], token: string): number {
  const value = (theme.theme.cssVars.theme as Record<string, unknown>)[token];
  return typeof value === "number" ? value : Number.parseFloat(String(value));
}

function radiiOf(theme: (typeof ALL_THEMES)[number]): Radii {
  return {
    control: tokenRadius(theme, "radius-md"),
    container: tokenRadius(theme, "radius-lg"),
    modal: tokenRadius(theme, "radius-xl"),
  };
}

function resolveCorner(raw: RawCorner, radii: Radii): number {
  const slot = typeof raw === "object" && raw !== null ? raw.pointer : raw;
  if (slot === "full") return CAPSULE_RADIUS;
  if (slot === "container") return radii.container;
  if (slot === "control") return radii.control;
  if (typeof slot === "number") return slot;
  throw new Error(`unknown corner ${slot}`);
}

function four(value: number): number[] {
  return [value, value, value, value];
}

/** A square box reports no radii at all, which reads as four zeros. */
function cornerRadiiOf(style: { cornerRadii?: number[] | null } | null): number[] {
  const radii = style?.cornerRadii ?? [];
  return radii.length === 0 ? four(ZERO) : radii;
}

function borderWidthsOf(style: { borderWidths?: number[] | null } | null): number[] {
  return style?.borderWidths ?? EMPTY_WIDTHS;
}

function shadowOf(style: { boxShadow?: unknown[] | null } | null): boolean {
  return (style?.boxShadow?.length ?? ZERO) > 0;
}

for (const scheme of ["light", "dark"] as const) {
  test(`${scheme}: every theme draws its controls, fields, cards, popover and modal surface from its spec`, async () => {
    const app = await open("./theme-contract.fixture.tsx", {
      platform: "macos",
      colorScheme: scheme,
    });

    for (const theme of ALL_THEMES) {
      await app.press(`id:select-${theme.id}`);
      expect(app.texts()).toContain(`theme:${theme.id}`);

      const spec = theme.spec;
      const radii = radiiOf(theme);
      // The test host's screen has one pixel to a point, so a fractional stroke lands on whole ones.
      const strokeControl = Math.round(spec.metrics.stroke.control);
      const strokeSurface = Math.round(spec.metrics.stroke.hairline);
      // A step the scheme leaves empty casts nothing, though the surface still names it.
      const hasShadows = (surface: { shadow?: unknown }) =>
        [surface.shadow ?? []]
          .flat()
          .some(
            (step) => spec.elevation[scheme][step as keyof typeof spec.elevation.light] !== null,
          );
      const transparent = (value: unknown) => value === "transparent" || value === "none";
      const surfaceBorder = (role: keyof typeof spec.surfaces) => {
        const surface = spec.surfaces[role] as {
          border?: unknown;
          shadow?: unknown;
          light?: { border?: unknown };
          dark?: { border?: unknown };
        };
        const border = surface[scheme]?.border ?? surface.border;
        return transparent(border) ? ZERO : strokeSurface;
      };

      // Secondary button: md size, pointer tier; a flat fill, or the raised face with its shadow.
      const button = app.viewStyle("id:button");
      const buttonCorner = resolveCorner(spec.controls.button.corner.md, radii);
      expect(cornerRadiiOf(button)).toEqual(four(buttonCorner));
      // A face with no edge that draws its light inside itself has no border: it would ring the light.
      const face = spec.controls.button.secondary.face;
      const raised =
        typeof face === "object" && "face" in face ? spec.controls.face.raised : undefined;
      const edge = raised?.[scheme]?.border ?? raised?.border;
      const lit = button?.boxShadow?.some((shadow) => shadow.inset) ?? false;
      expect(borderWidthsOf(button)).toEqual(four(lit && transparent(edge) ? ZERO : strokeControl));
      expect(button?.backgroundColor).toBeDefined();
      expect(shadowOf(button)).toBe(
        typeof spec.controls.button.secondary.face === "object" &&
          "face" in spec.controls.button.secondary.face &&
          spec.controls.face.raised.shadow !== null,
      );

      // Input: a field's sides are either all drawn (a boxed field) or its bottom edge alone (an
      // underline field, whose bottom corners are square), or absent where both read `"none"`.
      const input = app.viewStyle("id:input");
      const { sides, color: sideEdge, bottom: bottomEdge } = spec.controls.field.edge;
      const edgeless = bottomEdge === "none" && (!sides || sideEdge === "none");
      expect(cornerRadiiOf(input)).toEqual(
        sides ? four(radii.control) : [radii.control, radii.control, ZERO, ZERO],
      );
      expect(borderWidthsOf(input)).toEqual(
        edgeless ? EMPTY_WIDTHS : sides ? four(strokeControl) : [ZERO, ZERO, strokeControl, ZERO],
      );
      const shade = spec.controls.field.shade;
      expect(shadowOf(input)).toBe(
        typeof shade === "object" && "face" in shade
          ? spec.controls.face[shade.face].shadow !== null
          : shade === "inset" && spec.elevation[scheme].inset !== null,
      );

      // Card: the container radius, the card surface's edge and its shadow (if any), and the
      // theme's card palette.
      const card = app.viewStyle("id:card");
      expect(cornerRadiiOf(card)).toEqual(four(radii.container));
      expect(borderWidthsOf(card)).toEqual(four(surfaceBorder("card")));
      expect(shadowOf(card)).toBe(hasShadows(spec.surfaces.card));
      expect(card?.backgroundColor).toBe(app.viewStyle("id:card-surface")?.backgroundColor);

      // Popover: the theme's popup corner over the overlay surface's edge and shadow.
      await app.press("text:Open popover");
      const popover = app.viewStyle("id:popover");
      const popupCorner = resolveCorner(spec.controls.popup.corner, radii);
      expect(cornerRadiiOf(popover)).toEqual(four(popupCorner));
      expect(borderWidthsOf(popover)).toEqual(four(surfaceBorder("overlay")));
      expect(shadowOf(popover)).toBe(hasShadows(spec.surfaces.overlay));
      await app.keyboard.press("escape");
      await app.waitUntil(() => !app.shows("id:popover"));

      // Modal surface: DialogContent draws its card with the modal surface (`resolveSurface({ layer: "modal", host: "view" })`).
      // NSH gives the card's SurfaceFrame no testID of its own, and `DialogContent`'s `testID`
      // lands on the dialog box; the box's frame is read from `layoutTree()` and the modal
      // surface's shadow through the fixture's probe, which paints the same surface.
      const modal = app.viewStyle("id:modal-surface");
      expect(shadowOf(modal)).toBe(hasShadows(spec.surfaces.modal));

      await app.press("text:Open dialog");
      await app.waitFor("text:Probe dialog");
      const dialog = app.layout("id:dialog");
      expect(dialog?.hidden).toBe(false);
      expect(dialog?.width).toBeGreaterThan(ZERO);
      expect(dialog?.height).toBeGreaterThan(ZERO);
      await app.keyboard.press("escape");
      await app.waitUntil(() => !app.shows("id:dialog"));
    }
  });
}
