'use client';

import { useState, useEffect } from 'react';
import Header from '@/components/Header';
import Sidebar from '@/components/Sidebar';
import CodeEditor from '@/components/CodeEditor';
import DrawingCanvas from '@/components/DrawingCanvas';
import AIChatPanel from '@/components/AIChatPanel';
import { useAppStore } from '@/store/appStore';
import { Layout, Sparkles } from 'lucide-react';

export default function Home() {
  const [isEditorCollapsed, setIsEditorCollapsed] = useState(false);
  const { currentDiagram, createNewDiagram, aiProviders } = useAppStore();
  const [showWelcome, setShowWelcome] = useState(true);

  useEffect(() => {
    const hasConfiguredProvider = aiProviders.some((p) => p.apiKey);
    if (!hasConfiguredProvider && showWelcome) {
      createNewDiagram('flowchart');
      setShowWelcome(false);
    }
  }, []);

  useEffect(() => {
    if (currentDiagram) {
      setShowWelcome(false);
    }
  }, [currentDiagram]);

  if (showWelcome) {
    return (
      <div className="h-screen flex flex-col bg-gray-50 dark:bg-gray-900">
        <Header />
        
        <div className="flex-1 flex items-center justify-center">
          <div className="max-w-2xl w-full mx-4 text-center">
            <div className="mb-8">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-primary-400 to-primary-600 rounded-2xl mb-6 shadow-lg">
                <Layout className="w-10 h-10 text-white" />
              </div>
              <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
                智能绘图应用
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-400 max-w-xl mx-auto">
                支持流程图、序列图、网络拓扑图、甘特图、思维导图等多种图表类型，
                并可通过 AI 助手智能生成和优化图表
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              <div className="p-5 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 text-left">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                    <Layout className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    多类型图表
                  </h3>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  支持流程图、序列图、网络拓扑图、甘特图、思维导图，满足各种绘图需求
                </p>
              </div>

              <div className="p-5 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 text-left">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                  </div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    AI 智能生成
                  </h3>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  接入豆包、千问等 AI 模型，通过自然语言描述生成、编辑、优化图表
                </p>
              </div>
            </div>

            <button
              onClick={() => {
                createNewDiagram('flowchart');
                setShowWelcome(false);
              }}
              className="inline-flex items-center gap-2 px-8 py-3.5 bg-primary-500 hover:bg-primary-600 text-white font-medium rounded-xl shadow-lg shadow-primary-500/30 transition-all hover:shadow-xl hover:shadow-primary-500/40"
            >
              <Layout className="w-5 h-5" />
              开始创建图表
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-gray-100 dark:bg-gray-900">
      <Header />
      
      <div className="flex-1 flex overflow-hidden">
        <Sidebar />
        
        <main className="flex-1 flex overflow-hidden">
          <CodeEditor
            isCollapsed={isEditorCollapsed}
            onToggleCollapse={() => setIsEditorCollapsed(!isEditorCollapsed)}
          />
          
          <DrawingCanvas />
        </main>
        
        <AIChatPanel />
      </div>
    </div>
  );
}
