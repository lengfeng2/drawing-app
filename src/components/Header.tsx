'use client';

import { useState, useRef } from 'react';
import { 
  Menu, 
  FileText, 
  Download, 
  Upload, 
  Save, 
  Settings,
  Layout
} from 'lucide-react';
import { useAppStore } from '@/store/appStore';
import { Diagram, DiagramType } from '@/types';
import { exportDiagram } from '@/utils/export';

const diagramTypes: { type: DiagramType; label: string; icon: string }[] = [
  { type: 'flowchart', label: '流程图', icon: '→' },
  { type: 'sequence', label: '序列图', icon: '↔' },
  { type: 'network', label: '网络拓扑图', icon: '◇' },
  { type: 'gantt', label: '甘特图', icon: '▬' },
  { type: 'mindmap', label: '思维导图', icon: '✿' },
];

function detectDiagramType(code: string): DiagramType {
  const lowerCode = code.toLowerCase();
  if (lowerCode.includes('sequencediagram')) return 'sequence';
  if (lowerCode.includes('gantt')) return 'gantt';
  if (lowerCode.includes('mindmap')) return 'mindmap';
  if (lowerCode.includes('network') || lowerCode.includes('subgraph')) return 'network';
  return 'flowchart';
}

export default function Header() {
  const [fileMenuOpen, setFileMenuOpen] = useState(false);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const { 
    currentDiagram, 
    createNewDiagram, 
    diagrams,
    setIsSidebarOpen,
    isSidebarOpen,
    updateDiagram,
    setCurrentDiagram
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

  const handleOpenFileClick = () => {
    setFileMenuOpen(false);
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        
        if (file.name.endsWith('.diag') || file.name.endsWith('.json')) {
          const diagram: Diagram = JSON.parse(content);
          
          const newDiagram: Diagram = {
            ...diagram,
            id: Date.now().toString(),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
          
          setCurrentDiagram(newDiagram);
          
          useAppStore.setState((state) => ({
            diagrams: [...state.diagrams, newDiagram],
            currentDiagram: newDiagram,
          }));
        } 
        else if (file.name.endsWith('.mmd') || file.name.endsWith('.txt')) {
          const type = detectDiagramType(content);
          const name = file.name.replace(/\.(mmd|txt)$/, '');
          
          const newDiagram: Diagram = {
            id: Date.now().toString(),
            name: name || '导入的图表',
            type,
            code: content,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
          
          useAppStore.setState((state) => ({
            diagrams: [...state.diagrams, newDiagram],
            currentDiagram: newDiagram,
          }));
        } 
        else {
          alert('不支持的文件格式。请使用 .diag, .json, .mmd 或 .txt 文件');
        }
      } catch (error) {
        console.error('文件解析失败:', error);
        alert('文件解析失败，请检查文件格式');
      }
    };
    
    reader.readAsText(file);
    
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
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
      <input
        ref={fileInputRef}
        type="file"
        accept=".diag,.json,.mmd,.txt"
        onChange={handleFileSelect}
        className="hidden"
      />
      
      <div className="flex items-center gap-4">
        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>
        
        <div className="flex items-center gap-2">
          <Layout className="w-6 h-6 text-primary-400" />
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
                    onClick={handleOpenFileClick}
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
