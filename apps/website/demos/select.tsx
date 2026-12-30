// The official select scene (`references/nsh/website/demos/el-select.tsx`) with this library's
// parts: a language (typeahead jumps by letter) and a region (searchable, sections, one item at
// capacity, a clear button, an empty answer), a switch that disables the region, and the
// inspector's value, Clear region and event log.
import type { JSX } from "nsh";
import { signal, Text, View } from "nsh";

import { Button } from "@/packages/ui/button";
import { listRow } from "@/packages/ui/lib/rows";
import {
  Select,
  SelectContent,
  SelectEmpty,
  SelectGroup,
  SelectGroupHeader,
  SelectGroupLabel,
  SelectHeader,
  SelectItem,
  SelectOption,
  SelectTrigger,
} from "@/packages/ui/select";
import { Switch } from "@/packages/ui/switch";

import { runDemo } from "./demo-entry";
import { DemoPage, Field, RowLabel } from "./kit";
import { sectionSurface } from "./look";
import { buttonStyle, desktop, Log, Panel, Split, ui } from "./stage";

/**
 * The languages: each under its own name, with the English one under it where the two differ (a
 * row grows to hold that second line; its neighbour with one keeps the one-line height).
 */
const LANGUAGES = [
  { value: "en", title: "English" },
  { value: "de", title: "Deutsch", english: "German" },
  { value: "es", title: "Español", english: "Spanish" },
  { value: "fr", title: "Français", english: "French" },
  { value: "it", title: "Italiano", english: "Italian" },
  { value: "nl", title: "Nederlands", english: "Dutch" },
  { value: "pl", title: "Polski", english: "Polish" },
  { value: "pt", title: "Português", english: "Portuguese" },
  { value: "sv", title: "Svenska", english: "Swedish" },
  { value: "tr", title: "Türkçe", english: "Turkish" },
  { value: "ja", title: "日本語", english: "Japanese" },
  { value: "ko", title: "한국어", english: "Korean" },
  { value: "zh", title: "中文", english: "Chinese" },
];

/** The line under a language's own name: what English calls it. */
const englishOf = (value: string) =>
  LANGUAGES.find((language) => language.value === value)?.english;

const REGIONS = [
  {
    value: "us-east-1",
    title: "US East (Virginia)",
    group: "Americas",
    keywords: ["Ashburn", "IAD"],
  },
  {
    value: "us-west-2",
    title: "US West (Oregon)",
    group: "Americas",
    keywords: ["Portland", "PDX"],
  },
  {
    value: "ca-central-1",
    title: "Canada (Montréal)",
    group: "Americas",
    keywords: ["Montreal", "YUL"],
  },
  {
    value: "sa-east-1",
    title: "South America (São Paulo)",
    group: "Americas",
    keywords: ["Sao Paulo", "GRU"],
  },
  { value: "eu-west-1", title: "Europe (Ireland)", group: "Europe", keywords: ["Dublin", "DUB"] },
  {
    value: "eu-central-1",
    title: "Europe (Frankfurt)",
    group: "Europe",
    keywords: ["Germany", "FRA"],
  },
  {
    value: "eu-north-1",
    title: "Europe (Stockholm)",
    group: "Europe",
    keywords: ["Sweden", "ARN"],
  },
  {
    value: "ap-northeast-1",
    title: "Asia Pacific (Tokyo)",
    group: "Asia Pacific",
    keywords: ["Japan", "NRT"],
  },
  {
    value: "ap-northeast-2",
    title: "Asia Pacific (Seoul)",
    group: "Asia Pacific",
    keywords: ["Korea", "ICN"],
    disabled: true,
  },
  {
    value: "ap-southeast-1",
    title: "Asia Pacific (Singapore)",
    group: "Asia Pacific",
    keywords: ["SIN"],
  },
  {
    value: "ap-east-1",
    title: "Asia Pacific (Hong Kong)",
    group: "Asia Pacific",
    keywords: ["HKG"],
  },
  {
    value: "ap-southeast-2",
    title: "Asia Pacific (Sydney)",
    group: "Asia Pacific",
    keywords: ["Australia", "SYD"],
  },
];

const titleOf = (items: { value: string; title: string }[], value: string | null) =>
  items.find((i) => i.value === value)?.title;

/** A trigger's width: set with a pointer, the field's on a touch screen. */
const trigger = desktop ? { width: 260 } : undefined;

function App() {
  const language = signal<string | null>("en");
  const outline = signal<string | null>("de");
  const filled = signal<string | null>("fr");
  const region = signal<string | null>(null);
  const languageOpen = signal(false);
  const regionOpen = signal(false);
  const locked = signal(false);
  const events = signal<string[]>([]);
  const log = (line: string) => events.set([line, ...events()].slice(0, 8));
  const opened =
    (name: string, set: (next: boolean) => void) =>
    (open: boolean, details: { reason: string }) => {
      set(open);
      log(`${name} ${open ? "opened" : "closed"} · ${details.reason}`);
    };

  return (
    <DemoPage title="Select">
      <Text style={{ color: ui().muted }}>
        {desktop
          ? "Click a select, or Tab to it and press Down; type a letter to jump"
          : "Tap a select to choose from a sheet"}
      </Text>

      <Split
        gap={14}
        inspector={
          <>
            <Panel title="value">
              <Text style={{ fontSize: 13, color: ui().text, fontVariant: ["tabular-nums"] }}>
                {`language ${language() ?? "null"}`}
              </Text>
              <Text style={{ fontSize: 13, color: ui().text, fontVariant: ["tabular-nums"] }}>
                {`filled ${filled() ?? "null"}`}
              </Text>
              <Text style={{ fontSize: 13, color: ui().text, fontVariant: ["tabular-nums"] }}>
                {`region ${region() ?? "null"}`}
              </Text>
              <Button
                variant="secondary"
                size="sm"
                disabled={region() === null}
                onPress={() => {
                  region.set(null);
                  log("Region cleared");
                }}
                style={buttonStyle({ marginTop: 6 })}
              >
                Clear region
              </Button>
              <Switch
                checked={locked()}
                onCheckedChange={(checked) => locked.set(checked)}
                {...listRow({ first: true, style: { flexDirection: "row-reverse", marginTop: 4 } })}
              >
                <RowLabel label="Region disabled" />
              </Switch>
            </Panel>
            <Log title="onChange · onOpenChange" lines={events()} minHeight={120} />
          </>
        }
      >
        <View style={{ ...sectionSurface({ padded: true }), gap: 20 }}>
          <Field
            label="Language"
            detail={
              desktop
                ? "Typing a letter on the trigger chooses by title"
                : "Thirteen languages in a sheet"
            }
          >
            <Select
              value={language()}
              onValueChange={(next) => {
                language.set(next);
                log(`Language → ${titleOf(LANGUAGES, next)}`);
              }}
              onOpenChange={opened("Language", (next) => languageOpen.set(next))}
              placeholder="Choose a language"
            >
              <SelectTrigger variant="default" style={trigger} />
              <SelectContent
                listAccessibilityLabel="Language"
                renderItem={(item) => (
                  <SelectOption item={item} description={englishOf(item.value)} />
                )}
              >
                <SelectHeader>Language</SelectHeader>
                {LANGUAGES.map((item) => (
                  <SelectItem value={item.value}>{item.title}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Region" detail="Search by name; one region is at capacity">
            <Select
              value={region()}
              disabled={locked()}
              cleanable
              onValueChange={(next) => {
                region.set(next);
                log(next === null ? "Region cleared" : `Region → ${titleOf(REGIONS, next)}`);
              }}
              onOpenChange={opened("Region", (next) => regionOpen.set(next))}
              placeholder="Choose a region"
            >
              <SelectTrigger variant="default" style={trigger} />
              <SelectContent
                listAccessibilityLabel="Region"
                searchable
                searchPlaceholder="Search regions"
                searchAccessibilityLabel="Search regions"
                minWidth={340}
                style={trigger}
                empty={<SelectEmpty label="No region matches" />}
                clearButtonAccessibilityLabel="Clear the region"
                renderItem={(item) => (
                  <SelectOption item={item} note={item.disabled ? "At capacity" : item.value} />
                )}
                renderGroup={(group) => <SelectGroupHeader group={group} />}
              >
                <SelectGroup>
                  <SelectGroupLabel>Americas</SelectGroupLabel>
                  {REGIONS.filter((r) => r.group === "Americas").map((item) => (
                    <SelectItem value={item.value} keywords={item.keywords}>
                      {item.title}
                    </SelectItem>
                  ))}
                </SelectGroup>
                <SelectGroup>
                  <SelectGroupLabel>Europe</SelectGroupLabel>
                  {REGIONS.filter((r) => r.group === "Europe").map((item) => (
                    <SelectItem value={item.value} keywords={item.keywords}>
                      {item.title}
                    </SelectItem>
                  ))}
                </SelectGroup>
                <SelectGroup>
                  <SelectGroupLabel>Asia Pacific</SelectGroupLabel>
                  {REGIONS.filter((r) => r.group === "Asia Pacific").map((item) => (
                    <SelectItem
                      value={item.value}
                      keywords={item.keywords}
                      disabled={item.disabled}
                    >
                      {item.title}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>
          <Field label="Language, outline" detail="The same list on an outline trigger">
            <Select
              value={outline()}
              onValueChange={(next) => {
                outline.set(next);
                log(`Outline → ${titleOf(LANGUAGES, next)}`);
              }}
              placeholder="Choose a language"
            >
              <SelectTrigger style={trigger} />
              <SelectContent
                listAccessibilityLabel="Language, outline"
                renderItem={(item) => (
                  <SelectOption item={item} description={englishOf(item.value)} />
                )}
              >
                {LANGUAGES.map((item) => (
                  <SelectItem value={item.value}>{item.title}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field
            label="Language, filled"
            detail="The same list on a filled trigger among quiet controls"
          >
            <Select
              value={filled()}
              onValueChange={(next) => {
                filled.set(next);
                log(`Filled → ${titleOf(LANGUAGES, next)}`);
              }}
              placeholder="Choose a language"
            >
              <SelectTrigger variant="soft" style={trigger} />
              <SelectContent
                listAccessibilityLabel="Language, filled"
                renderItem={(item) => (
                  <SelectOption item={item} description={englishOf(item.value)} />
                )}
              >
                {LANGUAGES.map((item) => (
                  <SelectItem value={item.value}>{item.title}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Small" detail="The trigger at the small step">
            <Select value={language()} onValueChange={(next) => language.set(next)}>
              <SelectTrigger size="sm" style={trigger} />
              <SelectContent listAccessibilityLabel="Language, small">
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="de">Deutsch</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          <Field label="md" detail="The trigger at md size">
            <Select value={language()} onValueChange={(next) => language.set(next)}>
              <SelectTrigger size="md" style={trigger} />
              <SelectContent listAccessibilityLabel="Language, md">
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="de">Deutsch</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          <Field label="Large" detail="The trigger at the large step">
            <Select value={language()} onValueChange={(next) => language.set(next)}>
              <SelectTrigger size="lg" style={trigger} />
              <SelectContent listAccessibilityLabel="Language, large">
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="de">Deutsch</SelectItem>
              </SelectContent>
            </Select>
          </Field>
        </View>
      </Split>
    </DemoPage>
  );
}

runDemo(App);
