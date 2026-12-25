import { Scroll, signal, View } from "nsh";

import { Toaster } from "@/components/ui/toast";

import { ShippingCalendarCard } from "../../features/dashboard/calendar-card";
import type { Period } from "../../features/dashboard/data";
import { DashboardHeader } from "../../features/dashboard/header";
import { MetricsSection } from "../../features/dashboard/metrics";
import { OrdersSection } from "../../features/dashboard/orders-calendar";
import { ProductFormCard } from "../../features/dashboard/product-column";
import {
  ChatCard,
  NotificationPrefsCard,
  ReturnsEmptyCard,
  ReviewCard,
  SyncCard,
} from "../../features/dashboard/support-column";
import { DeliveryCard, FaqCard, TeamCard } from "../../features/dashboard/team-column";
import { paneWidth } from "../../lib/layout";

const row = { flexDirection: "row" as const, alignItems: "flex-start" as const, gap: 16 };
const column = { flexGrow: 1, flexBasis: 0, minWidth: 0, gap: 16 };

/** The page, basic controls first: the forms and the settings, then the figures and the charts,
 * and the wide table and the calendar at the end. */
export function DashboardDemo() {
  const period = signal<Period>("30d");
  const wide = () => paneWidth() >= 1080;
  return (
    <View style={{ flex: 1 }} accessibilityLabel="Northwind dashboard">
      <Scroll style={{ flex: 1 }} testID="page">
        <View
          style={{
            width: "100%",
            alignItems: "center",
            paddingHorizontal: paneWidth() < 720 ? 12 : 20,
            paddingTop: 16,
            paddingBottom: 32,
          }}
        >
          <View style={{ width: "100%", maxWidth: 1440, gap: 16 }}>
            <DashboardHeader period={period} onPeriodChange={(next) => period.set(next)} />
            <ControlCards />
            <MetricsSection period={period} />
            <View
              style={{ flexDirection: wide() ? "row" : "column", alignItems: "stretch", gap: 16 }}
            >
              <View style={wide() ? { ...column, flexGrow: 2 } : { minWidth: 0 }}>
                <OrdersSection />
              </View>
              <View style={wide() ? column : { minWidth: 0 }}>
                <ShippingCalendarCard />
              </View>
            </View>
          </View>
        </View>
      </Scroll>
      <Toaster />
    </View>
  );
}

/** The cards of forms, choices and messages: three columns, two, or one by the pane's width. */
function ControlCards() {
  const choices = () => (
    <>
      <DeliveryCard />
      <NotificationPrefsCard />
      <TeamCard />
    </>
  );
  const status = () => (
    <View style={row}>
      <View style={column}>
        <SyncCard />
      </View>
      <View style={column}>
        <ReturnsEmptyCard />
      </View>
    </View>
  );
  return (
    <>
      {paneWidth() >= 1080 ? (
        <View style={row}>
          <View style={column}>
            <ProductFormCard />
          </View>
          <View style={column}>{choices()}</View>
          <View style={column}>
            <ReviewCard />
            <ChatCard />
            <FaqCard />
            {status()}
          </View>
        </View>
      ) : paneWidth() >= 720 ? (
        <>
          <View style={row}>
            <View style={column}>
              <ProductFormCard />
            </View>
            <View style={column}>{choices()}</View>
          </View>
          <View style={row}>
            <View style={column}>
              <ChatCard />
            </View>
            <View style={column}>
              <ReviewCard />
              <FaqCard />
              {status()}
            </View>
          </View>
        </>
      ) : (
        <>
          <ProductFormCard />
          {choices()}
          <ReviewCard />
          <ChatCard />
          <FaqCard />
          <SyncCard />
          <ReturnsEmptyCard />
        </>
      )}
    </>
  );
}
