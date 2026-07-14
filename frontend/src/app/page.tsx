"use client";

import { Panel, Group, Separator } from "react-resizable-panels";
import Sidebar from "@/components/Sidebar";
import TopBar from "@/components/TopBar";
import Workspace from "@/components/Workspace";

export default function Home() {
  return (
    <div className="flex h-screen flex-col bg-background text-foreground overflow-hidden">
      <TopBar />
      <div className="flex-1 overflow-hidden">
        <Group orientation="horizontal">
          <Panel defaultSize="20" minSize="15" maxSize="40" className="border-r border-border">
            <Sidebar />
          </Panel>
          <Separator className="w-1 bg-border hover:bg-primary/50 transition-colors cursor-col-resize" />
          <Panel defaultSize="80" minSize="50">
            <Workspace />
          </Panel>
        </Group>
      </div>
    </div>
  );
}
