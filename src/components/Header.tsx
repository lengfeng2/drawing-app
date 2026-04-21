'use client';

import { useState } from 'react';
import { 
  Menu, 
  FileText, 
  Download, 
  Upload, 
  Save, 
  Settings,
  PanelRight,
  Panes
} from 'lucide-react';
import { useAppStore } from '@/store/appStore';
import { DiagramType } from '@/types';
import { exportDiagram } from '@/utils/export';

const diagramTypes: { type: DiagramType; label: string; icon: string }[] = [
  { type: 'flowchart', label: '流程图', icon: '→' },
  { type: 'sequence', label: '序列图', icon: '↔' },
  { type: 'network', label: '网络拓扑图', icon: '◇' },
  { type: 'gantt', label: '甘特图', icon: '▬' },
  { type: 'mindmap', label: '思维导图', icon: '✿' },
];

export default function Header() {
  const [fileMenuOpen, setFileMenuOpen] = useState(false);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  
  const { 
    currentDiagram, 
    createNewDiagram, 
    diagrams,
    setIsSidebarOpen,
    isSidebarOpen,
    updateDiagram
  } = useAppStore();

  const handleNewDiagram = (type: DiagramType) => {
    createNewDiagram(type);
    setFileMenuOpen(false);
  };

  const handleSave = () => {
    if (currentDiagram) {
      const data = JSON.stringify(currentDiagram);
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${currentDiagram.name}.diag`;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  const handleExport = async (format: 'png' | 'svg' | 'pdf') => {
    if (!currentDiagram) return;
    try {
      await exportDiagram(currentDiagram, format);
    } catch (error) {
      console.error('导出失败:', error);
      alert('导出失败，请重试');
    }
    setExportMenuOpen(false);
  };

  return (
    <header className="h-14 bg-gray-900 text-white flex items-center justify-between px-4 border-b border-gray-700">
      <div className="flex items-center gap-4">
        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>
        
        <div className="flex items-center gap-2">
          <Panes className="w-6 h-6 text-primary-400" />
          <h1 className="text-lg font-semibold">智能绘图</h1>
        </div>

        <div className="flex items-center gap-1 ml-4">
          <div className="relative">
            <button
              onClick={() => {
                setFileMenuOpen(!fileMenuOpen);
                setExportMenuOpen(false);
              }}
              className="flex items-center gap-2 px-3 py-1.5 hover:bg-gray-700 rounded-md text-sm"
            >
              <FileText className="w-4 h-4" />
              文件
            </button>
            
            {fileMenuOpen && (
              <>
                <div 
                  className="fixed inset-0 z-10"
                  onClick={() => setFileMenuOpen(false)}
                />
                <div className="absolute top-full left-0 mt-1 w-56 bg-gray-800 rounded-lg shadow-xl border border-gray-700 py-2 z-20">
                  <div className="px-3 py-1.5 text-xs text-gray-400 uppercase">新建图表</div>
                  {diagramTypes.map((item) => (
                    <button
                      key={item.type}
                      onClick={() => handleNewDiagram(item.type)}
                      className="w-full flex items-center gap-3 px-3 py-2 hover:bg-gray-700 text-sm"
                    >
                      <span className="w-6 text-center">{item.icon}</span>
                      {item.label}
                    </button>
                  ))}
                  
                  <div className="my-2 border-t border-gray-700" />
                  
                  <button
                    onClick={() => {
                      handleSave();
                      setFileMenuOpen(false);
                    }}
                    disabled={!currentDiagram}
                    className="w-full flex items-center gap-3 px-3 py-2 hover:bg-gray-700 text-sm disabled:opacity-50"
                  >
                    <Save className="w-4 h-4" />
                    保存
                  </button>
                  
                  <button
                    className="w-full flex items-center gap-3 px-3 py-2 hover:bg-gray-700 text-sm"
                  >
                    <Upload className="w-4 h-4" />
                    打开文件
                  </button>
                </div>
              </>
            )}
          </div>

          <div className="relative">
            <button
              onClick={() => {
                setExportMenuOpen(!exportMenuOpen);
                setFileMenuOpen(false);
              }}
              disabled={!currentDiagram}
              className="flex items-center gap-2 px-3 py-1.5 hover:bg-gray-700 rounded-md text-sm disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              导出
            </button>
            
            {exportMenuOpen && (
              <>
                <div 
                  className="fixed inset-0 z-10"
                  onClick={() => setExportMenuOpen(false)}
                />
                <div className="absolute top-full left-0 mt-1 w-48 bg-gray-800 rounded-lg shadow-xl border border-gray-700 py-2 z-20">
                  <button
                    onClick={() => handleExport('png')}
                    className="w-full text-left px-3 py-2 hover:bg-gray-700 text-sm"
                  >
                    导出为 PNG
                  </button>
                  <button
                    onClick={() => handleExport('svg')}
                    className="w-full text-left px-3 py-2 hover:bg-gray-700 text-sm"
                  >
                    导出为 SVG
                  </button>
                  <button
                    onClick={() => handleExport('pdf')}
                    className="w-full text-left px-3 py-2 hover:bg-gray-700 text-sm"
                  >
                    导出为 PDF
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {currentDiagram && (
          <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-800 rounded-md">
            <input
              type="text"
              value={currentDiagram.name}
              onChange={(e) => updateDiagram(currentDiagram.id, { name: e.target.value })}
              className="bg-transparent border-none outline-none text-sm w-40"
            />
          </div>
        )}
        
        <button className="p-2 hover:bg-gray-700 rounded-lg transition-colors">
          <Settings className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
}
