import { expect, open, test } from "nsh/test";

test("a card draws its header, body and footer on a pointer and on a touch screen", async () => {
  for (const platform of ["macos", "ios"] as const) {
    const app = await open("./card.fixture.tsx", { platform });
    expect(app.layout("id:card")).toBeDefined();
    for (const line of [
      "Team plan",
      "Everything in Pro, for the whole team.",
      "12 seats, unlimited projects.",
      "Renews May 12.",
    ]) {
      expect(app.texts()).toContain(line);
    }
  }
});

test("a card's action is a control of its own", async () => {
  const app = await open("./card.fixture.tsx", { platform: "macos" });
  expect(app.accessibility("role:button[Change]")?.role).toBe("button");
});
