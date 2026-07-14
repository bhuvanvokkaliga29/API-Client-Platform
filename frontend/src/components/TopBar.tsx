"use client";

import { useEffect } from "react";
import { User, Settings, Database, Plus } from "lucide-react";
import { useStore, Environment } from "@/store/useStore";

export default function TopBar() {
  const { environments, setEnvironments, activeEnvironmentId, setActiveEnvironment } = useStore();

  useEffect(() => {
    fetch("http://localhost:8000/api/environments")
      .then(res => res.json())
      .then(data => {
        setEnvironments(data);
        if (data.length > 0 && !activeEnvironmentId) {
          setActiveEnvironment(data[0].id);
        }
      })
      .catch(console.error);
  }, []);

  return (
    <div className="flex items-center justify-between h-12 px-4 border-b border-border bg-card">
      <div className="flex items-center gap-4">
        <div className="font-bold text-lg flex items-center gap-2">
          <div className="w-6 h-6 bg-orange-500 rounded-full flex items-center justify-center">
            <span className="text-white text-xs">🚀</span>
          </div>
          Postman Clone
        </div>
        <div className="flex items-center gap-2 text-sm ml-4 border-l border-border pl-4">
          <button className="text-muted-foreground hover:text-foreground font-medium">Home</button>
          <button className="text-foreground font-medium">Workspaces</button>
          <button className="text-muted-foreground hover:text-foreground font-medium">API Network</button>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 border border-border rounded-md px-2 py-1 bg-background text-sm">
          <Database className="w-4 h-4 text-muted-foreground" />
          <select 
            className="bg-transparent border-none outline-none text-foreground text-sm cursor-pointer"
            value={activeEnvironmentId || ""}
            onChange={(e) => setActiveEnvironment(e.target.value ? Number(e.target.value) : null)}
          >
            <option value="">No Environment</option>
            {environments.map(env => (
              <option key={env.id} value={env.id}>{env.name}</option>
            ))}
          </select>
        </div>
        <button className="p-1.5 hover:bg-secondary rounded text-muted-foreground hover:text-foreground">
          <Settings className="w-4 h-4" />
        </button>
        <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center">
          <User className="w-4 h-4" />
        </div>
      </div>
    </div>
  );
}
