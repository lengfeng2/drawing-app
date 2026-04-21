'use client';

import { useState } from 'react';
import { useAppStore } from '@/store/appStore';
import MermaidRenderer from './MermaidRenderer';
import { ZoomIn, ZoomOut, RotateCcw, Eye, Maximize2 } from 'lucide-react';

export default function DrawingCanvas() {
  const { currentDiagram } = useAppStore();
  const [zoom, setZoom] = useState(1);
  const [error, setError] = useState('');

  const handleZoomIn = () => {
    setZoom((z) => Math.min(z + 0.2, 3));
  };

  const handleZoomOut = () => {
    setZoom((z) => Math.max(z - 0.2, 0.5));
  };

  const handleReset = () => {
    setZoom(1);
  };

  if (!currentDiagram) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-900">
        <Eye className="w-16 h-16 text-gray-300 dark:text-gray-700 mb-4" />
        <h2 className="text-lg font-medium text-gray-500 dark:text-gray-400">
          开始创建您的图表
        </h2>
        <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">
          从左侧边栏选择或创建新图表，或使用 AI 助手生成
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-white dark:bg-gray-900">
      <div className="flex items-center justify-between px-4 py-2 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
          <span className="font-medium">{currentDiagram.name}</span>
          <span className="text-gray-400">|</span>
          <span>{getDiagramTypeLabel(currentDiagram.type)}</span>
        </div>
        
        <div className="flex items-center gap-1">
          <button
            onClick={handleZoomOut}
            disabled={zoom <= 0.5}
            className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded transition-colors disabled:opacity-50"
            title="缩小"
          >
            <ZoomOut className="w-4 h-4 text-gray-600 dark:text-gray-300" />
          </button>
          
          <span className="px-2 py-1 text-xs font-mono text-gray-600 dark:text-gray-300 bg-gray-200 dark:bg-gray-700 rounded min-w-[48px] text-center">
            {Math.round(zoom * 100)}%
          </span>
          
          <button
            onClick={handleZoomIn}
            disabled={zoom >= 3}
            className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded transition-colors disabled:opacity-50"
            title="放大"
          >
            <ZoomIn className="w-4 h-4 text-gray-600 dark:text-gray-300" />
          </button>
          
          <div className="w-px h-6 bg-gray-300 dark:bg-gray-600 mx-1" />
          
          <button
            onClick={handleReset}
            className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded transition-colors"
            title="重置视图"
          >
            <RotateCcw className="w-4 h-4 text-gray-600 dark:text-gray-300" />
          </button>
          
          <button
            className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded transition-colors"
            title="全屏预览"
          >
            <Maximize2 className="w-4 h-4 text-gray-600 dark:text-gray-300" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-8 bg-gray-100 dark:bg-gray-900">
        <div 
          className="min-h-full flex items-center justify-center"
          style={{ transform: `scale(${zoom})`, transformOrigin: 'top left' }}
          id="diagram-preview"
        >
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 min-w-[600px]">
            <MermaidRenderer
              code={currentDiagram.code}
              onError={setError}
              className="mermaid-container"
            />
          </div>
        </div>
      </div>

      {error && (
        <div className="px-4 py-2 bg-red-50 dark:bg-red-900/20 border-t border-red-200 dark:border-red-800">
          <p className="text-xs text-red-600 dark:text-red-400">{error}</p>
        </div>
      )}
    </div>
  );
}

function getDiagramTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    flowchart: '流程图',
    sequence: '序列图',
    network: '网络拓扑图',
    gantt: '甘特图',
    mindmap: '思维导图',
  };
  return labels[type] || type;
}
