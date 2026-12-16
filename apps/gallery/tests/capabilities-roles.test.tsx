import { expect, open, test } from "nsh/test";

test("Status and Toast are status roles, and an error toast is an alert", async () => {
  const app = await open("./capabilities-roles.fixture.tsx", { clock: {} });
  expect(app.accessibility("id:status-on")?.role).toBe("status");
  expect(app.accessibility("id:toast-status")?.role).toBe("status");
  expect(app.accessibility("id:toast-error")?.role).toBe("alert");
});
