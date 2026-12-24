// The official pagination scene (`references/nsh/website/demos/el-pagination.tsx`) with this
// library's Pagination: search results paged with a count and a compact pager beside them, and an
// archive whose ellipsis opens the pages it leaves out. An inspector holds the page of the total
// and the events.
import { signal, Text, View } from "nsh";

import { Button } from "@/packages/ui/button";
import { Menu, MenuContent, MenuGroupLabel, MenuItem, MenuTrigger } from "@/packages/ui/menu";
import { Pagination, paginationArrows, type PaginationItemState } from "@/packages/ui/pagination";
import { Toggle } from "@/packages/ui/toggle";

import { runDemo } from "./demo-entry";
import { DemoCard, DemoPage, DemoSection } from "./kit";
import { sectionSurface } from "./look";
import { desktop, Log, Panel, Segmented, Split, ui, wide } from "./stage";

// Five pages show in a narrow frame, seven in a wide one.
const total = 238;
const page = signal(1);
const perPage = signal<"10" | "25">("10");
const chapter = signal(1);
const events = signal<string[]>([]);

const pages = () => Math.ceil(total / Number(perPage()));
const first = () => (page() - 1) * Number(perPage()) + 1;
const last = () => Math.min(page() * Number(perPage()), total);

const changed = (next: number) => {
  page.set(next);
  events.set([`onPageChange(${next})`, ...events()].slice(0, 4));
};

// An archive of ten thousand pages: ten pages show at most, so every run between them is an
// ellipsis, and a press on one opens the nearest of the pages it leaves out.
const ARCHIVE = 10000;
const archivePage = signal(5000);
const visible = signal<"5" | "7" | "9">("5");
const offline = signal(false);
const moves = signal<string[]>([]);

/** Thousands, as the archive counts them: 5,000. */
const grouped = (value: number) => value.toLocaleString("en-US");

const goTo = (next: number) => {
  archivePage.set(next);
  moves.set([`onPageChange(${grouped(next)})`, ...moves()].slice(0, 2));
};

/**
 * The pages an ellipsis' menu lists: all of a short run, else the window of 25 at the run's end
 * nearest the page shown (the run's own start going forward, its end coming back).
 */
const nearPages = (start: number, end: number, current: number, limit = 25): number[] => {
  const [from, to] =
    end - start <= limit
      ? [start, end]
      : start > current
        ? [start, start + limit]
        : [end - limit, end];
  return Array.from({ length: to - from }, (_, i) => from + i);
};

/** A page's content: its number, the arrows, and the ellipsis a menu of the run it hides. */
function pageContent(item: PaginationItemState) {
  if (item.kind === "page")
    return <Text style={{ fontVariant: ["tabular-nums"] }}>{grouped(item.page)}</Text>;
  if (item.kind !== "ellipsis") return paginationArrows(item);
  const start = item.start ?? 1;
  const end = item.end ?? start + 1;
  return (
    <Menu>
      <MenuTrigger>
        <View
          accessibilityLabel={`Pages ${grouped(start)} to ${grouped(end - 1)}`}
          style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
        >
          <Text style={{ color: ui().muted }}>…</Text>
        </View>
      </MenuTrigger>
      <MenuContent>
        <MenuGroupLabel>{`Pages ${grouped(start)}–${grouped(end - 1)}`}</MenuGroupLabel>
        <Each of={nearPages(start, end, archivePage())}>
          {(at) => <MenuItem onSelect={() => goTo(at())}>{grouped(at())}</MenuItem>}
        </Each>
      </MenuContent>
    </Menu>
  );
}

function App() {
  return (
    <DemoPage title="Pagination">
      <Text style={{ color: ui().muted }}>
        {desktop ? "Click a page, or Tab to one and press Return" : "Tap a page"}
      </Text>

      <Split
        gap={14}
        inspector={
          <>
            <Panel title="page · totalPages">
              <Text class="text-foreground" style={{ fontSize: 13 }}>
                {`${page()} of ${pages()}`}
              </Text>
            </Panel>
            <Log title="onPageChange(page)" lines={events()} minHeight={110} />
          </>
        }
      >
        <View style={{ ...sectionSurface({ padded: true }), gap: 14 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 8,
            }}
          >
            <Text class="text-muted-foreground" style={{ fontSize: 13 }}>
              {`Showing ${first()}–${last()} of ${total} results`}
            </Text>
            <Segmented
              size="sm"
              options={["10", "25"] as const}
              value={perPage()}
              onChange={(next) => {
                const row = first();
                perPage.set(next);
                page.set(Math.floor((row - 1) / Number(next)) + 1);
              }}
            />
          </View>
          <Pagination
            variant="default"
            size="md"
            page={page()}
            totalPages={pages()}
            visiblePages={wide() ? 7 : 5}
            accessibilityLabel="Search results pages"
            previousAccessibilityLabel="Previous"
            nextAccessibilityLabel="Next"
            class="flex-wrap gap-1"
            onPageChange={(next) => changed(next)}
          />
          <Pagination
            variant="default"
            size="lg"
            page={page()}
            totalPages={pages()}
            visiblePages={wide() ? 7 : 5}
            accessibilityLabel="Search results pages, large"
            previousAccessibilityLabel="Previous"
            nextAccessibilityLabel="Next"
            class="flex-wrap gap-1"
            onPageChange={(next) => changed(next)}
          />
          <View style={{ height: 1, backgroundColor: ui().line }} />
          <Pagination
            compact
            variant="outline"
            page={chapter()}
            totalPages={12}
            accessibilityLabel="Chapters"
            previousAccessibilityLabel="Previous chapter"
            nextAccessibilityLabel="Next chapter"
            class="items-center justify-between"
            onPageChange={(next) => chapter.set(next)}
          >
            <Text class="text-muted-foreground" style={{ fontSize: 13 }}>
              {`Chapter ${chapter()} of 12`}
            </Text>
          </Pagination>
        </View>
      </Split>

      <DemoCard>
        <DemoSection title="A jump menu" axis="block">
          <Text style={{ color: ui().muted }}>
            Ten thousand pages, at most {visible()} of them in the row: every run left out is an
            ellipsis, and a press on it opens the pages nearest the one shown.
          </Text>

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 8,
            }}
          >
            <Text style={{ fontSize: 13, color: ui().text }}>
              {`Page ${grouped(archivePage())} of ${grouped(ARCHIVE)}`}
            </Text>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
              <Button variant="ghost" size="sm" onPress={() => goTo(1)}>
                First page
              </Button>
              <Button variant="ghost" size="sm" onPress={() => goTo(ARCHIVE)}>
                Last page
              </Button>
              <Toggle
                size="sm"
                pressed={offline()}
                onPressedChange={(pressed) => offline.set(pressed)}
              >
                Offline
              </Toggle>
            </View>
          </View>

          <Pagination
            size="sm"
            page={archivePage()}
            totalPages={ARCHIVE}
            visiblePages={wide() ? Number(visible()) : 5}
            disabled={offline()}
            accessibilityLabel="Archive pages"
            previousAccessibilityLabel="Previous page"
            nextAccessibilityLabel="Next page"
            class="flex-wrap gap-1"
            onPageChange={(next) => goTo(next)}
            renderItem={(item) => pageContent(item)}
          />

          <View style={{ flexDirection: "row", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <Segmented
              label="visiblePages"
              options={["5", "7", "9"] as const}
              value={visible()}
              onChange={(next) => visible.set(next)}
            />
            <Text style={{ fontSize: 12, color: ui().muted }}>{moves()[0] ?? "No change yet"}</Text>
          </View>
        </DemoSection>
      </DemoCard>
    </DemoPage>
  );
}

runDemo(App);
