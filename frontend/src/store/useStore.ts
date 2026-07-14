import { create } from 'zustand';

export type KeyValuePair = {
  id: string;
  key: string;
  value: string;
  enabled: boolean;
};

export type RequestData = {
  id: string; // internal id for active tabs
  savedId?: number; // db id if saved
  name: string;
  method: string;
  url: string;
  headers: KeyValuePair[];
  queryParams: KeyValuePair[];
  bodyType: 'none' | 'raw' | 'form-data' | 'x-www-form-urlencoded';
  bodyContent: string;
  auth: {
    type: 'none' | 'bearer' | 'basic';
    token?: string;
    username?: string;
    password?: string;
  };
};

export type ResponseData = {
  status: number;
  time: number;
  size: number;
  headers: Record<string, string>;
  data: any;
};

export type Environment = {
  id: number;
  name: string;
  variables: KeyValuePair[];
};

type WorkspaceState = {
  activeTabId: string | null;
  tabs: RequestData[];
  responses: Record<string, ResponseData | null>; // keyed by tab id
  environments: Environment[];
  activeEnvironmentId: number | null;

  addTab: (tab: RequestData) => void;
  closeTab: (id: string) => void;
  setActiveTab: (id: string) => void;
  updateTab: (id: string, updates: Partial<RequestData>) => void;
  setResponse: (id: string, response: ResponseData | null) => void;
  
  setEnvironments: (envs: Environment[]) => void;
  setActiveEnvironment: (id: number | null) => void;
};

export const useStore = create<WorkspaceState>((set) => ({
  activeTabId: null,
  tabs: [],
  responses: {},
  environments: [],
  activeEnvironmentId: null,

  addTab: (tab) => set((state) => ({
    tabs: [...state.tabs, tab],
    activeTabId: tab.id,
    responses: { ...state.responses, [tab.id]: null }
  })),

  closeTab: (id) => set((state) => {
    const newTabs = state.tabs.filter(t => t.id !== id);
    let newActiveId = state.activeTabId;
    if (newActiveId === id) {
      newActiveId = newTabs.length > 0 ? newTabs[newTabs.length - 1].id : null;
    }
    const newResponses = { ...state.responses };
    delete newResponses[id];
    
    return {
      tabs: newTabs,
      activeTabId: newActiveId,
      responses: newResponses
    };
  }),

  setActiveTab: (id) => set({ activeTabId: id }),

  updateTab: (id, updates) => set((state) => ({
    tabs: state.tabs.map(t => t.id === id ? { ...t, ...updates } : t)
  })),

  setResponse: (id, response) => set((state) => ({
    responses: { ...state.responses, [id]: response }
  })),

  setEnvironments: (envs) => set({ environments: envs }),
  
  setActiveEnvironment: (id) => set({ activeEnvironmentId: id }),
}));
