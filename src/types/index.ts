export type DiagramType = 
  | 'flowchart'
  | 'sequence'
  | 'network'
  | 'gantt'
  | 'mindmap';

export interface Diagram {
  id: string;
  name: string;
  type: DiagramType;
  code: string;
  createdAt: string;
  updatedAt: string;
}

export interface AIChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  diagramCode?: string;
}

export interface AIProviderConfig {
  id: string;
  name: string;
  provider: 'doubao' | 'qianwen' | 'openai' | 'custom';
  apiKey: string;
  baseUrl?: string;
  model?: string;
  isActive: boolean;
}

export interface AppState {
  currentDiagram: Diagram | null;
  diagrams: Diagram[];
  messages: AIChatMessage[];
  aiProviders: AIProviderConfig[];
  isGenerating: boolean;
  isSidebarOpen: boolean;
}
