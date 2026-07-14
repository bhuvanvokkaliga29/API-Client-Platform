"use client";

import { useState, useEffect } from "react";
import { Folder, History as HistoryIcon, Plus, MoreVertical, Trash, Send } from "lucide-react";
import { useStore } from "@/store/useStore";
import { cn } from "@/lib/utils";

type Tab = "collections" | "history";

export default function Sidebar() {
  const [activeTab, setActiveTab] = useState<Tab>("collections");
  const [collections, setCollections] = useState<any[]>([]);
  const [history, setHistory] = useState<any[]>([]);
  const { addTab } = useStore();

  useEffect(() => {
    fetch("http://localhost:8000/api/collections")
      .then(res => res.json())
      .then(data => setCollections(data))
      .catch(console.error);

    fetch("http://localhost:8000/api/history")
      .then(res => res.json())
      .then(data => setHistory(data))
      .catch(console.error);
  }, [activeTab]); // Refetch when tabs change for now

  const handleOpenRequest = (req: any) => {
    addTab({
      id: Math.random().toString(36).substring(7),
      savedId: req.id,
      name: req.name || req.url,
      method: req.method,
      url: req.url,
      headers: req.headers || [],
      queryParams: req.query_params || [],
      bodyType: req.body_type || "none",
      bodyContent: req.body_content || "",
      auth: req.auth || { type: "none" }
    });
  };

  return (
    <div className="flex flex-col h-full bg-card">
      <div className="flex items-center border-b border-border text-sm font-medium">
        <button 
          className={cn("flex-1 py-2 text-center", activeTab === "collections" ? "border-b-2 border-primary text-primary" : "text-muted-foreground hover:text-foreground")}
          onClick={() => setActiveTab("collections")}
        >
          Collections
        </button>
        <button 
          className={cn("flex-1 py-2 text-center", activeTab === "history" ? "border-b-2 border-primary text-primary" : "text-muted-foreground hover:text-foreground")}
          onClick={() => setActiveTab("history")}
        >
          History
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        {activeTab === "collections" && (
          <div>
            <div className="flex items-center justify-between p-2 text-xs font-semibold uppercase text-muted-foreground hover:text-foreground group cursor-pointer">
              <span>My Workspace</span>
              <Plus className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <div className="space-y-1 mt-1">
              {collections.map(col => (
                <div key={col.id}>
                  <div className="flex items-center gap-2 p-1.5 hover:bg-secondary rounded cursor-pointer text-sm font-medium">
                    <Folder className="w-4 h-4 text-muted-foreground" />
                    <span className="truncate">{col.name}</span>
                  </div>
                  {col.requests?.length > 0 && (
                    <div className="ml-4 pl-2 border-l border-border space-y-1 mt-1">
                      {col.requests.map((req: any) => (
                        <div 
                          key={req.id} 
                          onClick={() => handleOpenRequest(req)}
                          className="flex items-center gap-2 p-1.5 hover:bg-secondary rounded cursor-pointer text-xs group"
                        >
                          <span className={cn(
                            "font-bold text-[10px]",
                            req.method === "GET" && "text-green-500",
                            req.method === "POST" && "text-yellow-500",
                            req.method === "PUT" && "text-blue-500",
                            req.method === "DELETE" && "text-red-500",
                          )}>{req.method}</span>
                          <span className="truncate flex-1">{req.name}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "history" && (
          <div className="space-y-1">
            {history.map(item => (
              <div 
                key={item.id}
                onClick={() => handleOpenRequest(item)}
                className="flex items-center gap-2 p-1.5 hover:bg-secondary rounded cursor-pointer text-xs"
              >
                <span className={cn(
                  "font-bold text-[10px]",
                  item.method === "GET" && "text-green-500",
                  item.method === "POST" && "text-yellow-500",
                  item.method === "PUT" && "text-blue-500",
                  item.method === "DELETE" && "text-red-500",
                )}>{item.method}</span>
                <span className="truncate text-muted-foreground flex-1">{item.url}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
