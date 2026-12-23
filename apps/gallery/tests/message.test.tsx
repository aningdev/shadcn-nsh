import { expect, open, test } from "nsh/test";

test("a conversation's turns render on a pointer and on a touch screen", async () => {
  for (const platform of ["macos", "ios"] as const) {
    const app = await open("./message.fixture.tsx", { platform });
    for (const line of ["Ada", "Hello there", "9:41", "Hi Ada", "9:42", "Copy"]) {
      expect(app.texts()).toContain(line);
    }
  }
});

test("a message on the end side mirrors its row", async () => {
  const app = await open("./message.fixture.tsx", { platform: "macos" });
  const incoming = app.layout("id:incoming-bubble");
  const outgoing = app.layout("id:outgoing-bubble");
  expect(incoming).toBeDefined();
  expect(outgoing).toBeDefined();
  expect(outgoing?.x ?? 0).toBeGreaterThan(incoming?.x ?? 0);
});

test("an avatar lines up with the turn, not with the footer under it", async () => {
  const app = await open("./message.fixture.tsx", { platform: "macos" });
  const avatar = app.layout("id:incoming-avatar");
  const bubble = app.layout("id:incoming-bubble");
  const footer = app.layout("id:incoming-footer");
  expect(avatar && bubble && footer).toBeDefined();
  // The avatar's bottom edge is the turn's: the footer below it lifts it clear.
  const turnBottom = bubble!.y + bubble!.height;
  expect(Math.abs(avatar!.y + avatar!.height - turnBottom)).toBeLessThanOrEqual(1);
  expect(footer!.y).toBeGreaterThanOrEqual(turnBottom);
});

test("a header sits in from a framed turn and flush with a ghost one", async () => {
  const app = await open("./message.fixture.tsx", { platform: "macos" });
  const framed = app.layout("id:incoming-bubble");
  const framedHeader = app.layout("id:incoming-header >> text:Ada");
  const ghost = app.layout("id:ghost-bubble");
  const ghostHeader = app.layout("id:ghost-header >> text:Assistant");
  expect(framed && framedHeader && ghost && ghostHeader).toBeDefined();
  // The words, not the row's box: a note's inset is its own room inside the row.
  expect(framedHeader!.x - framed!.x).toBe(12);
  expect(ghostHeader!.x).toBe(ghost!.x);
});

test("a turn's actions sit under it, on the turn's side", async () => {
  const app = await open("./message.fixture.tsx", { platform: "macos" });
  const bubble = app.layout("id:incoming-bubble");
  const incoming = app.layout("id:incoming-copy");
  const outgoing = app.layout("id:outgoing-copy");
  expect(bubble && incoming && outgoing).toBeDefined();
  expect(incoming!.y).toBeGreaterThan(bubble!.y + bubble!.height);
  expect(outgoing!.x).toBeGreaterThan(incoming!.x);
});

test("message avatar follows a change of its content", async () => {
  const app = await open("./message-kind.fixture.tsx", { platform: "macos" });
  expect(app.shows("text:Element avatar")).toBe(true);
  await app.press("text:Swap");
  await app.waitUntil(() => app.shows("text:Other avatar"));
  expect(app.shows("text:Element avatar")).toBe(false);
  await app.press("text:Swap");
  await app.waitUntil(() => app.shows("text:Element avatar"));
});
