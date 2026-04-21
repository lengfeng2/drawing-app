import { create } from 'zustand';
import { Diagram, AIChatMessage, AIProviderConfig, DiagramType, AppState } from '@/types';

const initialState: AppState = {
  currentDiagram: null,
  diagrams: [],
  messages: [],
  aiProviders: [
    {
      id: 'doubao',
      name: '豆包',
      provider: 'doubao',
      apiKey: '',
      baseUrl: 'https://ark.cn-beijing.volces.com/api/v3',
      model: 'doubao-seed-1.8',
      isActive: false,
    },
    {
      id: 'qianwen',
      name: '千问',
      provider: 'qianwen',
      apiKey: '',
      baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
      model: 'qwen-turbo',
      isActive: false,
    },
    {
      id: 'openai',
      name: 'OpenAI',
      provider: 'openai',
      apiKey: '',
      baseUrl: 'https://api.openai.com/v1',
      model: 'gpt-3.5-turbo',
      isActive: false,
    },
  ],
  isGenerating: false,
  isSidebarOpen: true,
};

interface AppActions {
  setCurrentDiagram: (diagram: Diagram | null) => void;
  createNewDiagram: (type: DiagramType, name?: string) => void;
  updateDiagram: (id: string, updates: Partial<Diagram>) => void;
  deleteDiagram: (id: string) => void;
  addMessage: (message: Omit<AIChatMessage, 'id' | 'timestamp'>) => void;
  clearMessages: () => void;
  updateAIProvider: (id: string, updates: Partial<AIProviderConfig>) => void;
  setActiveProvider: (id: string) => void;
  setIsGenerating: (value: boolean) => void;
  setIsSidebarOpen: (value: boolean) => void;
}

export const useAppStore = create<AppState & AppActions>((set, get) => ({
  ...initialState,
  
  setCurrentDiagram: (diagram) => set({ currentDiagram: diagram }),
  
  createNewDiagram: (type, name) => {
    const defaultCodes: Record<DiagramType, string> = {
      flowchart: `flowchart TD
    A[开始] --> B{判断};
    B -->|是| C[执行操作];
    B -->|否| D[结束];
    C --> D;`,
      sequence: `sequenceDiagram
    participant 用户
    participant 系统
    participant 数据库
    
    用户->>系统: 登录请求
    系统->>数据库: 验证用户
    数据库-->>系统: 验证结果
    系统-->>用户: 登录响应`,
      network: `flowchart LR
    subgraph 局域网
        A[客户端1]
        B[客户端2]
        C[交换机]
    end
    subgraph 互联网
        D[路由器]
        E[云服务器]
        F[CDN节点]
    end
    
    A --> C
    B --> C
    C --> D
    D --> E
    E --> F`,
      gantt: `gantt
    title 项目甘特图
    dateFormat  YYYY-MM-DD
    section 设计阶段
    需求分析     :done,    des1, 2024-01-01, 5d
    系统设计     :active,  des2, after des1, 6d
    section 开发阶段
    前端开发     :         dev1, after des2, 10d
    后端开发     :         dev2, after des2, 12d
    section 测试阶段
    集成测试     :         test1, after dev1, 5d
    验收测试     :         test2, after test1, 3d`,
      mindmap: `mindmap
  root((中心主题))
    分支一
      子节点A
      子节点B
    分支二
      子节点C
      子节点D
    分支三
      子节点E`,
    };
    
    const newDiagram: Diagram = {
      id: Date.now().toString(),
      name: name || `未命名 ${get().diagrams.length + 1}`,
      type,
      code: defaultCodes[type],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    set((state) => ({
      diagrams: [...state.diagrams, newDiagram],
      currentDiagram: newDiagram,
    }));
  },
  
  updateDiagram: (id, updates) => set((state) => {
    const diagrams = state.diagrams.map((d) =>
      d.id === id ? { ...d, ...updates, updatedAt: new Date().toISOString() } : d
    );
    const currentDiagram = state.currentDiagram?.id === id
      ? { ...state.currentDiagram, ...updates, updatedAt: new Date().toISOString() }
      : state.currentDiagram;
    return { diagrams, currentDiagram };
  }),
  
  deleteDiagram: (id) => set((state) => {
    const diagrams = state.diagrams.filter((d) => d.id !== id);
    const currentDiagram = state.currentDiagram?.id === id ? null : state.currentDiagram;
    return { diagrams, currentDiagram };
  }),
  
  addMessage: (message) => set((state) => ({
    messages: [
      ...state.messages,
      {
        ...message,
        id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        timestamp: new Date().toISOString(),
      },
    ],
  })),
  
  clearMessages: () => set({ messages: [] }),
  
  updateAIProvider: (id, updates) => set((state) => ({
    aiProviders: state.aiProviders.map((p) =>
      p.id === id ? { ...p, ...updates } : p
    ),
  })),
  
  setActiveProvider: (id) => set((state) => ({
    aiProviders: state.aiProviders.map((p) => ({
      ...p,
      isActive: p.id === id,
    })),
  })),
  
  setIsGenerating: (value) => set({ isGenerating: value }),
  
  setIsSidebarOpen: (value) => set({ isSidebarOpen: value }),
}));
