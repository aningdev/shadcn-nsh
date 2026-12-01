import { mount, signal, Text, View } from "nsh";

import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "../../../packages/ui";

function App() {
  const opened = signal<string | null>(null);
  const open = (href: string) => opened.set(href);
  return (
    <View style={{ gap: 8, padding: 12 }}>
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/" openWith="app" onOpen={({ href }) => open(href)}>
              Home
            </BreadcrumbLink>
            <BreadcrumbSeparator />
          </BreadcrumbItem>
          <BreadcrumbItem>
            <BreadcrumbLink href="/components" openWith="app" onOpen={({ href }) => open(href)}>
              Components
            </BreadcrumbLink>
            <BreadcrumbSeparator />
          </BreadcrumbItem>
          <BreadcrumbItem>
            <BreadcrumbLink href="/archive" openWith="app" disabled>
              Archive
            </BreadcrumbLink>
            <BreadcrumbSeparator />
          </BreadcrumbItem>
          <BreadcrumbItem>
            <BreadcrumbEllipsis />
            <BreadcrumbSeparator />
          </BreadcrumbItem>
          <BreadcrumbItem>
            <BreadcrumbPage>Breadcrumb</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <Text>{`opened=${opened() ?? "none"}`}</Text>
    </View>
  );
}

mount(App);
