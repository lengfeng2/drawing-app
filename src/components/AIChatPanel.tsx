'use client';

import { useState, useRef, useEffect } from 'react';
import { useAppStore } from '@/store/appStore';
import { 
  Send, 
  Bot, 
  User, 
  Settings, 
  Sparkles, 
  Loader2,
  MessageSquare,
  Trash2,
  X
} from 'lucide-react';
import ModelConfigModal from './ModelConfigModal';

export default function AIChatPanel() {
  const { 
    messages, 
    addMessage, 
    clearMessages, 
    currentDiagram, 
    updateDiagram,
    createNewDiagram,
    aiProviders,
    isGenerating,
    setIsGenerating
  } = useAppStore();
  
  const [input, setInput] = useState('');
  const [showConfig, setShowConfig] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const activeProvider = aiProviders.find((p) => p.isActive);

  const extractDiagramCode = (content: string): { code: string; type: string } | null => {
    const mermaidMatch = content.match(/```mermaid\s*([\s\S]*?)```/);
    if (mermaidMatch) {
      const code = mermaidMatch[1].trim();
      let type = 'flowchart';
      
      if (code.startsWith('flowchart') || code.startsWith('graph')) type = 'flowchart';
      else if (code.startsWith('sequenceDiagram')) type = 'sequence';
      else if (code.startsWith('gantt')) type = 'gantt';
      else if (code.startsWith('mindmap')) type = 'mindmap';
      
      return { code, type };
    }
    return null;
  };

  const handleSend = async () => {
    if (!input.trim() || isGenerating) return;
    
    const userMessage = input.trim();
    setInput('');
    
    addMessage({
      role: 'user',
      content: userMessage,
    });

    if (!activeProvider || !activeProvider.apiKey) {
      addMessage({
        role: 'assistant',
        content: '请先在设置中配置 AI 模型 API 密钥。点击右上角的设置按钮进行配置。',
      });
      return;
    }

    setIsGenerating(true);

    try {
      const response = await callAIProvider(activeProvider, userMessage, currentDiagram);
      
      const diagramInfo = extractDiagramCode(response);
      
      addMessage({
        role: 'assistant',
        content: response,
        diagramCode: diagramInfo?.code,
      });

      if (diagramInfo) {
        if (currentDiagram) {
          updateDiagram(currentDiagram.id, { code: diagramInfo.code });
        } else {
          createNewDiagram(diagramInfo.type as any);
        }
      }
    } catch (error: any) {
      addMessage({
        role: 'assistant',
        content: `请求出错: ${error.message || '未知错误'}`,
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleApplyCode = (code: string) => {
    if (currentDiagram) {
      updateDiagram(currentDiagram.id, { code });
    }
  };

  const quickActions = [
    { label: '生成流程图', prompt: '生成一个用户登录系统的流程图' },
    { label: '生成序列图', prompt: '生成一个电商下单流程的序列图' },
    { label: '生成甘特图', prompt: '生成一个软件开发项目的甘特图' },
    { label: '优化图表', prompt: '优化当前图表，使其更加美观清晰' },
  ];

  return (
    <>
      <div className="w-96 flex flex-col border-l border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-primary-400 to-primary-600 rounded-lg flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                AI 助手
              </h3>
              <p className="text-xs text-gray-500">
                {activeProvider ? activeProvider.name : '未配置模型'}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-1">
            {messages.length > 0 && (
              <button
                onClick={clearMessages}
                className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded"
                title="清空对话"
              >
                <Trash2 className="w-4 h-4 text-gray-500" />
              </button>
            )}
            <button
              onClick={() => setShowConfig(true)}
              className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded"
              title="模型配置"
            >
              <Settings className="w-4 h-4 text-gray-500" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mb-4">
                <MessageSquare className="w-8 h-8 text-gray-400" />
              </div>
              <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                开始对话
              </h4>
              <p className="text-xs text-gray-500 mb-6 max-w-[200px]">
                描述您想要的图表，AI 将为您生成或优化图表
              </p>
              
              <div className="space-y-2 w-full">
                {quickActions.map((action, index) => (
                  <button
                    key={index}
                    onClick={() => setInput(action.prompt)}
                    className="w-full text-left px-3 py-2 text-xs text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-lg transition-colors"
                  >
                    {action.label}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {message.role === 'assistant' && (
                    <div className="flex-shrink-0 w-7 h-7 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full flex items-center justify-center">
                      <Bot className="w-4 h-4 text-white" />
                    </div>
                  )}
                  
                  <div
                    className={`
                      max-w-[85%] rounded-2xl px-4 py-3
                      ${message.role === 'user'
                        ? 'bg-primary-500 text-white rounded-tr-sm'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-tl-sm'
                      }
                    `}
                  >
                    <div className="text-sm whitespace-pre-wrap">
                      {message.content.split(/(```[\s\S]*?```)/).map((part, i) => {
                        if (part.startsWith('```')) {
                          const codeMatch = part.match(/```(\w+)?\s*([\s\S]*?)```/);
                          const language = codeMatch?.[1] || 'mermaid';
                          const code = codeMatch?.[2] || '';
                          return (
                            <div key={i} className="my-2">
                              <div className="flex items-center justify-between bg-gray-800 text-gray-300 text-xs px-3 py-1.5 rounded-t-lg">
                                <span>{language}</span>
                                {message.diagramCode && (
                                  <button
                                    onClick={() => handleApplyCode(message.diagramCode!)}
                                    className="text-primary-400 hover:text-primary-300"
                                  >
                                    应用
                                  </button>
                                )}
                              </div>
                              <pre className="bg-gray-900 text-gray-100 p-3 rounded-b-lg text-xs overflow-x-auto">
                                <code>{code}</code>
                              </pre>
                            </div>
                          );
                        }
                        return <span key={i}>{part}</span>;
                      })}
                    </div>
                  </div>
                  
                  {message.role === 'user' && (
                    <div className="flex-shrink-0 w-7 h-7 bg-gray-300 dark:bg-gray-600 rounded-full flex items-center justify-center">
                      <User className="w-4 h-4 text-gray-600 dark:text-gray-300" />
                    </div>
                  )}
                </div>
              ))}
              
              {isGenerating && (
                <div className="flex gap-3">
                  <div className="flex-shrink-0 w-7 h-7 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full flex items-center justify-center">
                    <Bot className="w-4 h-4 text-white" />
                  </div>
                  <div className="bg-gray-100 dark:bg-gray-700 rounded-2xl rounded-tl-sm px-4 py-3">
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      思考中...
                    </div>
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </>
          )}
        </div>

        <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
          <div className="relative">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="描述您想要的图表..."
              className="w-full resize-none px-4 py-3 pr-12 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm text-gray-800 dark:text-gray-200 placeholder-gray-400"
              rows={2}
              disabled={isGenerating}
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || isGenerating}
              className="absolute right-2 bottom-2 p-2 bg-primary-500 hover:bg-primary-600 disabled:bg-gray-300 dark:disabled:bg-gray-600 rounded-lg transition-colors"
            >
              {isGenerating ? (
                <Loader2 className="w-4 h-4 text-white animate-spin" />
              ) : (
                <Send className="w-4 h-4 text-white" />
              )}
            </button>
          </div>
          <p className="text-xs text-gray-400 mt-2 text-center">
            按 Enter 发送，Shift + Enter 换行
          </p>
        </div>
      </div>

      {showConfig && (
        <ModelConfigModal onClose={() => setShowConfig(false)} />
      )}
    </>
  );
}

async function callAIProvider(
  provider: { apiKey: string; baseUrl?: string; model?: string; provider: string },
  userMessage: string,
  currentDiagram: { code: string; type: string } | null
): Promise<string> {
  let systemPrompt = `你是一个专业的图表生成助手，擅长使用 Mermaid 语法创建各种图表。

你可以创建以下类型的图表：
1. 流程图 (flowchart) - 用于展示流程和决策
2. 序列图 (sequenceDiagram) - 用于展示对象间的交互
3. 甘特图 (gantt) - 用于项目时间线
4. 思维导图 (mindmap) - 用于概念展示
5. 类图 (classDiagram) - 用于面向对象设计
6. 状态图 (stateDiagram) - 用于状态转换

当用户要求生成或修改图表时，请使用以下格式输出 Mermaid 代码：

\`\`\`mermaid
[你的 Mermaid 代码]
\`\`\`

请确保：
- 代码格式正确
- 使用中文标签
- 图表结构清晰美观`;

  if (currentDiagram) {
    systemPrompt += `\n\n用户当前的图表代码：
\`\`\`mermaid
${currentDiagram.code}
\`\`\`

请根据用户的请求修改或优化这个图表。`;
  }

  const messages = [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userMessage },
  ];

  const requestBody: any = {
    model: provider.model || 'gpt-3.5-turbo',
    messages,
    temperature: 0.7,
  };

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  let baseUrl = provider.baseUrl;
  
  switch (provider.provider) {
    case 'doubao':
      headers['Authorization'] = `Bearer ${provider.apiKey}`;
      requestBody.model = provider.model || 'doubao-seed-1.8';
      break;
      
    case 'qianwen':
      headers['Authorization'] = `Bearer ${provider.apiKey}`;
      requestBody.model = provider.model || 'qwen-turbo';
      break;
      
    case 'openai':
      headers['Authorization'] = `Bearer ${provider.apiKey}`;
      baseUrl = baseUrl || 'https://api.openai.com/v1';
      break;
      
    case 'custom':
      if (provider.apiKey) {
        headers['Authorization'] = `Bearer ${provider.apiKey}`;
      }
      break;
  }

  if (!baseUrl) {
    throw new Error('请配置 API 基础 URL');
  }

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers,
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error?.message || `API 请求失败: ${response.status}`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content || '抱歉，没有生成有效的响应。';
}
