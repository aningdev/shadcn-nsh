import { expect, open, test } from "nsh/test";

/**
 * The lens budget (`LENS_BUDGET`): four glass thumbs draw their lens, a fifth waits for one of them
 * to leave and takes the slot when it does. A lens is a shader, which no selector addresses, so the
 * evidence is the platform's own count of what one press mounts: a lens inside the budget mounts its
 * effect, one past it a tint alone.
 */
test("a fifth glass thumb waits for a slot and takes the first one freed", async () => {
  const app = await open("./lens-budget.fixture.tsx", {
    platform: "macos",
    colorScheme: "light",
    width: 400,
    height: 700,
  });
  const mounted = async (selector: string) => {
    const before = app.workCounts();
    await app.press(selector);
    return app.workCounts().mountItems - before.mountItems;
  };
  await mounted("text:Add a thumb");
  // Thumbs 2 to 4 are inside the budget: each mounts its lens.
  const drawn = [
    await mounted("text:Add a thumb"),
    await mounted("text:Add a thumb"),
    await mounted("text:Add a thumb"),
  ];
  // Thumb 5 is past it: the row mounts, its lens waits, so fewer items are drawn.
  const waiting = await mounted("text:Add a thumb");
  // Dropping the first frees a slot; the waiting thumb takes it in the same commit.
  await app.press("text:Drop the first");
  // Thumb 6 then waits in turn: had the freed slot stayed free, it would draw a lens like `drawn`.
  const afterFree = await mounted("text:Add a thumb");

  expect(waiting).toBeLessThan(Math.min(...drawn));
  expect(afterFree).toBeLessThan(Math.min(...drawn));
});
