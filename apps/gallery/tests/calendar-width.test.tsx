// A calendar fills the width it is given in the month view as in the days, and takes a month's own
// width when given none.
import { expect, open, test } from "nsh/test";

const app = () =>
  open("./calendar-width.fixture.tsx", {
    platform: "macos",
    width: 480,
    height: 940,
    locale: "en-US",
    localeSettings: { languages: ["en-US"] },
  });

for (const [id, month] of [
  ["own", "December"],
  ["given", "November"],
  ["narrow", "October"],
] as const)
  test(`the month view is as wide as the days: ${id}`, async () => {
    const page = await app();
    const days = page.layout(`id:${id}`)!;
    const centre = (label: string) => {
      const box = page.layout(`text:${label}`)!;
      return box.x + box.width / 2;
    };
    await page.press(`text:${month}`);
    await page.waitFor("text:Jan");
    expect(page.layout(`id:${id}`)!.width).toBe(days.width);
    // Three months share the width inside the calendar's padding: the first and the last are two
    // thirds of it apart.
    expect(Math.abs(centre("Mar") - centre("Jan") - (days.width * 2) / 3)).toBeLessThanOrEqual(10);
    expect(Math.abs(centre("Feb") - (days.x + days.width / 2))).toBeLessThanOrEqual(1);
  });
