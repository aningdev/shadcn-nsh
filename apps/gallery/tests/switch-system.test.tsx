import { expect, open, test } from "nsh/test";

type App = Awaited<ReturnType<typeof open>>;

/** The switches in the accessibility tree, by name. */
const switches = (app: App) =>
  (app.accessibility()?.children ?? []).filter((node) => node.role === "switch");

/** The props the system's switch is given, as the stub sees them. */
type SystemSwitchProps = {
  checked?: boolean;
  accessibilityLabel?: string | null;
  testID?: string;
  tooltip?: string;
  onLayout?: unknown;
  ref?: unknown;
  onChange?: (event: { checked: boolean }) => void;
};

/** The system's switch, stubbed: a test can tell it from the drawn one and flip it. */
function systemSwitch(extra: Record<string, unknown> = {}) {
  const seen: SystemSwitchProps[] = [];
  return {
    seen,
    options: {
      modules: {
        "nsh/mobile": {
          ...extra,
          Switch: (props: SystemSwitchProps) => {
            seen.push(props);
            return "system";
          },
        },
      },
    },
  };
}

test("iOS apple hands the default switches to the system, host props and all", async () => {
  const { seen, options } = systemSwitch();
  const app = await open("./switch-system.fixture.tsx", options);
  await app.wait(100);

  // The labelled rows put the system's switch where the track was; a lone default switch is
  // the system's itself. Every other switch in the fixture stays drawn.
  expect(seen.map((props) => props.accessibilityLabel)).toEqual([
    null,
    null,
    "Bluetooth",
    "Uncontrolled lone",
    null,
  ]);
  expect(seen.map((props) => props.testID)).toEqual([
    undefined,
    undefined,
    "bluetooth",
    "uncontrolled-lone",
    undefined,
  ]);
  expect(seen[2]!.tooltip).toBe("Bluetooth switch");
  // `ref` and `onLayout` are host bindings of the system control; a real control takes them (the
  // next test reads the fixture's own report).
});

test("a lone system switch reports its ref and layout", async () => {
  const app = await open("./switch-system.fixture.tsx");
  await app.wait(100);
  expect(app.texts()).toContain("ref:yes|layout:yes");
});

test("a switch that asks for more than a system switch draws the drawn one", async () => {
  const { seen, options } = systemSwitch();
  const app = await open("./switch-system.fixture.tsx", options);
  await app.wait(100);

  expect(seen.length).toBe(5);
  const names = switches(app).map((node) => node.name);
  for (const name of ["Small", "Invalid", "Styled", "Slopped", "Hinted"]) {
    expect(names).toContain(name);
  }
  await app.press("role:switch[Small]");
  await app.wait(50);
  expect(switches(app).find((node) => node.name === "Small")?.checked).toBe("false");
});

test("the row and a Label tick on the system path", async () => {
  const haptics: number[] = [];
  const { options } = systemSwitch({
    isAvailable: true,
    "Haptics.selection": () => haptics.push(1),
  });
  const app = await open("./switch-system.fixture.tsx", options);
  await app.wait(100);

  await app.press("role:switch[Wi-Fi]");
  expect(haptics.length).toBe(1);
  await app.press("id:bluetooth-label");
  expect(haptics.length).toBe(2);
  await app.press("id:bluetooth-label");
  expect(haptics.length).toBe(3);
});

test("macOS keeps every switch drawn", async () => {
  const { seen, options } = systemSwitch();
  const app = await open("./switch-system.fixture.tsx", { ...options, platform: "macos" });
  await app.wait(100);

  expect(seen.length).toBe(0);
  expect(switches(app).map((node) => node.name)).toContain("Bluetooth");
  await app.press("role:switch[Wi-Fi]");
  await app.wait(50);
  expect(app.texts()).toContain("wifi:true|bluetooth:false|calls:1");
});

test("leaving the Apple theme draws the system switches; coming back hands them over again", async () => {
  const { seen, options } = systemSwitch();
  const app = await open("./switch-system.fixture.tsx", options);
  await app.wait(100);
  expect(seen.length).toBe(5);

  await app.press("id:theme");
  await app.wait(100);
  expect(seen.length).toBe(5);
  expect(switches(app).map((node) => node.name)).toContain("Bluetooth");

  await app.press("id:theme");
  await app.wait(100);
  expect(seen.length).toBe(10);
});

test("an uncontrolled Switch flips under iOS apple, survives theme switches, and flips on macOS", async () => {
  const { seen, options } = systemSwitch();
  const app = await open("./switch-system.fixture.tsx", options);
  await app.wait(100);
  expect(app.texts()).toContain("uncontrolled:init|init");
  expect(seen[3]?.checked).toBe(false);
  expect(seen[4]?.checked).toBe(false);

  // Flip the labelled uncontrolled switch on the system path.
  await app.press("role:switch[Uncontrolled row]");
  await app.wait(50);
  expect(app.texts()).toContain("uncontrolled:init|true");

  // Switch off the Apple theme to the drawn path: uncontrolled state stays true, flip the lone
  // switch to true as well, then return to Apple theme and verify SystemSwitch mounts with true.
  await app.press("id:theme");
  await app.wait(100);
  expect(switches(app).find((node) => node.name === "Uncontrolled row")?.checked).toBe("true");
  await app.press("id:uncontrolled-lone");
  await app.wait(50);
  expect(app.texts()).toContain("uncontrolled:true|true");
  await app.press("id:theme");
  await app.wait(100);
  const remountedLone = seen.slice(5).find((props) => props.testID === "uncontrolled-lone");
  expect(remountedLone?.checked).toBe(true);
  expect(seen.slice(5).filter((props) => props.checked).length).toBe(3);

  // Flip row back to false on the system path and verify it persists to the drawn path.
  await app.press("role:switch[Uncontrolled row]");
  await app.wait(50);
  expect(app.texts()).toContain("uncontrolled:true|false");
  await app.press("id:theme");
  await app.wait(100);
  expect(switches(app).find((node) => node.name === "Uncontrolled row")?.checked).toBe("false");

  // On real headless iOS apple (without stub), both lone (via Label) and labelled uncontrolled switches flip.
  const ios = await open("./switch-system.fixture.tsx");
  await ios.wait(100);
  await ios.press("id:uncontrolled-lone-label");
  await ios.press("role:switch[Uncontrolled row]");
  await ios.wait(50);
  expect(ios.texts()).toContain("uncontrolled:true|true");
  await ios.press("id:uncontrolled-lone-label");
  await ios.wait(50);
  expect(ios.texts()).toContain("uncontrolled:false|true");

  // On macOS (drawn path), both lone and labelled uncontrolled switches flip back and forth.
  const mac = await open("./switch-system.fixture.tsx", { platform: "macos" });
  await mac.wait(100);
  await mac.press("id:uncontrolled-lone");
  await mac.press("role:switch[Uncontrolled row]");
  await mac.wait(50);
  expect(mac.texts()).toContain("uncontrolled:true|true");
  await mac.press("id:uncontrolled-lone");
  await mac.wait(50);
  expect(mac.texts()).toContain("uncontrolled:false|true");
});
