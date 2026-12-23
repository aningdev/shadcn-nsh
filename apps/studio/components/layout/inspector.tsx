import { Scroll, View, windowSize } from "nsh";

import { Alert, AlertDescription, AlertTitle } from "@/packages/ui/alert";
import { Button } from "@/packages/ui/button";
import { TabTitle, Tabs, TabsContent, TabsList, TabsTrigger } from "@/packages/ui/tabs";

import { ColorsPanel } from "../../features/inspector/colors";
import { FontsPanel } from "../../features/inspector/fonts";
import { MotionPanel } from "../../features/inspector/motion";
import { ShapePanel } from "../../features/inspector/shape";
import { SurfacesPanel } from "../../features/inspector/surfaces";
import { sectionChanged, type ConfigSection } from "../../lib/config";
import {
  CATEGORIES,
  category,
  config,
  error,
  resetSection,
  setCategory,
  type Category,
} from "../../lib/state";
import { ChangedDot } from "../changed-dot";
import { BaseSelect } from "./header";

const LABELS: Record<Category, string> = {
  colors: "Colors",
  shape: "Shape",
  surfaces: "Surfaces",
  motion: "Motion",
  fonts: "Fonts",
};

const SECTIONS: Record<Category, ConfigSection> = {
  colors: "colors",
  shape: "shape",
  surfaces: "surfaces",
  motion: "motion",
  fonts: "fonts",
};

function ErrorBanner() {
  const message = () => error();
  return (
    <Alert variant="destructive">
      <AlertTitle>Theme error</AlertTitle>
      <AlertDescription>{message() ?? ""}</AlertDescription>
    </Alert>
  );
}

export function Inspector() {
  const compact = () => windowSize().width < 760;
  const changed = (id: Category) => sectionChanged(config(), SECTIONS[id]);
  return (
    <View style={{ flex: 1, minHeight: 0, minWidth: 0, width: "100%" }}>
      <Tabs
        value={category()}
        onValueChange={(value) => setCategory(value as Category)}
        style={{ flex: 1, minHeight: 0, minWidth: 0, width: "100%" }}
      >
        <View style={{ width: "100%", paddingHorizontal: 16, paddingTop: 12, gap: 10 }}>
          {error() !== null ? <ErrorBanner /> : null}
          {compact() ? <BaseSelect width="100%" /> : null}
          <TabsList size="sm" fill>
            <Each of={CATEGORIES}>
              {(id) => (
                <TabsTrigger value={id()} testID={`tab-${id()}`}>
                  <TabTitle name={LABELS[id()]} selected={category() === id()}>
                    {changed(id()) ? <ChangedDot testID={`dot-tab-${id()}`} /> : null}
                  </TabTitle>
                </TabsTrigger>
              )}
            </Each>
          </TabsList>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "flex-end" }}>
            <Button
              variant="ghost"
              size="sm"
              disabled={!changed(category())}
              onPress={() => resetSection(SECTIONS[category()])}
            >
              {`Reset ${LABELS[category()]}`}
            </Button>
          </View>
        </View>
        <Scroll
          keyboardShouldPersistTaps="handled"
          style={{ flex: 1, minHeight: 0, minWidth: 0, width: "100%" }}
        >
          <View
            style={{
              width: "100%",
              minWidth: 0,
              paddingHorizontal: 16,
              paddingBottom: 16,
              paddingTop: 4,
            }}
          >
            <TabsContent value="colors">
              <ColorsPanel />
            </TabsContent>
            <TabsContent value="shape">
              <ShapePanel />
            </TabsContent>
            <TabsContent value="surfaces">
              <SurfacesPanel />
            </TabsContent>
            <TabsContent value="motion">
              <MotionPanel />
            </TabsContent>
            <TabsContent value="fonts">
              <FontsPanel />
            </TabsContent>
          </View>
        </Scroll>
      </Tabs>
    </View>
  );
}
