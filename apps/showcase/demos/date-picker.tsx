// DatePicker: the official gallery's calendar scenes (`references/nsh/examples/gallery/demos/Controls.tsx`:
// `Dates`, `Booking`, `Deadline`, `Slots`) with this library's
// `DatePicker`, `DatePickerTrigger`, `DatePickerContent`, `Badge`, `Button`, and `RadioGroup` parts.
// Compact triggers sit at the end of `plainRow` rows (or `flex-start` in `Booking`) so every calendar
// popup is sized by its calendar and aligned to its trigger rather than stretched across the card.
import { colors, rounded, shape, surface, type Tone } from "@shadcn-nsh/theme";
import type { JSX } from "nsh";
import { locale, localeSettings, platform, signal, Text, View, windowSize } from "nsh";
import { availableLocales } from "nsh/i18n";

import { Badge } from "@/packages/ui/badge";
import { Button } from "@/packages/ui/button";
import {
  DatePicker,
  DatePickerContent,
  DatePickerTrigger,
  type DatePickerValue,
  type DateMatcher,
  type DateRangePreset,
} from "@/packages/ui/date-picker";
import { RadioGroupItem, RadioGroup } from "@/packages/ui/radio-group";
import { Separator } from "@/packages/ui/separator";
import { SystemDateTimePicker } from "@/packages/ui/system-date-time-picker";
import { TimeField } from "@/packages/ui/time-field";

import { Caption, DemoCard, DemoPage, plainRow, RowLabel } from "../kit";
import { controlSize, density, sectionSurface } from "../look";
import { drawnCaption, systemCaption, SystemNote, ThemedDateTimePicker } from "./system-controls";

const pointer = platform.desktop;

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

/** An ISO date (and time) as a trigger shows it: `Oct 28, 2026`, `Oct 28, 2026 · 09:30`. */
const shortDate = (value: string) =>
  `${monthDay(value)}, ${value.slice(0, 4)}${value.length > 10 ? ` · ${value.slice(11, 16)}` : ""}`;

/** An ISO date's weekday as a number (`0` is Sunday), in local time. */
const weekday = (value: string) => dateOf(value).getDay();

/** An ISO date as a row of a booking or deadline shows it: `Thu, Oct 29`, in the app's text language. */
const dayTitle = (value: string) =>
  new Intl.DateTimeFormat(textLocale(), {
    weekday: "short",
    month: "short",
    day: "numeric",
  }).format(dateOf(value));

/** The days from one ISO date to another. */
const daysBetween = (from: string, to: string) => {
  const day = (v: string) =>
    Date.UTC(Number(v.slice(0, 4)), Number(v.slice(5, 7)) - 1, Number(v.slice(8, 10)));
  return Math.round((day(to) - day(from)) / 86_400_000);
};

/** A night's rate: Fridays and Saturdays cost more. */
const nightRate = (value: string) => (weekday(value) === 5 || weekday(value) === 6 ? 220 : 180);
const CLEANING = 40;
const SLOTS = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "14:00", "15:30", "16:00"];
const slotTaken = (date: string, i: number) => (Number(date.slice(8, 10)) + i * 3) % 5 === 0;

/** An amount in dollars and cents: `$1,204.50`. */
const money = (n: number) => {
  const [whole, cents] = n.toFixed(2).split(".");
  return `$${Number(whole).toLocaleString("en-US")}.${cents}`;
};

/** A card matching `DemoCard` with an optional trailing header slot for a status badge. */
function SectionCard(props: {
  title: string;
  subtitle?: string;
  right?: JSX.Element;
  children: JSX.Element;
}) {
  return (
    <View style={[sectionSurface({ padded: true }), { gap: density.gap + 4 }]}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={{ fontSize: 15, fontWeight: "600", color: colors.foreground }}>
            {props.title}
          </Text>
          <If when={props.subtitle}>
            <Text style={{ fontSize: 13, color: colors.mutedForeground }}>{props.subtitle}</Text>
          </If>
        </View>
        {props.right}
      </View>
      {props.children}
    </View>
  );
}

/** A line of a bill: what it is for, and the amount. */
function BillLine(props: { label: string; amount: number; total?: boolean }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: controlSize.gap }}>
      <Text
        style={{
          flex: 1,
          fontSize: props.total ? controlSize.label : controlSize.detail,
          fontWeight: props.total ? "600" : "400",
          color: props.total ? colors.foreground : colors.mutedForeground,
        }}
      >
        {props.label}
      </Text>
      <Text
        style={{
          fontSize: props.total ? controlSize.label + 2 : controlSize.detail,
          fontWeight: props.total ? "600" : "500",
          color: props.total ? colors.foreground : colors.mutedForeground,
          fontVariant: ["tabular-nums"],
          textAlign: "right",
        }}
      >
        {money(props.amount)}
      </Text>
    </View>
  );
}

/** The sizes the date trigger and the time field take, read from `FieldSize`. */
type SizeValue = "sm" | "default" | "lg";
const SIZE_VALUES: SizeValue[] = ["sm", "default", "lg"];

const today = new Date();

export function DatePickerDemo() {
  const last = signal("—");
  const dateSizes = signal<Record<SizeValue, DatePickerValue>>({
    sm: null,
    default: null,
    lg: null,
  });
  const timeSizes = signal<Record<SizeValue, string>>({
    sm: "09:00",
    default: "09:00",
    lg: "09:00",
  });
  const compareDate = signal<string | null>(iso(today));
  const compareTime = signal("10:30");
  const compareDateTime = signal<string | null>(`${iso(today)}T10:30`);

  // Dates card state
  const dueBasic = signal<string | null>(null);
  const trip = signal<DatePickerValue>(null);
  const meeting = signal<string | null>(null);
  const twoMonths = () => pointer && windowSize().width >= 600;
  const saturday = addDays(today, (6 - today.getDay() + 7) % 7);
  const trips: DateRangePreset[] = [
    { label: "Weekend", value: [iso(saturday), iso(addDays(saturday, 1))] },
    { label: "Next 7 days", value: [iso(today), iso(addDays(today, 6))] },
    { label: "Next 30 days", value: [iso(today), iso(addDays(today, 29))] },
  ];
  const tripTitle = () => {
    const r = trip();
    return Array.isArray(r) && r[0] && r[1]
      ? `${monthDay(r[0])} – ${monthDay(r[1])}`
      : "Pick dates";
  };

  // Booking card state
  const first = iso(today);
  const soldOut = [iso(addDays(today, 8)), iso(addDays(today, 9))];
  const bookingClosed: DateMatcher = (date) => date < first || soldOut.includes(date);
  const stay = signal<DatePickerValue>(null);
  const completeStay = (): [string, string] | null => {
    const s = stay();
    return Array.isArray(s) && s[0] && s[1] ? [s[0], s[1]] : null;
  };
  const nights = () => {
    const c = completeStay();
    return c ? daysBetween(c[0], c[1]) : 0;
  };
  const lodging = () => {
    const c = completeStay();
    let sum = 0;
    for (let i = 0; c && i < nights(); i++) sum += nightRate(iso(addDays(dateOf(c[0]), i)));
    return sum;
  };
  const bookingTotal = () => (nights() ? lodging() + CLEANING : 0);
  const stayTitle = () => {
    const c = completeStay();
    return c ? `${dayTitle(c[0])} – ${dayTitle(c[1])}` : "Check-in – Check-out";
  };

  // Deadline card state
  const due = signal<string | null>(iso(addDays(today, 2)));
  const monday = addDays(today, (8 - today.getDay()) % 7 || 7);
  const quick: DateRangePreset[] = [
    { label: "Today", value: iso(today) },
    { label: "Tomorrow", value: iso(addDays(today, 1)) },
    { label: "Next Monday", value: iso(monday) },
    { label: "In two weeks", value: iso(addDays(today, 14)) },
  ];
  const soon = (): { label: string; tone: Tone } => {
    const d = due();
    if (!d) return { label: "No deadline", tone: "neutral" };
    const days = daysBetween(iso(today), d);
    if (days === 0) return { label: "Due today", tone: "destructive" };
    if (days === 1) return { label: "Due tomorrow", tone: "warning" };
    return { label: `Due in ${days} days`, tone: days <= 3 ? "warning" : "neutral" };
  };

  // Slots card state
  const slotsClosed: DateMatcher = (date) =>
    date <= first || weekday(date) === 0 || weekday(date) === 6;
  const soonest = (() => {
    let day = addDays(today, 1);
    while (day.getDay() === 0 || day.getDay() === 6) day = addDays(day, 1);
    return day;
  })();
  const openDay = signal<string | null>(iso(soonest));
  const slot = signal<string | null>(null);
  const free = () => (openDay() ? SLOTS.filter((_, i) => !slotTaken(openDay()!, i)).length : 0);
  const chip = (on: boolean) => ({
    width: pointer ? 62 : ("31.5%" as const),
    height: pointer ? 30 : 40,
    alignItems: "center" as const,
    justifyContent: "center" as const,
    ...rounded(shape.control),
    borderWidth: 1,
    borderColor: on ? colors.primary : colors.border,
    backgroundColor: on ? colors.primary : colors.secondary,
    boxShadow: on ? "none" : surface("raised").style.boxShadow,
  });

  return (
    <DemoPage title="DatePicker" note={() => last()}>
      <SystemNote />
      <SectionCard title="DatePicker" subtitle="A date, a range, or a date and time">
        <View>
          <View style={plainRow({ first: true })}>
            <RowLabel label="Due date" detail="Weekdays; clearable" />
            <DatePicker
              value={dueBasic()}
              cleanable
              onValueChange={(value) => {
                const next = typeof value === "string" ? value : null;
                dueBasic.set(next);
                last.set(`Due: ${next ?? "none"}`);
              }}
            >
              <DatePickerTrigger muted={!dueBasic()} accessibilityLabel="Due date">
                {dueBasic() ? shortDate(dueBasic()!) : "No due date"}
              </DatePickerTrigger>
              <DatePickerContent
                accessibilityLabel="Due date"
                disabledMatcher={[0, 6]}
                align="end"
                clearButtonAccessibilityLabel="Clear the due date"
              />
            </DatePicker>
          </View>
          <View style={plainRow({ first: false })}>
            <RowLabel
              label="Trip"
              detail={twoMonths() ? "A range over two months" : "A range: press its two ends"}
            />
            <DatePicker
              value={trip()}
              onValueChange={(value) => {
                const next = Array.isArray(value) ? value : null;
                trip.set(next);
                last.set(next ? `Trip: ${next[0]} → ${next[1]}` : "Trip: none");
              }}
            >
              <DatePickerTrigger muted={!trip()} accessibilityLabel="Trip">
                {tripTitle()}
              </DatePickerTrigger>
              <DatePickerContent
                range
                accessibilityLabel="Trip"
                numberOfMonths={twoMonths() ? 2 : 1}
                presets={trips}
                align="end"
              />
            </DatePicker>
          </View>
          <View style={plainRow({ first: false })}>
            <RowLabel label="Meeting" detail="A day, then its time" />
            <DatePicker
              value={meeting()}
              onValueChange={(value) => {
                const next = typeof value === "string" ? value : null;
                meeting.set(next);
                last.set(`Meeting: ${next ?? "none"}`);
              }}
            >
              <DatePickerTrigger muted={!meeting()} accessibilityLabel="Meeting">
                {meeting() ? shortDate(meeting()!) : "Not scheduled"}
              </DatePickerTrigger>
              <DatePickerContent
                accessibilityLabel="Meeting"
                timePrecision="minute"
                hourCycle="h23"
                defaultTime="09:00"
                align="end"
                timeLabel={
                  <Text style={{ fontSize: controlSize.label, color: colors.mutedForeground }}>
                    Time
                  </Text>
                }
                timeAccessibilityLabel="Meeting time"
              />
            </DatePicker>
          </View>
        </View>
      </SectionCard>

      <SectionCard
        title="Booking"
        subtitle="Nights and price follow the dates"
        right={
          <Badge tone={nights() ? "primary" : "neutral"}>
            {nights() ? `${nights()} ${nights() === 1 ? "night" : "nights"}` : "No dates"}
          </Badge>
        }
      >
        <View style={{ alignSelf: "flex-start" }}>
          <DatePicker
            value={stay()}
            onValueChange={(value) => {
              const next = Array.isArray(value) ? value : null;
              stay.set(next);
              last.set(next ? `Stay: ${next[0]} → ${next[1]}` : "Stay: none");
            }}
          >
            <DatePickerTrigger muted={!completeStay()} accessibilityLabel="Stay">
              {stayTitle()}
            </DatePickerTrigger>
            <DatePickerContent
              range
              accessibilityLabel="Stay"
              numberOfMonths={twoMonths() ? 2 : 1}
              disabledMatcher={bookingClosed}
              align="start"
            />
          </DatePicker>
        </View>
        <If
          when={nights()}
          else={<Caption>Fridays and Saturdays are $220 a night, other nights $180</Caption>}
        >
          <View style={{ gap: 6 }}>
            <BillLine
              label={`${nights()} ${nights() === 1 ? "night" : "nights"}`}
              amount={lodging()}
            />
            <BillLine label="Cleaning" amount={CLEANING} />
            <Separator />
            <BillLine label="Total" amount={bookingTotal()} total />
          </View>
        </If>
        <View style={{ alignItems: pointer ? "flex-end" : "stretch" }}>
          <Button
            disabled={!nights()}
            onPress={() => {
              const c = completeStay()!;
              last.set(`Reserved: ${c[0]} → ${c[1]}, ${money(bookingTotal())}`);
            }}
          >
            Reserve
          </Button>
        </View>
      </SectionCard>

      <SectionCard title="Deadline" subtitle="Presets beside the calendar; no past days">
        <View>
          <View style={plainRow({ first: true })}>
            <View style={{ flex: 1, gap: 4, alignItems: "flex-start" }}>
              <Text style={{ fontSize: controlSize.label, color: colors.foreground }}>
                Deadline
              </Text>
              <Badge tone={soon().tone}>{soon().label}</Badge>
            </View>
            <DatePicker
              value={due()}
              cleanable
              onValueChange={(value) => {
                const next = typeof value === "string" ? value : null;
                due.set(next);
                last.set(`Deadline: ${next ?? "none"}`);
              }}
            >
              <DatePickerTrigger testID="deadline" muted={!due()} accessibilityLabel="Deadline">
                {due() ? dayTitle(due()!) : "None"}
              </DatePickerTrigger>
              <DatePickerContent
                accessibilityLabel="Deadline"
                presets={quick}
                disabledMatcher={{ before: iso(today) }}
                align="end"
                clearButtonAccessibilityLabel="Clear the deadline"
              />
            </DatePicker>
          </View>
          <View style={plainRow({ first: false })}>
            <RowLabel label="Sprint start" detail="Locked once the sprint began" />
            <ThemedDateTimePicker
              mode="date"
              value={iso(addDays(today, -9))}
              disabled
              accessibilityLabel="Sprint start"
            />
          </View>
        </View>
      </SectionCard>

      <SectionCard
        title="Time slots"
        subtitle="A weekday, then an open time"
        right={<Badge>{`${free()} open`}</Badge>}
      >
        <View style={plainRow({ first: true })}>
          <RowLabel label="Day" detail="From tomorrow, on weekdays" />
          <DatePicker
            value={openDay()}
            onValueChange={(value) => {
              const next = typeof value === "string" ? value : null;
              openDay.set(next);
              slot.set(null);
              last.set(`Day: ${next ?? "none"}`);
            }}
          >
            <DatePickerTrigger muted={!openDay()} accessibilityLabel="Appointment day">
              {openDay() ? dayTitle(openDay()!) : "Pick a day"}
            </DatePickerTrigger>
            <DatePickerContent
              accessibilityLabel="Appointment day"
              disabledMatcher={slotsClosed}
              align="end"
            />
          </DatePicker>
        </View>
        <RadioGroup
          accessibilityLabel="Appointment time"
          value={slot()}
          onValueChange={(value) => {
            slot.set(value);
            last.set(`Slot: ${openDay()} ${value}`);
          }}
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            gap: 6,
            justifyContent: pointer ? "flex-start" : "space-between",
          }}
        >
          <Each of={SLOTS}>
            {(s, i) => (
              <RadioGroupItem
                value={s()}
                disabled={!openDay() || slotTaken(openDay()!, i())}
                indicator={false}
                style={chip(slot() === s())}
                activeStyle={{ transform: [{ scale: 0.95 }] }}
                disabledStyle={{ opacity: 0.5 }}
              >
                <Text
                  style={{
                    fontSize: controlSize.detail,
                    fontWeight: "500",
                    fontVariant: ["tabular-nums"],
                    color: slot() === s() ? colors.primaryForeground : colors.foreground,
                    textDecorationLine:
                      openDay() && slotTaken(openDay()!, i()) ? "line-through" : "none",
                  }}
                >
                  {s()}
                </Text>
              </RadioGroupItem>
            )}
          </Each>
        </RadioGroup>
        <View style={{ alignItems: pointer ? "flex-end" : "stretch" }}>
          <Button
            testID="book-slot"
            disabled={!slot() || !openDay()}
            onPress={() => last.set(`Booked: ${dayTitle(openDay()!)} at ${slot()}`)}
          >
            {slot() && openDay() ? `Book ${dayTitle(openDay()!)} at ${slot()}` : "Pick a time"}
          </Button>
        </View>
      </SectionCard>

      <DemoCard
        title="System and drawn"
        subtitle="One value per row; either column changes the other"
      >
        <View style={{ flexDirection: "row", gap: 12 }}>
          <View style={{ flex: 1, gap: 6 }}>
            <Text style={{ fontSize: 12, color: colors.mutedForeground }}>System</Text>
            <Text style={{ fontSize: 12, color: colors.mutedForeground }}>DatePicker</Text>
            <SystemDateTimePicker
              mode="date"
              value={compareDate()}
              onValueChange={(value) => compareDate.set(value)}
              accessibilityLabel="System date"
            />
            <Text style={{ fontSize: 12, color: colors.mutedForeground }}>TimeField</Text>
            <SystemDateTimePicker
              mode="time"
              value={compareTime()}
              onValueChange={(value) => compareTime.set(value ?? "10:30")}
              accessibilityLabel="System time"
            />
            <Text style={{ fontSize: 12, color: colors.mutedForeground }}>
              DatePicker (date + time)
            </Text>
            <SystemDateTimePicker
              mode="dateTime"
              value={compareDateTime()}
              onValueChange={(value) => compareDateTime.set(value)}
              accessibilityLabel="System date and time"
            />
            <Caption>{systemCaption()}</Caption>
          </View>
          <View style={{ flex: 1, gap: 6 }}>
            <Text style={{ fontSize: 12, color: colors.mutedForeground }}>Drawn</Text>
            <Text style={{ fontSize: 12, color: colors.mutedForeground }}>DatePicker</Text>
            <DatePicker
              value={compareDate()}
              onValueChange={(value) => compareDate.set(typeof value === "string" ? value : null)}
            >
              <DatePickerTrigger accessibilityLabel="Drawn date" />
              <DatePickerContent accessibilityLabel="Drawn date" />
            </DatePicker>
            <Text style={{ fontSize: 12, color: colors.mutedForeground }}>TimeField</Text>
            <TimeField
              value={compareTime()}
              accessibilityLabel="Drawn time"
              onValueChange={(value) => compareTime.set(value)}
            />
            <Text style={{ fontSize: 12, color: colors.mutedForeground }}>
              DatePicker (date + time)
            </Text>
            <DatePicker
              value={compareDateTime()}
              onValueChange={(value) =>
                compareDateTime.set(typeof value === "string" ? value : null)
              }
            >
              <DatePickerTrigger accessibilityLabel="Drawn date and time" />
              <DatePickerContent
                accessibilityLabel="Drawn date and time"
                timePrecision="minute"
                hourCycle="h23"
                defaultTime="10:30"
              />
            </DatePicker>
            <Caption>{drawnCaption()}</Caption>
          </View>
        </View>
      </DemoCard>

      <DemoCard title="Sizes" subtitle="The trigger and the time field at each step" testID="sizes">
        <View style={{ gap: 16 }}>
          <View style={{ gap: 8 }}>
            <Text style={{ fontSize: 12.5, fontWeight: "500", color: colors.foreground }}>
              DatePicker
            </Text>
            <View
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                gap: 12,
                alignItems: "flex-end",
              }}
            >
              <Each of={SIZE_VALUES}>
                {(size) => (
                  <View style={{ flex: 1, minWidth: 150, gap: 6 }}>
                    <Text style={{ fontSize: 12, color: colors.mutedForeground }}>{size()}</Text>
                    <DatePicker
                      value={dateSizes()[size()] ?? null}
                      placeholder="Pick a date"
                      onValueChange={(value) => {
                        dateSizes.update((current) => ({ ...current, [size()]: value }));
                        last.set(`Due: ${typeof value === "string" ? value : "changed"}`);
                      }}
                    >
                      <DatePickerTrigger size={size()} accessibilityLabel={`Due date ${size()}`} />
                      <DatePickerContent accessibilityLabel={`Due date ${size()}`} />
                    </DatePicker>
                  </View>
                )}
              </Each>
            </View>
          </View>

          <View style={{ gap: 8 }}>
            <Text style={{ fontSize: 12.5, fontWeight: "500", color: colors.foreground }}>
              TimeField
            </Text>
            <View
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                gap: 12,
                alignItems: "flex-end",
              }}
            >
              <Each of={SIZE_VALUES}>
                {(size) => (
                  <View style={{ flex: 1, minWidth: 150, gap: 6 }}>
                    <Text style={{ fontSize: 12, color: colors.mutedForeground }}>{size()}</Text>
                    <TimeField
                      size={size()}
                      value={timeSizes()[size()] ?? "09:00"}
                      accessibilityLabel={`Time ${size()}`}
                      onValueChange={(value) => {
                        timeSizes.update((current) => ({ ...current, [size()]: value }));
                        last.set(`Time: ${value}`);
                      }}
                    />
                  </View>
                )}
              </Each>
            </View>
          </View>
        </View>
      </DemoCard>
    </DemoPage>
  );
}
