/**
 * The segments a date field shows, and the rules for typing, stepping and reading them. The order
 * and the literals between segments come from the locale; the value is read only while every shown
 * segment holds a number.
 */

/** A segment the user can fill: a part of a date, or of a date and a time. */
export type DateFieldType = "year" | "month" | "day" | "hour" | "minute" | "dayPeriod";

/** What a field shows, and how its locale writes it. */
export type DateFieldFormat = {
  locale: string;
  /** `12`: hour and AM/PM; `24`: hour only. */
  hourCycle: 12 | 24;
  /** `day`: year, month and day. `minute`: those and the time, to the minute. */
  granularity: "day" | "minute";
};

/** The numbers the segments hold, `null` while one has not been filled. */
export type DateFieldFields = Record<DateFieldType, number | null>;

/** The digits typed into one segment that hold back the value until the segment is complete. */
export type DateFieldBuffer = { type: DateFieldType; text: string } | null;

/** One drawn piece of the field: an editable segment or the literal between two of them. */
export type DateFieldSegment = {
  key: string;
  type: DateFieldType | "literal";
  text: string;
  value: number | null;
  min: number;
  max: number;
  empty: boolean;
  editable: boolean;
  label: string;
};

/** How a step moves one segment. `up`/`down` change it by one, the page steps by a page. */
export type DateFieldStep = "up" | "down" | "pageUp" | "pageDown" | "start" | "end";

const layoutCache = new Map<string, readonly { type: DateFieldType | "literal"; text: string }[]>();
const periodCache = new Map<string, readonly [string, string]>();
const labelCache = new Map<string, string>();

const EMPTY: DateFieldFields = {
  year: null,
  month: null,
  day: null,
  hour: null,
  minute: null,
  dayPeriod: null,
};

const PAGE_STEPS: Record<DateFieldType, number> = {
  year: 5,
  month: 3,
  day: 7,
  hour: 3,
  minute: 15,
  dayPeriod: 1,
};

/** `nsh` names the setting `h11`/`h12`/`h23`/`h24`; a field only chooses between 12 and 24. */
export function dateFieldHourCycle(hourCycle: string): 12 | 24 {
  return hourCycle === "h11" || hourCycle === "h12" ? 12 : 24;
}

/** An empty field: every segment is unset until the user fills it. */
export function dateFieldEmpty(): DateFieldFields {
  return { ...EMPTY };
}

/** The number of days in a month, leap years included. */
export function dateFieldDaysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/** A day written as the value's date part. */
export function dateFieldIsoDate(year: number, month: number, day: number): string {
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/** The types shown, in locale order. */
export function dateFieldTypes(format: DateFieldFormat): DateFieldType[] {
  return dateFieldLayout(format)
    .filter((part): part is { type: DateFieldType; text: string } => part.type !== "literal")
    .map((part) => part.type);
}

/**
 * The locale's order: its date format's parts, literals kept as written. Neighbouring literals are
 * one piece, and the edges lose their whitespace, so a field draws no stray gaps.
 */
export function dateFieldLayout(
  format: DateFieldFormat,
): readonly { type: DateFieldType | "literal"; text: string }[] {
  const name = `${format.locale}|${format.hourCycle}|${format.granularity}`;
  const cached = layoutCache.get(name);
  if (cached) return cached;
  const options: Intl.DateTimeFormatOptions = {
    timeZone: "UTC",
    calendar: "gregory",
    numberingSystem: "latn",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  };
  if (format.granularity === "minute") {
    options.hour = "2-digit";
    options.minute = "2-digit";
    options.hourCycle = format.hourCycle === 12 ? "h12" : "h23";
  }
  const parts = new Intl.DateTimeFormat(format.locale, options).formatToParts(
    new Date(Date.UTC(2001, 1, 3, 16, 5, 6)),
  );
  const layout: { type: DateFieldType | "literal"; text: string }[] = [];
  for (const part of parts) {
    if (part.type === "era" || part.type === "dayPeriod") continue;
    if (part.type === "literal") {
      const text = part.value.replace(/[\u200e\u200f\u061c]/g, "").replace(/\s+/g, " ");
      const last = layout[layout.length - 1];
      if (last?.type === "literal") last.text += text;
      else layout.push({ type: "literal", text });
      continue;
    }
    layout.push({ type: part.type as DateFieldType, text: part.value });
  }
  while (layout[0]?.type === "literal") layout.shift();
  while (layout[layout.length - 1]?.type === "literal") layout.pop();
  const frozen = Object.freeze(layout);
  layoutCache.set(name, frozen);
  return frozen;
}

/** The locale's two day periods, starting at midnight. */
export function dateFieldPeriods(format: DateFieldFormat): readonly [string, string] {
  const cached = periodCache.get(format.locale);
  if (cached) return cached;
  const names: [string, string] = ["AM", "PM"];
  for (const [index, hour] of [0, 12].entries()) {
    const parts = new Intl.DateTimeFormat(format.locale, {
      timeZone: "UTC",
      calendar: "gregory",
      numberingSystem: "latn",
      hour: "numeric",
      hourCycle: "h12",
    }).formatToParts(new Date(Date.UTC(2001, 1, 3, hour)));
    const name = parts.find((part) => part.type === "dayPeriod")?.value.trim();
    if (name) names[index] = name;
  }
  const frozen = Object.freeze(names) as readonly [string, string];
  periodCache.set(format.locale, frozen);
  return frozen;
}

/** What the segment means, in the locale's language. */
export function dateFieldLabel(type: DateFieldType, locale: string): string {
  const name = `${locale}|${type}`;
  const cached = labelCache.get(name);
  if (cached) return cached;
  const fallback: Record<DateFieldType, string> = {
    year: "year",
    month: "month",
    day: "day",
    hour: "hour",
    minute: "minute",
    dayPeriod: "AM/PM",
  };
  let label = fallback[type];
  try {
    const names = new Intl.DisplayNames(locale, { type: "dateTimeField" });
    label = names.of(type === "dayPeriod" ? "dayPeriod" : type) ?? label;
  } catch {
    // An engine without `DisplayNames` keeps the English fallback.
  }
  labelCache.set(name, label);
  return label;
}

/** The range one segment accepts; a day follows the month and year already typed. */
export function dateFieldBoundsOf(
  type: DateFieldType,
  fields: DateFieldFields,
  format: DateFieldFormat,
): readonly [number, number] {
  switch (type) {
    case "year":
      return [1, 9999];
    case "month":
      return [1, 12];
    case "day":
      return [1, dateFieldDaysInMonth(fields.year ?? 2000, fields.month ?? 1)];
    case "hour":
      return format.hourCycle === 12 ? [1, 12] : [0, 23];
    case "minute":
      return [0, 59];
    case "dayPeriod":
      return [0, 1];
  }
}

/** A day past the month's last one comes back to it; the other segments stay as they are. */
export function dateFieldClampDay(fields: DateFieldFields): DateFieldFields {
  if (fields.day === null || fields.month === null) return fields;
  const max = dateFieldDaysInMonth(fields.year ?? 2000, fields.month);
  return fields.day > max ? { ...fields, day: max } : fields;
}

/** The digits one segment takes: four for a year, two for the rest. */
export function dateFieldDigitsOf(type: DateFieldType): number {
  return type === "year" ? 4 : 2;
}

function pad(type: DateFieldType, value: number): string {
  return String(value).padStart(type === "year" ? 4 : 2, "0");
}

/** The text a filled segment shows. */
export function dateFieldTextOf(
  type: DateFieldType,
  value: number,
  format: DateFieldFormat,
): string {
  if (type === "dayPeriod") return dateFieldPeriods(format)[value] ?? "";
  return pad(type, value);
}

/** The text an empty segment shows: four dashes for a year, two for the rest. */
export function dateFieldPlaceholderOf(type: DateFieldType): string {
  return type === "year" ? "––––" : "––";
}

/**
 * The segments to draw, in locale order: editable parts with their labels, and the literals
 * between them. A segment being typed shows the digits typed so far.
 */
export function dateFieldSegmentsOf(
  fields: DateFieldFields,
  buffer: DateFieldBuffer,
  format: DateFieldFormat,
): DateFieldSegment[] {
  return dateFieldLayout(format).map((part, index) => {
    if (part.type === "literal") {
      return {
        key: `literal-${index}`,
        type: "literal",
        text: part.text,
        value: null,
        min: 0,
        max: 0,
        empty: false,
        editable: false,
        label: "",
      };
    }
    const type = part.type;
    const value = fields[type];
    const [min, max] = dateFieldBoundsOf(type, fields, format);
    const typing = buffer?.type === type;
    return {
      key: type,
      type,
      text: typing
        ? buffer.text
        : value === null
          ? dateFieldPlaceholderOf(type)
          : dateFieldTextOf(type, value, format),
      value,
      min,
      max,
      empty: value === null && !typing,
      editable: true,
      label: dateFieldLabel(type, format.locale),
    };
  });
}

/** One digit typed into a segment. The last digit, or one that cannot grow, finishes it. */
export function dateFieldTypeDigit(
  fields: DateFieldFields,
  buffer: DateFieldBuffer,
  type: DateFieldType,
  digit: string,
  format: DateFieldFormat,
): { fields: DateFieldFields; buffer: DateFieldBuffer; done: boolean } {
  if (type === "dayPeriod" || !/^\d$/.test(digit)) {
    return { fields, buffer, done: false };
  }
  const [min, max] = dateFieldBoundsOf(type, fields, format);
  const typed = buffer?.type === type ? buffer.text : "";
  let text = typed + digit;
  if (text.length > dateFieldDigitsOf(type) || Number(text) > max) text = digit;
  let value: number | null = Number(text);
  const done = text.length >= dateFieldDigitsOf(type) || value * 10 > max;
  if (value < min || value > max) value = null;
  const next = { ...fields, [type]: value };
  return {
    fields: type === "year" || !done ? next : dateFieldClampDay(next),
    buffer: { type, text },
    done,
  };
}

/** A typed letter chooses a day period when the locale writes one. */
export function dateFieldTypePeriod(
  fields: DateFieldFields,
  key: string,
  format: DateFieldFormat,
): DateFieldFields | null {
  if (format.hourCycle !== 12) return null;
  const typed = key.toLowerCase();
  if (typed.length !== 1) return null;
  const names = dateFieldPeriods(format);
  const english = ["am", "pm"];
  for (let index = 0; index < 2; index++) {
    if (names[index].toLowerCase().startsWith(typed) || english[index].startsWith(typed)) {
      return { ...fields, dayPeriod: index };
    }
  }
  return null;
}

function dateFieldStart(
  fields: DateFieldFields,
  type: DateFieldType,
  direction: 1 | -1,
  format: DateFieldFormat,
): number {
  const [min, max] = dateFieldBoundsOf(type, fields, format);
  const today = new Date();
  switch (type) {
    case "year":
      return today.getFullYear();
    case "month":
      return today.getMonth() + 1;
    case "day":
      return Math.min(today.getDate(), max);
    default:
      return direction === 1 ? min : max;
  }
}

function dateFieldMove(
  fields: DateFieldFields,
  type: DateFieldType,
  delta: number,
  format: DateFieldFormat,
): DateFieldFields {
  const [min, max] = dateFieldBoundsOf(type, fields, format);
  const current = fields[type] ?? dateFieldStart(fields, type, delta >= 0 ? 1 : -1, format);
  const range = max - min + 1;
  const value = min + ((((current - min + delta) % range) + range) % range);
  const next = { ...fields, [type]: value };
  return type === "day" ? dateFieldClampDay(next) : next;
}

/** One segment moves and the rest stay. It wraps at the ends of its range. */
export function dateFieldStep(
  fields: DateFieldFields,
  type: DateFieldType,
  step: DateFieldStep,
  format: DateFieldFormat,
): DateFieldFields {
  const [min, max] = dateFieldBoundsOf(type, fields, format);
  switch (step) {
    case "start":
      return { ...fields, [type]: min };
    case "end":
      return { ...fields, [type]: max };
    case "up":
      return dateFieldMove(fields, type, 1, format);
    case "down":
      return dateFieldMove(fields, type, -1, format);
    case "pageUp":
      return dateFieldMove(fields, type, PAGE_STEPS[type], format);
    case "pageDown":
      return dateFieldMove(fields, type, -PAGE_STEPS[type], format);
  }
}

type ParsedDate = { date: [number, number, number]; time: [number, number] | null };

function parseDateFieldValue(value: string): ParsedDate | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?)?$/.exec(
    value,
  );
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > dateFieldDaysInMonth(year, month)) {
    return null;
  }
  if (match[4] === undefined) return { date: [year, month, day], time: null };
  const hour = Number(match[4]);
  const minute = Number(match[5]);
  if (hour > 23 || minute > 59) return null;
  return { date: [year, month, day], time: [hour, minute] };
}

/** The segments a value fills; a value the field cannot read fills none of them. */
export function dateFieldFieldsOf(value: string, format: DateFieldFormat): DateFieldFields {
  const parsed = parseDateFieldValue(value);
  if (!parsed) return dateFieldEmpty();
  const [year, month, day] = parsed.date;
  const fields: DateFieldFields = { ...EMPTY, year, month, day };
  if (format.granularity !== "minute") return fields;
  const [hour, minute] = parsed.time ?? [0, 0];
  if (format.hourCycle === 12) {
    fields.hour = hour % 12 || 12;
    fields.dayPeriod = hour >= 12 ? 1 : 0;
  } else {
    fields.hour = hour;
  }
  fields.minute = minute;
  return dateFieldClampDay(fields);
}

/** The value the filled segments make, `null` while one shown segment is still empty. */
export function dateFieldValueOf(fields: DateFieldFields, format: DateFieldFormat): string | null {
  if (fields.year === null || fields.month === null || fields.day === null) return null;
  const date = dateFieldIsoDate(fields.year, fields.month, fields.day);
  if (format.granularity !== "minute") return date;
  if (fields.hour === null || fields.minute === null) return null;
  if (format.hourCycle === 12 && fields.dayPeriod === null) return null;
  const hour =
    format.hourCycle === 12 ? (fields.hour % 12) + (fields.dayPeriod === 1 ? 12 : 0) : fields.hour;
  return `${date}T${String(hour).padStart(2, "0")}:${String(fields.minute).padStart(2, "0")}`;
}

/** What a value reads back as in this field: a time the granularity does not show is dropped. */
export function dateFieldNormalizeValue(value: string, format: DateFieldFormat): string | null {
  return dateFieldValueOf(dateFieldFieldsOf(value, format), format);
}

/** `a` earlier than `b`; a date-only end stops at the date of a value that carries a time. */
export function dateFieldCompare(a: string, b: string): number {
  const dateOnly = (value: string) => (value.includes("T") ? value.slice(0, 10) : value);
  const left = dateOnly(a);
  const right = dateOnly(b);
  return left < right ? -1 : left > right ? 1 : 0;
}
