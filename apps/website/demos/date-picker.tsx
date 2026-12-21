// The official date picker scene (`references/nsh/website/demos/el-date-picker.tsx`) with this
// library's parts: a due date (weekends disabled, presets beside the calendar, a clear button), a
// stay picked as a range over two months in a wide window, and a meeting's date and time on the
// clock the inspector picks; the values and every `onChange` beside them.
import type { JSX } from "nsh";
import { locale, localeSettings, signal, Text, View } from "nsh";
import { availableLocales } from "nsh/i18n";

import {
  DatePicker,
  DatePickerContent,
  DatePickerTrigger,
  type DatePickerValue,
  type DateRangePreset,
  type HourCycle,
} from "@/packages/ui/date-picker";

import { runDemo } from "./demo-entry";
import { DemoPage, Field } from "./kit";
import { sectionSurface } from "./look";
import { desktop, Log, Panel, Segmented, Split, ui, wide } from "./stage";

/** A day's ISO date (`"2026-10-28"`), in local time as the calendar's days are. */
const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const addDays = (d: Date, days: number) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + days);
/** An ISO date's day, in local time. */
const dateOf = (value: string) =>
  new Date(Number(value.slice(0, 4)), Number(value.slice(5, 7)) - 1, Number(value.slice(8, 10)));

/** The language the app's text is in (the one `t()` picks), which the date picker's month names
 * use too: the first preferred language the app has translations in, else the region format. */
function textLocale(): string {
  const translated = new Set(availableLocales());
  for (const tag of localeSettings().languages) {
    for (let probe = tag; probe; probe = probe.slice(0, Math.max(0, probe.lastIndexOf("-")))) {
      if (translated.has(probe)) return tag;
    }
  }
  return locale();
}

/** An ISO date's month and day in the app's text language (`Oct 28`), the way `Intl` spells them. */
const monthDay = (value: string) =>
  new Intl.DateTimeFormat(textLocale(), { month: "short", day: "numeric" }).format(dateOf(value));

/** A time `"HH:MM"` on the picked clock: `14:30`, or `2:30 PM`. */
function clock(time: string, cycle: HourCycle) {
  if (cycle === "h23") return time;
  const hour = Number(time.slice(0, 2));
  return `${hour % 12 === 0 ? 12 : hour % 12}:${time.slice(3, 5)} ${hour < 12 ? "AM" : "PM"}`;
}

/** A trigger's width: set with a pointer, the field's on a touch screen. */
const trigger = desktop ? { width: 260 } : undefined;

function App() {
  const due = signal<string | null>(null);
  const stay = signal<DatePickerValue>(null);
  const meeting = signal<string | null>(null);
  const cycle = signal<HourCycle>("h12");
  const events = signal<string[]>([]);
  const log = (line: string) => events.set([line, ...events()].slice(0, 8));
  // The presets from today.
  const today = new Date();
  const monday = addDays(today, (8 - today.getDay()) % 7 || 7);
  // A preset's second line is the dates its label stands for.
  const dues: DateRangePreset[] = [
    { label: "Today", value: iso(today), description: monthDay(iso(today)) },
    {
      label: "Tomorrow",
      value: iso(addDays(today, 1)),
      description: monthDay(iso(addDays(today, 1))),
    },
    { label: "Next Monday", value: iso(monday), description: monthDay(iso(monday)) },
  ];
  const weekEnd = iso(addDays(today, (7 - today.getDay()) % 7));
  const nextWeek = iso(addDays(today, 7));
  const stays: DateRangePreset[] = [
    {
      label: "This week",
      value: [iso(today), weekEnd],
      description: `${monthDay(iso(today))} – ${monthDay(weekEnd)}`,
    },
    {
      label: "Next 7 nights",
      value: [iso(today), nextWeek],
      description: `${monthDay(iso(today))} – ${monthDay(nextWeek)}`,
    },
  ];
  const stayTitle = () => {
    const r = stay();
    return Array.isArray(r) && r[0] && r[1]
      ? `${monthDay(r[0])} – ${monthDay(r[1])}, ${r[1].slice(0, 4)}`
      : undefined;
  };
  const meetingTitle = () => {
    const v = meeting();
    return v ? `${monthDay(v)}, ${v.slice(0, 4)} · ${clock(v.slice(11, 16), cycle())}` : undefined;
  };

  return (
    <DemoPage title="Date Picker">
      <Text style={{ color: ui().muted }}>
        {desktop
          ? "Arrows move between days, Return picks; the trigger takes Delete to clear"
          : "Tap a day; the meeting's time takes digits"}
      </Text>

      <Split
        gap={14}
        inspector={
          <>
            <Panel title="value">
              <Text
                style={{ fontSize: 13, color: ui().text }}
              >{`due ${JSON.stringify(due())}`}</Text>
              <Text
                style={{ fontSize: 13, color: ui().text }}
              >{`stay ${JSON.stringify(stay())}`}</Text>
              <Text
                style={{ fontSize: 13, color: ui().text }}
              >{`meeting ${JSON.stringify(meeting())}`}</Text>
            </Panel>
            <Segmented
              label="hourCycle"
              options={["h12", "h23"] as const}
              value={cycle()}
              onChange={(value) => cycle.set(value)}
            />
            <Log title="onChange" lines={events()} minHeight={120} />
          </>
        }
      >
        <View style={{ ...sectionSurface({ padded: true }), gap: 20 }}>
          <Field label="Due" detail="Weekdays only, presets beside the calendar, a clear button">
            <DatePicker
              value={due()}
              cleanable
              onValueChange={(value) => {
                due.set(typeof value === "string" ? value : null);
                log(`Due → ${JSON.stringify(value)}`);
              }}
            >
              <DatePickerTrigger
                children={due() ? `${monthDay(due()!)}, ${due()!.slice(0, 4)}` : "No due date"}
                style={trigger}
              />
              <DatePickerContent
                disabledMatcher={[0, 6]}
                presets={dues}
                clearButtonAccessibilityLabel="Clear the due date"
              />
            </DatePicker>
          </Field>
          <Field
            label="Stay"
            detail={
              wide()
                ? "A range over two months: the first press reports its start"
                : "A range: the first press reports its start, the second ends it"
            }
          >
            <DatePicker
              value={stay()}
              onValueChangeStart={(value) => log(`Stay start → ${JSON.stringify(value)}`)}
              onValueChange={(value) => {
                stay.set(value);
                log(`Stay → ${JSON.stringify(value)}`);
              }}
            >
              <DatePickerTrigger style={trigger}>
                {stayTitle() ?? "Check-in – check-out"}
              </DatePickerTrigger>
              <DatePickerContent
                range
                numberOfMonths={wide() ? 2 : 1}
                firstDayOfWeek={1}
                presets={stays}
              />
            </DatePicker>
          </Field>
          <Field
            label="Meeting"
            detail={
              desktop
                ? "A day, then its time; the day again closes the calendar"
                : "A tap picks the day; open it again for the time"
            }
          >
            <DatePicker
              value={meeting()}
              onValueChange={(value) => {
                meeting.set(typeof value === "string" ? value : null);
                log(`Meeting → ${JSON.stringify(value)}`);
              }}
            >
              <DatePickerTrigger style={trigger}>
                {meetingTitle() ?? "Not scheduled"}
              </DatePickerTrigger>
              <DatePickerContent
                timePrecision="minute"
                hourCycle={cycle()}
                defaultTime="09:00"
                timeLabel={<Text style={{ fontSize: 13, color: ui().muted }}>Time</Text>}
                timeAccessibilityLabel="Meeting time"
              />
            </DatePicker>
          </Field>
          <Field label="Small" detail="The trigger at the small step">
            <DatePicker>
              <DatePickerTrigger size="sm" style={trigger}>
                Small
              </DatePickerTrigger>
              <DatePickerContent />
            </DatePicker>
          </Field>
          <Field label="md" detail="The trigger at md size">
            <DatePicker>
              <DatePickerTrigger size="md" style={trigger}>
                md
              </DatePickerTrigger>
              <DatePickerContent />
            </DatePicker>
          </Field>
          <Field label="Large" detail="The trigger at the large step">
            <DatePicker>
              <DatePickerTrigger size="lg" style={trigger}>
                Large
              </DatePickerTrigger>
              <DatePickerContent />
            </DatePicker>
          </Field>
        </View>
      </Split>
    </DemoPage>
  );
}

runDemo(App);
