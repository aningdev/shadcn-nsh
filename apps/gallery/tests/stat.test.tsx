import { expect, open, test } from "nsh/test";

test("a row of stats renders its labels, values and notes on both platforms", async () => {
  for (const platform of ["macos", "ios"] as const) {
    const app = await open("./stat.fixture.tsx", { platform });
    for (const line of ["Latency", "42", "ms", "p95", "Uptime", "99.9", "Errors"]) {
      expect(app.texts()).toContain(line);
    }
    expect(app.layout("id:group")).toBeDefined();
  }
});

test("a stat's value takes its tone, and a quiet one takes the page's ink", async () => {
  const app = await open("./stat.fixture.tsx", { platform: "macos" });
  expect(app.spanStyle("text:42").color).not.toBe(app.spanStyle("text:99.9").color);
});
