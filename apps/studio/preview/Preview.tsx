import { View, signal } from "nsh";

// The preview board: four tabs covering the library's components under the live theme.
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/packages/ui/tabs";

import { FeedbackTab } from "./Feedback";
import { FormsTab } from "./Forms";
import { OverviewTab } from "./Overview";
import { SurfacesTab } from "./Surfaces";

export function Preview() {
  const tab = signal("overview");
  return (
    <View style={{ gap: 16, width: "100%" }}>
      <Tabs value={tab()} onValueChange={(value) => tab.set(value)}>
        <TabsList variant="default" size="sm" fill>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="forms">Forms</TabsTrigger>
          <TabsTrigger value="surfaces">Surfaces</TabsTrigger>
          <TabsTrigger value="feedback">Feedback</TabsTrigger>
        </TabsList>
        <TabsContent value="overview">
          <OverviewTab />
        </TabsContent>
        <TabsContent value="forms">
          <FormsTab />
        </TabsContent>
        <TabsContent value="surfaces">
          <SurfacesTab />
        </TabsContent>
        <TabsContent value="feedback">
          <FeedbackTab />
        </TabsContent>
      </Tabs>
    </View>
  );
}
