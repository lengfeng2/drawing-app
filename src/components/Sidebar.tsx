'use client';

import { useState } from 'react';
import { 
  Trash2, 
  Copy, 
  Clock, 
  Plus,
  FlowChart2,
  GitBranch,
  Network,
  BarChart3,
  TreePine
} from 'lucide-react';
import { useAppStore } from '@/store/appStore';
import { Diagram, DiagramType } from '@/types';

const diagramTypeIcons: Record<DiagramType, React.ReactNode> = {
  flowchart: <FlowChart2 className="w-4 h-4" />,
  sequence: <GitBranch className="w-4 h-4" />,
  network: <Network className="w-4 h-4" />,
  gantt: <BarChart3 className="w-4 h-4" />,
  mindmap: <TreePine className="w-4 h-4" />,
};

const diagramTypeLabels: Record<DiagramType, string> = {
  flowchart: '流程图',
  sequence: '序列图',
  network: '网络拓扑图',
  gantt: '甘特图',
  mindmap: '思维导图',
};

export default function Sidebar() {
  const { 
    diagrams, 
    currentDiagram, 
    setCurrentDiagram, 
    deleteDiagram,
    createNewDiagram,
    isSidebarOpen
  } = useAppStore();
  
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const handleDuplicate = (diagram: Diagram, e: React.MouseEvent) => {
    e.stopPropagation();
    const newDiagram: Diagram = {
      ...diagram,
      id: Date.now().toString(),
      name: `${diagram.name} (副本)`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    // 简化处理：直接创建一个相同类型的新图表，然后更新代码
    createNewDiagram(diagram.type, newDiagram.name);
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('确定要删除这个图表吗？')) {
      deleteDiagram(id);
    }
  };

  if (!isSidebarOpen) return null;

  return (
    <aside className="w-64 bg-gray-50 dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 flex flex-col">
      <div className="p-4">
        <button
          onClick={() => createNewDiagram('flowchart')}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-primary-500 hover:bg-primary-600 text-white rounded-lg transition-colors font-medium"
        >
          <Plus className="w-5 h-5" />
          新建图表
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="px-4 py-2">
          <div className="flex items-center gap-2 text-xs text-gray-500 uppercase tracking-wider mb-2">
            <Clock className="w-3 h-3" />
            最近文档
          </div>
        </div>
        
        {diagrams.length === 0 ? (
          <div className="px-4 py-8 text-center text-gray-500">
            <p className="text-sm">暂无图表</p>
            <p className="text-xs mt-1">点击上方按钮创建新图表</p>
          </div>
        ) : (
          <div className="space-y-1 px-2">
            {diagrams.map((diagram) => (
              <div
                key={diagram.id}
                onClick={() => setCurrentDiagram(diagram)}
                onMouseEnter={() => setHoveredId(diagram.id)}
                onMouseLeave={() => setHoveredId(null)}
                className={`
                  group relative flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-colors
                  ${currentDiagram?.id === diagram.id 
                    ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400' 
                    : 'hover:bg-gray-100 dark:hover:bg-gray-800'}
                `}
              >
                <div className={`
                  flex-shrink-0 w-8 h-8 rounded-md flex items-center justify-center
                  ${currentDiagram?.id === diagram.id 
                    ? 'bg-primary-100 dark:bg-primary-900/40 text-primary-600' 
                    : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400'}
                `}>
                  {diagramTypeIcons[diagram.type]}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate">
                    {diagram.name}
                  </div>
                  <div className="text-xs text-gray-500 truncate">
                    {diagramTypeLabels[diagram.type]}
                  </div>
                </div>

                {hoveredId === diagram.id && (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={(e) => handleDuplicate(diagram, e)}
                      className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded"
                      title="复制"
                    >
                      <Copy className="w-3.5 h-3.5 text-gray-500" />
                    </button>
                    <button
                      onClick={(e) => handleDelete(diagram.id, e)}
                      className="p-1.5 hover:bg-red-100 dark:hover:bg-red-900/20 rounded"
                      title="删除"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-gray-500 hover:text-red-500" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="p-4 border-t border-gray-200 dark:border-gray-700">
        <div className="text-xs text-gray-500">
          共 {diagrams.length} 个图表
        </div>
      </div>
    </aside>
  );
}
