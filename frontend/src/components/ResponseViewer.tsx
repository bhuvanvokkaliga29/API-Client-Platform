"use client";

import { useState } from "react";
import { useStore } from "@/store/useStore";
import { cn } from "@/lib/utils";
import CodeMirror from '@uiw/react-codemirror';
import { json } from '@codemirror/lang-json';
import { Clock, HardDrive, AlertCircle } from "lucide-react";

type Tab = "Body" | "Headers";

export default function ResponseViewer({ tabId }: { tabId: string }) {
  const { responses } = useStore();
  const [activeTab, setActiveTab] = useState<Tab>("Body");
  
  const response = responses[tabId];

  if (response === undefined) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground text-sm bg-card border border-border shadow-sm rounded-md m-0">
        Enter the URL and click Send to get a response
      </div>
    );
  }

  if (response === null) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground text-sm bg-card border border-border shadow-sm rounded-md">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
          Sending Request...
        </div>
      </div>
    );
  }

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " B";
    else if (bytes < 1048576) return (bytes / 1024).toFixed(2) + " KB";
    else return (bytes / 1048576).toFixed(2) + " MB";
  };

  const isError = response.status === 0 || response.status >= 400;

  // Format response data for CodeMirror
  let displayData = "";
  if (typeof response.data === "string") {
    displayData = response.data;
  } else {
    try {
      displayData = JSON.stringify(response.data, null, 2);
    } catch {
      displayData = "Could not parse response data";
    }
  }

  return (
    <div className="flex flex-col h-full bg-card rounded-md border border-border shadow-sm mt-2">
      {/* Response Header / Meta */}
      <div className="flex items-center justify-between p-2 border-b border-border text-sm">
        <div className="flex items-center gap-4 font-medium">
          <div className={cn(
            "flex items-center gap-1.5 px-2 py-1 rounded",
            response.status === 0 ? "text-red-500 bg-red-500/10" :
            response.status < 300 ? "text-green-500 bg-green-500/10" :
            response.status < 400 ? "text-yellow-500 bg-yellow-500/10" :
            "text-red-500 bg-red-500/10"
          )}>
            Status: {response.status === 0 ? "Error" : response.status}
          </div>
          
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <Clock className="w-4 h-4" />
            <span className={cn(response.time > 1000 && "text-yellow-500")}>{response.time} ms</span>
          </div>

          <div className="flex items-center gap-1.5 text-muted-foreground">
            <HardDrive className="w-4 h-4" />
            <span>{formatSize(response.size)}</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center border-b border-border px-4 pt-2 gap-6 text-sm font-medium">
        {["Body", "Headers"].map((tab) => (
          <button 
            key={tab}
            className={cn(
              "pb-2 border-b-2 transition-colors",
              activeTab === tab ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"
            )}
            onClick={() => setActiveTab(tab as Tab)}
          >
            {tab}
            {tab === "Headers" && response.headers && <span className="ml-1 text-xs font-normal">({Object.keys(response.headers).length})</span>}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-4 bg-background">
        {activeTab === "Body" && (
          <div className="h-full border border-border rounded overflow-hidden">
             <CodeMirror
                value={displayData}
                height="100%"
                extensions={[json()]}
                theme="dark"
                editable={false}
                className="h-full font-mono text-sm"
              />
          </div>
        )}

        {activeTab === "Headers" && (
          <div className="border border-border rounded overflow-hidden">
            <div className="grid grid-cols-2 border-b border-border bg-secondary text-xs font-semibold text-muted-foreground">
              <div className="p-2 border-r border-border">Key</div>
              <div className="p-2">Value</div>
            </div>
            {Object.entries(response.headers || {}).map(([key, value]) => (
              <div key={key} className="grid grid-cols-2 border-b border-border last:border-b-0 hover:bg-secondary/30 transition-colors text-sm">
                <div className="p-2 border-r border-border font-mono text-foreground break-all">{key}</div>
                <div className="p-2 font-mono text-muted-foreground break-all">{String(value)}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
