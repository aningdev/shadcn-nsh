import { expect, test } from "nsh/test";

import { openGallery } from "./kit";

const WINDOW = { width: 390, height: 844 };

test("Select, Combobox and DatePicker honor an explicit sheet or popover presentation", async () => {
  const app = await openGallery("./presentation-popups.fixture.tsx", WINDOW);

  const cases = [
    {
      trigger: "id:select-sheet-trigger",
      sheet: "text:Select sheet row",
      pop: "text:Select popover row",
    },
    {
      trigger: "id:combo-sheet-trigger",
      sheet: "text:Combo sheet row",
      pop: "text:Combo popover row",
    },
    {
      trigger: "id:date-sheet-trigger",
      sheet: "text:Date sheet preset",
      pop: "text:Date popover preset",
    },
  ];

  for (const item of cases) {
    const trigger = app.layout(item.trigger)!;
    await app.press(item.trigger);
    await app.waitFor(item.sheet);
    const sheetRow = app.layout(item.sheet)!;
    expect(sheetRow.y).toBeGreaterThan(trigger.y + trigger.height + 80);
    expect(sheetRow.y + sheetRow.height).toBeLessThanOrEqual(WINDOW.height);
    await app.keyboard.press("escape");
    await app.waitUntil(() => !app.shows(item.sheet));
  }

  const popTriggers = ["id:select-pop-trigger", "id:combo-pop-trigger", "id:date-pop-trigger"];
  const popCases = cases.map((item, i) => ({ ...item, trigger: popTriggers[i] }));

  for (const item of popCases) {
    await app.press(item.trigger);
    await app.waitFor(item.pop);
    const trigger = app.layout(item.trigger)!;
    const popRow = app.layout(item.pop)!;
    expect(popRow.y).toBeGreaterThanOrEqual(trigger.y + trigger.height);
    expect(popRow.y).toBeLessThan(trigger.y + trigger.height + 320);
    await app.keyboard.press("escape");
    await app.waitUntil(() => !app.shows(item.pop));
  }
});
