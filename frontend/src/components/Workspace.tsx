"use client";

import { useStore } from "@/store/useStore";
import { Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";
import RequestBuilder from "./RequestBuilder";
import ResponseViewer from "./ResponseViewer";
import { Panel, Group, Separator } from "react-resizable-panels";

export default function Workspace() {
  const { tabs, activeTabId, setActiveTab, closeTab, addTab } = useStore();

  const handleAddTab = () => {
    addTab({
      id: Math.random().toString(36).substring(7),
      name: "Untitled Request",
      method: "GET",
      url: "",
      headers: [],
      queryParams: [],
      bodyType: "none",
      bodyContent: "",
      auth: { type: "none" }
    });
  };

  const activeTab = tabs.find(t => t.id === activeTabId);

  if (tabs.length === 0) {
    return (
      <div className="flex-1 h-full flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="text-2xl font-bold mb-4">Postman Clone Workspace</div>
          <button 
            onClick={handleAddTab}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 flex items-center gap-2 mx-auto font-medium"
          >
            <Plus className="w-4 h-4" /> New Request
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Tabs Header */}
      <div className="flex items-center overflow-x-auto border-b border-border bg-card hide-scrollbar">
        {tabs.map((tab) => (
          <div 
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "flex items-center gap-2 px-3 py-2 border-r border-border min-w-[150px] max-w-[200px] cursor-pointer group text-sm",
              activeTabId === tab.id ? "bg-background border-t-2 border-t-orange-500 text-foreground" : "text-muted-foreground hover:bg-secondary"
            )}
          >
            <span className={cn(
              "font-bold text-[10px]",
              tab.method === "GET" && "text-green-500",
              tab.method === "POST" && "text-yellow-500",
              tab.method === "PUT" && "text-blue-500",
              tab.method === "DELETE" && "text-red-500",
            )}>{tab.method}</span>
            <span className="truncate flex-1">{tab.name || tab.url || "Untitled"}</span>
            <button 
              onClick={(e) => { e.stopPropagation(); closeTab(tab.id); }}
              className={cn("p-0.5 rounded-full hover:bg-muted", activeTabId === tab.id ? "opacity-100" : "opacity-0 group-hover:opacity-100")}
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        ))}
        <button onClick={handleAddTab} className="p-2 hover:bg-secondary text-muted-foreground hover:text-foreground">
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Main Request/Response Split */}
      {activeTab && (
        <div className="flex-1 overflow-hidden p-2">
          <Group orientation="vertical">
            <Panel defaultSize="50" minSize="20">
              <RequestBuilder tabId={activeTab.id} />
            </Panel>
            <Separator className="h-2 w-full bg-border/50 hover:bg-primary/50 transition-colors cursor-row-resize my-1 rounded" />
            <Panel defaultSize="50" minSize="20">
              <ResponseViewer tabId={activeTab.id} />
            </Panel>
          </Group>
        </div>
      )}
    </div>
  );
}
