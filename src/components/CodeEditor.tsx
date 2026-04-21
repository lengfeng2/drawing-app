'use client';

import { useRef, useEffect } from 'react';
import { useAppStore } from '@/store/appStore';
import { Maximize2, Minimize2, Code2 } from 'lucide-react';

interface CodeEditorProps {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

export default function CodeEditor({ isCollapsed, onToggleCollapse }: CodeEditorProps) {
  const { currentDiagram, updateDiagram } = useAppStore();
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.max(
        textareaRef.current.scrollHeight,
        300
      ) + 'px';
    }
  }, [currentDiagram?.code]);

  const handleCodeChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (!currentDiagram) return;
    updateDiagram(currentDiagram.id, { code: e.target.value });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = e.currentTarget.selectionStart;
      const end = e.currentTarget.selectionEnd;
      const value = e.currentTarget.value;
      const newValue = value.substring(0, start) + '  ' + value.substring(end);
      
      if (currentDiagram) {
        updateDiagram(currentDiagram.id, { code: newValue });
        setTimeout(() => {
          if (textareaRef.current) {
            textareaRef.current.selectionStart = start + 2;
            textareaRef.current.selectionEnd = start + 2;
          }
        }, 0);
      }
    }
  };

  if (isCollapsed) {
    return (
      <div className="border-r border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
        <button
          onClick={onToggleCollapse}
          className="w-12 h-full flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          title="展开代码编辑器"
        >
          <Code2 className="w-5 h-5 text-gray-500" />
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col w-96 border-r border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
      <div className="flex items-center justify-between px-4 py-2 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
        <div className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
          <Code2 className="w-4 h-4" />
          代码编辑器
        </div>
        <button
          onClick={onToggleCollapse}
          className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
          title="收起编辑器"
        >
          <Minimize2 className="w-4 h-4 text-gray-500" />
        </button>
      </div>

      <div className="flex-1 overflow-auto p-4">
        {currentDiagram ? (
          <textarea
            ref={textareaRef}
            value={currentDiagram.code}
            onChange={handleCodeChange}
            onKeyDown={handleKeyDown}
            className="w-full min-h-[300px] p-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg font-mono text-sm resize-y focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            placeholder="输入图表代码..."
            spellCheck={false}
          />
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-gray-500">
            <Code2 className="w-12 h-12 mb-3 opacity-50" />
            <p className="text-sm">选择或创建一个图表开始编辑</p>
          </div>
        )}
      </div>

      <div className="px-4 py-2 border-t border-gray-200 dark:border-gray-700 text-xs text-gray-500">
        {currentDiagram ? (
          <span>{currentDiagram.code.length} 字符</span>
        ) : (
          <span>按 Tab 键插入空格</span>
        )}
      </div>
    </div>
  );
}
