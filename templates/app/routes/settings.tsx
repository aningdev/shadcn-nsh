// Settings: the theme, light or dark, and the language, each switched live and kept for the next
// start (`lib/preferences.ts`).
import { t } from "nsh/i18n";

import { Page } from "@/components/layout/page";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { preferences, type ThemeChoice } from "@/lib/preferences";
import { APPEARANCES, type Appearance } from "@/lib/ui/preferences";

/** The languages the settings list: the device's own, then each the app is written in. */
const LANGUAGES = ["device", ...preferences.spec.locale.options] as const;
/** A language the settings list. */
type Language = (typeof LANGUAGES)[number];

/** What the theme menu calls each theme. The look's own names stay as they are. */
function themeLabel(choice: ThemeChoice) {
  switch (choice) {
    case "native":
      return t("app.choice.native");
    case "apple":
      return "Apple";
    case "material":
      return "Material";
    case "winui":
      return "WinUI";
    case "nsh-gallery":
      return "NSH Gallery";
  }
}

/** What the appearance menu calls each appearance. */
function appearanceLabel(choice: Appearance) {
  return t(`app.choice.${choice}`);
}

/** Each language by its own name, which a reader of it finds. */
const LANGUAGE_NAMES: Record<Exclude<Language, "device">, string> = {
  en: "English",
  zh: "简体中文",
  "zh-Hant": "繁體中文",
  ja: "日本語",
  ko: "한국어",
  de: "Deutsch",
  fr: "Français",
  es: "Español",
};

/** What the language menu calls each language. */
function languageLabel(choice: Language) {
  return choice === "device" ? t("app.choice.device") : LANGUAGE_NAMES[choice];
}

/** The settings page. */
export function SettingsPage() {
  return (
    <Page title={t("app.tab.settings")} testID="settings">
      <FieldSet>
        <FieldLegend>{t("app.settings.look")}</FieldLegend>
        <FieldGroup>
          <Field orientation="responsive">
            <FieldContent>
              <FieldLabel htmlFor="theme">{t("app.settings.theme")}</FieldLabel>
              <FieldDescription>{t("app.settings.themeHint")}</FieldDescription>
            </FieldContent>
            <Select
              value={preferences.value().theme}
              onValueChange={(value) => {
                const next = preferences.spec.theme.options.find((choice) => choice === value);
                if (next) preferences.set({ theme: next });
              }}
            >
              <SelectTrigger id="theme" testID="theme">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <Each of={preferences.spec.theme.options}>
                  {(choice) => <SelectItem value={choice()}>{themeLabel(choice())}</SelectItem>}
                </Each>
              </SelectContent>
            </Select>
          </Field>
          <Field orientation="responsive">
            <FieldLabel htmlFor="appearance">{t("app.settings.appearance")}</FieldLabel>
            <Select
              value={preferences.value().appearance}
              onValueChange={(value) => {
                const next = APPEARANCES.find((choice) => choice === value);
                if (next) preferences.set({ appearance: next });
              }}
            >
              <SelectTrigger id="appearance" testID="appearance">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <Each of={APPEARANCES}>
                  {(choice) => (
                    <SelectItem value={choice()}>{appearanceLabel(choice())}</SelectItem>
                  )}
                </Each>
              </SelectContent>
            </Select>
          </Field>
          <Field orientation="responsive">
            <FieldLabel htmlFor="language">{t("app.settings.language")}</FieldLabel>
            <Select
              value={preferences.value().locale ?? "device"}
              onValueChange={(value) => {
                const next = LANGUAGES.find((choice) => choice === value);
                if (next) preferences.set({ locale: next === "device" ? null : next });
              }}
            >
              <SelectTrigger id="language" testID="language">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <Each of={LANGUAGES}>
                  {(choice) => <SelectItem value={choice()}>{languageLabel(choice())}</SelectItem>}
                </Each>
              </SelectContent>
            </Select>
          </Field>
        </FieldGroup>
      </FieldSet>
    </Page>
  );
}
