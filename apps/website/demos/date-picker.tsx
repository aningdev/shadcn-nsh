// The official date picker scene (`references/nsh/website/demos/el-date-picker.tsx`) with this
// library's parts: a due date (weekends disabled, presets beside the calendar, a clear button), a
// stay picked as a range over two months in a wide window, and a meeting's date and time on the
// clock the inspector picks; the values and every `onChange` beside them.
import type { JSX } from "nsh";
import { locale, localeSettings, signal, Text, View } from "nsh";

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

/** An ISO date's month and day in the user's region format (`10/28`), for a preset's second line. */
const monthDay = (value: string) =>
  new Intl.DateTimeFormat(locale(), { month: "numeric", day: "numeric" }).format(dateOf(value));

/** A trigger's width: set with a pointer, the field's on a touch screen. */
const trigger = desktop ? { width: 260 } : undefined;

function App() {
  const due = signal<string | null>(null);
  const stay = signal<DatePickerValue>(null);
  const meeting = signal<string | null>(null);
  // The user's own clock until the inspector picks another.
  const cycle = signal<HourCycle>(localeSettings().hourCycle === "h12" ? "h12" : "h23");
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
              placeholder="No due date"
              cleanable
              onValueChange={(value) => {
                due.set(typeof value === "string" ? value : null);
                log(`Due → ${JSON.stringify(value)}`);
              }}
            >
              <DatePickerTrigger style={trigger} />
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
              placeholder="Check-in – check-out"
              onValueChangeStart={(value) => log(`Stay start → ${JSON.stringify(value)}`)}
              onValueChange={(value) => {
                stay.set(value);
                log(`Stay → ${JSON.stringify(value)}`);
              }}
            >
              <DatePickerTrigger style={trigger} />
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
              placeholder="Not scheduled"
              onValueChange={(value) => {
                meeting.set(typeof value === "string" ? value : null);
                log(`Meeting → ${JSON.stringify(value)}`);
              }}
            >
              <DatePickerTrigger style={trigger} />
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
