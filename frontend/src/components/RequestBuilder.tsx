"use client";

import { useState } from "react";
import { useStore, KeyValuePair } from "@/store/useStore";
import { Send, Save, ChevronDown, Trash2, CheckSquare, Square } from "lucide-react";
import { cn } from "@/lib/utils";
import CodeMirror from '@uiw/react-codemirror';
import { json } from '@codemirror/lang-json';

const METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"];
type Tab = "Params" | "Authorization" | "Headers" | "Body";

export default function RequestBuilder({ tabId }: { tabId: string }) {
  const { tabs, updateTab, setResponse, environments, activeEnvironmentId } = useStore();
  const [activeSubTab, setActiveSubTab] = useState<Tab>("Params");
  const [isSending, setIsSending] = useState(false);

  const req = tabs.find(t => t.id === tabId);
  if (!req) return null;

  const handleSend = async () => {
    setIsSending(true);
    setResponse(tabId, null); // Clear previous response
    
    // Resolve variables
    let finalUrl = req.url;
    const activeEnv = environments.find(e => e.id === activeEnvironmentId);
    if (activeEnv) {
      activeEnv.variables.filter(v => v.enabled).forEach(v => {
        finalUrl = finalUrl.replace(new RegExp(`{{${v.key}}}`, 'g'), v.value);
      });
    }

    try {
      const res = await fetch("http://localhost:8000/api/proxy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          method: req.method,
          url: finalUrl,
          headers: req.headers,
          body_type: req.bodyType,
          body_content: req.bodyContent
        })
      });
      const data = await res.json();
      setResponse(tabId, data);
    } catch (error: any) {
      setResponse(tabId, {
        status: 0,
        time: 0,
        size: 0,
        headers: {},
        data: error.message || "Network Error"
      });
    } finally {
      setIsSending(false);
    }
  };

  const handleSave = async () => {
    // Basic save to first collection for now if not already saved
    if (req.savedId) {
      // update logic would go here
      alert("Update saved request not fully implemented yet");
    } else {
      const colRes = await fetch("http://localhost:8000/api/collections");
      const cols = await colRes.json();
      if (cols.length > 0) {
        const firstColId = cols[0].id;
        const res = await fetch("http://localhost:8000/api/saved_requests", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            collection_id: firstColId,
            name: req.name === "Untitled Request" ? req.url : req.name,
            method: req.method,
            url: req.url,
            headers: req.headers,
            query_params: req.queryParams,
            body_type: req.bodyType,
            body_content: req.bodyContent,
            auth: req.auth
          })
        });
        const savedData = await res.json();
        updateTab(tabId, { savedId: savedData.id, name: savedData.name });
        alert("Saved to " + cols[0].name);
      } else {
        alert("No collections found to save to.");
      }
    }
  };

  return (
    <div className="flex flex-col h-full bg-card rounded-md border border-border shadow-sm">
      {/* URL Bar */}
      <div className="flex items-center gap-2 p-2 border-b border-border">
        <div className="flex items-center border border-border rounded-md bg-background overflow-hidden focus-within:ring-1 focus-within:ring-primary w-full">
          <select 
            className="bg-secondary/50 text-foreground font-semibold px-3 py-2 border-none outline-none appearance-none cursor-pointer"
            value={req.method}
            onChange={(e) => updateTab(tabId, { method: e.target.value })}
          >
            {METHODS.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
          <div className="w-[1px] bg-border h-full mx-1"></div>
          <input 
            type="text" 
            placeholder="Enter request URL or paste text"
            className="flex-1 bg-transparent px-3 py-2 outline-none text-sm font-mono text-foreground placeholder-muted-foreground"
            value={req.url}
            onChange={(e) => updateTab(tabId, { url: e.target.value })}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          />
        </div>
        <button 
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-md font-medium transition-colors"
          onClick={handleSend}
          disabled={isSending}
        >
          {isSending ? "Sending..." : "Send"}
        </button>
        <button 
          className="flex items-center gap-2 bg-secondary hover:bg-secondary/80 text-foreground px-4 py-2 rounded-md font-medium transition-colors border border-border"
          onClick={handleSave}
        >
          <Save className="w-4 h-4" /> Save
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center border-b border-border px-4 pt-2 gap-6 text-sm font-medium">
        {["Params", "Authorization", "Headers", "Body"].map((tab) => (
          <button 
            key={tab}
            className={cn(
              "pb-2 border-b-2 transition-colors",
              activeSubTab === tab ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"
            )}
            onClick={() => setActiveSubTab(tab as Tab)}
          >
            {tab}
            {tab === "Headers" && req.headers.length > 0 && <span className="ml-1 text-xs text-green-500">({req.headers.length})</span>}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-4 bg-background">
        {activeSubTab === "Params" && (
          <KeyValueTable 
            data={req.queryParams} 
            onChange={(data) => updateTab(tabId, { queryParams: data })}
            emptyLabel="Query Parameters"
          />
        )}
        
        {activeSubTab === "Headers" && (
          <KeyValueTable 
            data={req.headers} 
            onChange={(data) => updateTab(tabId, { headers: data })}
            emptyLabel="Headers"
          />
        )}

        {activeSubTab === "Body" && (
          <div className="flex flex-col h-full">
            <div className="flex items-center gap-4 mb-3 text-sm text-muted-foreground">
              {["none", "form-data", "x-www-form-urlencoded", "raw"].map(type => (
                <label key={type} className="flex items-center gap-1.5 cursor-pointer hover:text-foreground">
                  <input 
                    type="radio" 
                    name={`body-type-${tabId}`} 
                    checked={req.bodyType === type}
                    onChange={() => updateTab(tabId, { bodyType: type as any })}
                    className="accent-primary"
                  />
                  {type}
                </label>
              ))}
            </div>
            {req.bodyType === "raw" && (
              <div className="flex-1 border border-border rounded overflow-hidden">
                <CodeMirror
                  value={req.bodyContent}
                  height="100%"
                  extensions={[json()]}
                  theme="dark"
                  onChange={(val) => updateTab(tabId, { bodyContent: val })}
                  className="h-full font-mono text-sm"
                />
              </div>
            )}
            {req.bodyType !== "raw" && req.bodyType !== "none" && (
              <div className="text-muted-foreground text-sm flex items-center justify-center h-32 border border-dashed border-border rounded">
                Editor for {req.bodyType} not fully implemented in this demo. Use raw JSON.
              </div>
            )}
          </div>
        )}

        {activeSubTab === "Authorization" && (
          <div className="flex flex-col gap-4 max-w-md">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-muted-foreground">Type</label>
              <select 
                className="bg-secondary text-foreground border border-border rounded p-2 text-sm outline-none focus:ring-1 focus:ring-primary"
                value={req.auth.type}
                onChange={(e) => updateTab(tabId, { auth: { ...req.auth, type: e.target.value as any } })}
              >
                <option value="none">No Auth</option>
                <option value="bearer">Bearer Token</option>
                <option value="basic">Basic Auth</option>
              </select>
            </div>
            
            {req.auth.type === "bearer" && (
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-muted-foreground">Token</label>
                <input 
                  type="text" 
                  className="bg-secondary text-foreground border border-border rounded p-2 text-sm outline-none focus:ring-1 focus:ring-primary font-mono"
                  value={req.auth.token || ""}
                  onChange={(e) => updateTab(tabId, { auth: { ...req.auth, token: e.target.value } })}
                  placeholder="Token"
                />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function KeyValueTable({ data, onChange, emptyLabel }: { data: KeyValuePair[], onChange: (d: KeyValuePair[]) => void, emptyLabel: string }) {
  // Ensure there's always one empty row at the bottom
  const displayData = [...data, { id: Math.random().toString(), key: "", value: "", enabled: true }];

  const handleChange = (id: string, field: keyof KeyValuePair, val: any) => {
    let newData = [...data];
    const idx = newData.findIndex(d => d.id === id);
    if (idx === -1) {
      // Adding new row
      if (val) {
        newData.push({ id, key: field === "key" ? val : "", value: field === "value" ? val : "", enabled: true });
      }
    } else {
      newData[idx] = { ...newData[idx], [field]: val };
    }
    onChange(newData.filter(d => d.key || d.value)); // Filter out completely empty rows
  };

  const handleRemove = (id: string) => {
    onChange(data.filter(d => d.id !== id));
  };

  return (
    <div className="border border-border rounded overflow-hidden">
      <div className="grid grid-cols-[30px_1fr_1fr_40px] border-b border-border bg-secondary text-xs font-semibold text-muted-foreground">
        <div className="p-2 text-center"></div>
        <div className="p-2 border-l border-border">Key</div>
        <div className="p-2 border-l border-border">Value</div>
        <div className="p-2 border-l border-border text-center"></div>
      </div>
      {displayData.map((row, i) => (
        <div key={row.id} className="grid grid-cols-[30px_1fr_1fr_40px] border-b border-border last:border-b-0 hover:bg-secondary/30 transition-colors">
          <div className="p-2 flex items-center justify-center">
            {row.key || row.value ? (
              <button onClick={() => handleChange(row.id, "enabled", !row.enabled)} className="text-muted-foreground hover:text-foreground">
                {row.enabled ? <CheckSquare className="w-4 h-4 text-primary" /> : <Square className="w-4 h-4" />}
              </button>
            ) : null}
          </div>
          <div className="border-l border-border">
            <input 
              type="text" 
              className="w-full bg-transparent p-2 text-sm outline-none text-foreground font-mono placeholder-muted-foreground"
              placeholder="Key"
              value={row.key}
              onChange={(e) => handleChange(row.id, "key", e.target.value)}
            />
          </div>
          <div className="border-l border-border">
            <input 
              type="text" 
              className="w-full bg-transparent p-2 text-sm outline-none text-foreground font-mono placeholder-muted-foreground"
              placeholder="Value"
              value={row.value}
              onChange={(e) => handleChange(row.id, "value", e.target.value)}
            />
          </div>
          <div className="border-l border-border flex items-center justify-center">
             {(row.key || row.value) && (
              <button onClick={() => handleRemove(row.id)} className="text-muted-foreground hover:text-destructive transition-colors p-1 rounded">
                <Trash2 className="w-4 h-4" />
              </button>
             )}
          </div>
        </div>
      ))}
    </div>
  );
}
