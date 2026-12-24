"use client";

/**
 * The frame controls the showcase, studio and player panels share: the site's appearance, a URL
 * with one query parameter set, and the toolbar's two-way switch.
 */
import { CONTROL_FOCUS, CONTROL_WIDTH } from "@/components/fd/toolbar";

/** The site's appearance, as the frames are told it. */
export const siteTheme = (): "light" | "dark" =>
  document.documentElement.classList.contains("light") ? "light" : "dark";

/** The packaged showcase app, under the site's own origin (`build-apps.ts`). */
export const SHOWCASE_HREF = "/showcase/index.html";

/** `href` with one query parameter set. */
export const withParam = (href: string, name: string, value: string) => {
  const parsed = new URL(href, document.baseURI);
  parsed.searchParams.set(name, value);
  return parsed.href;
};

type ToggleOption<T extends string> = { value: T; label: string; id?: string; controls?: string };

/**
 * The toolbar's two switches, one look: a bordered group whose chosen item is lifted, like the
 * library's toggle group. `tablist` for Preview | Source (it switches panels), `radiogroup` for
 * Phone | Desktop. The home page's showcase frame uses it too.
 */
export function ToggleGroup<T extends string>({
  label,
  role,
  options,
  value,
  onChange,
}: {
  label: string;
  role: "tablist" | "radiogroup";
  options: ToggleOption<T>[];
  value: T;
  onChange: (next: T) => void;
}) {
  return (
    <div
      role={role}
      aria-label={label}
      className={`bg-fd-muted inline-flex h-8 ${CONTROL_WIDTH} items-center gap-0.5 rounded-lg border p-0.5`}
    >
      {options.map((option) => {
        const on = value === option.value;
        return (
          <button
            key={option.value}
            type="button"
            role={role === "tablist" ? "tab" : "radio"}
            id={option.id}
            aria-controls={option.controls}
            aria-selected={role === "tablist" ? on : undefined}
            aria-checked={role === "radiogroup" ? on : undefined}
            onClick={() => onChange(option.value)}
            className={`h-full flex-1 rounded-md px-1 text-sm transition-colors ${CONTROL_FOCUS} ${
              on
                ? "bg-fd-background text-fd-foreground shadow-sm"
                : "text-fd-muted-foreground hover:text-fd-foreground"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
