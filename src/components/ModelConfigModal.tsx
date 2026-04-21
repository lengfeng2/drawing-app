'use client';

import { useState } from 'react';
import { useAppStore } from '@/store/appStore';
import { AIProviderConfig } from '@/types';
import { X, Save, Eye, EyeOff, Check, Sparkles, Bot, Globe } from 'lucide-react';

interface ModelConfigModalProps {
  onClose: () => void;
}

type ProviderId = 'doubao' | 'qianwen' | 'openai';

interface ProviderPreset {
  id: ProviderId;
  name: string;
  provider: 'doubao' | 'qianwen' | 'openai';
  defaultBaseUrl: string;
  defaultModel: string;
  description: string;
  iconType: 'sparkles' | 'bot' | 'globe';
  iconColor: string;
}

const providerPresets: ProviderPreset[] = [
  {
    id: 'doubao',
    name: '豆包',
    provider: 'doubao',
    defaultBaseUrl: 'https://ark.cn-beijing.volces.com/api/v3',
    defaultModel: 'doubao-seed-1.8',
    description: '字节跳动豆包大模型',
    iconType: 'sparkles',
    iconColor: 'text-purple-500',
  },
  {
    id: 'qianwen',
    name: '千问',
    provider: 'qianwen',
    defaultBaseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    defaultModel: 'qwen-turbo',
    description: '阿里通义千问',
    iconType: 'bot',
    iconColor: 'text-orange-500',
  },
  {
    id: 'openai',
    name: 'OpenAI',
    provider: 'openai',
    defaultBaseUrl: 'https://api.openai.com/v1',
    defaultModel: 'gpt-3.5-turbo',
    description: 'OpenAI GPT 系列',
    iconType: 'globe',
    iconColor: 'text-green-500',
  },
];

function getIcon(iconType: string, iconColor: string) {
  const className = `w-5 h-5 ${iconColor}`;
  switch (iconType) {
    case 'sparkles':
      return <Sparkles className={className} />;
    case 'bot':
      return <Bot className={className} />;
    case 'globe':
      return <Globe className={className} />;
    default:
      return <Globe className={className} />;
  }
}

export default function ModelConfigModal({ onClose }: ModelConfigModalProps) {
  const { aiProviders, updateAIProvider, setActiveProvider } = useAppStore();
  const [selectedProviderId, setSelectedProviderId] = useState<ProviderId>(
    (aiProviders.find((p) => p.isActive)?.id as ProviderId) || 
    (aiProviders[0]?.id as ProviderId) || 
    'doubao'
  );
  const [showApiKey, setShowApiKey] = useState<Record<string, boolean>>({});
  const [saved, setSaved] = useState(false);

  const selectedProvider = aiProviders.find((p) => p.id === selectedProviderId);
  const preset = providerPresets.find((p) => p.id === selectedProviderId);

  const handleInputChange = (field: keyof AIProviderConfig, value: string | boolean) => {
    if (!selectedProviderId) return;
    updateAIProvider(selectedProviderId, { [field]: value });
  };

  const handleSetActive = () => {
    if (!selectedProviderId) return;
    setActiveProvider(selectedProviderId);
  };

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const toggleApiKeyVisibility = (providerId: string) => {
    setShowApiKey((prev) => ({ ...prev, [providerId]: !prev[providerId] }));
  };

  if (!selectedProvider || !preset) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="w-full max-w-2xl bg-white dark:bg-gray-800 rounded-2xl shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            AI 模型配置
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="flex h-[400px]">
          <div className="w-48 border-r border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 overflow-y-auto">
            <div className="p-3">
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">
                选择模型
              </p>
              <div className="space-y-1">
                {providerPresets.map((p) => {
                  const provider = aiProviders.find((ap) => ap.id === p.id);
                  const isSelected = selectedProviderId === p.id;
                  const isActive = provider?.isActive;
                  
                  return (
                    <button
                      key={p.id}
                      onClick={() => setSelectedProviderId(p.id)}
                      className={`
                        w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors
                        ${isSelected
                          ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400'
                          : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'}
                      `}
                    >
                      <div className="relative">
                        {getIcon(p.iconType, p.iconColor)}
                        {isActive && (
                          <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-white dark:border-gray-900" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium truncate">{p.name}</div>
                        <div className="text-xs text-gray-500 truncate">
                          {provider?.apiKey ? '已配置' : '未配置'}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex-1 p-6 overflow-y-auto">
            <div className="space-y-5">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                    {getIcon(preset.iconType, preset.iconColor)}
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-gray-900 dark:text-white">
                      {preset.name}
                    </h3>
                    <p className="text-sm text-gray-500">{preset.description}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                    API 密钥
                  </label>
                  <div className="relative">
                    <input
                      type={showApiKey[selectedProvider.id] ? 'text' : 'password'}
                      value={selectedProvider.apiKey}
                      onChange={(e) => handleInputChange('apiKey', e.target.value)}
                      placeholder={`输入 ${preset.name} API 密钥`}
                      className="w-full px-4 py-2.5 pr-12 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
                    />
                    <button
                      onClick={() => toggleApiKeyVisibility(selectedProvider.id)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded"
                    >
                      {showApiKey[selectedProvider.id] ? (
                        <EyeOff className="w-4 h-4 text-gray-500" />
                      ) : (
                        <Eye className="w-4 h-4 text-gray-500" />
                      )}
                    </button>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    您的 API 密钥仅存储在本地浏览器中
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                    API 地址
                  </label>
                  <input
                    type="text"
                    value={selectedProvider.baseUrl || ''}
                    onChange={(e) => handleInputChange('baseUrl', e.target.value)}
                    placeholder="API 基础 URL"
                    className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                    模型名称
                  </label>
                  <input
                    type="text"
                    value={selectedProvider.model || ''}
                    onChange={(e) => handleInputChange('model', e.target.value)}
                    placeholder="模型名称"
                    className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    默认: {preset.defaultModel}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between">
                  <button
                    onClick={handleSetActive}
                    className={`
                      flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors
                      ${selectedProvider.isActive
                        ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'}
                    `}
                  >
                    <Check className="w-4 h-4" />
                    {selectedProvider.isActive ? '当前使用中' : '设为默认'}
                  </button>

                  <button
                    onClick={handleSave}
                    className="flex items-center gap-2 px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-lg text-sm font-medium transition-colors"
                  >
                    {saved ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      <Save className="w-4 h-4" />
                    )}
                    {saved ? '已保存' : '保存配置'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="px-6 py-3 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
          <p className="text-xs text-gray-500 text-center">
            提示：您需要在对应平台获取 API 密钥才能使用 AI 功能
          </p>
        </div>
      </div>
    </div>
  );
}
