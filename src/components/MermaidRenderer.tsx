'use client';

import { useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';

interface MermaidRendererProps {
  code: string;
  onError?: (error: string) => void;
  className?: string;
}

export default function MermaidRenderer({ code, onError, className = '' }: MermaidRendererProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [rendered, setRendered] = useState(false);
  const renderKeyRef = useRef(0);

  useEffect(() => {
    mermaid.initialize({
      startOnLoad: false,
      theme: 'default',
      securityLevel: 'loose',
      fontFamily: 'system-ui, -apple-system, sans-serif',
      flowchart: {
        htmlLabels: true,
        curve: 'basis',
        padding: 15,
        nodeSpacing: 50,
        rankSpacing: 50,
      },
      sequence: {
        showSequenceNumbers: false,
        mirrorActors: false,
        bottomMarginAdder: 1,
      },
      gantt: {
        titleTopMargin: 25,
        barHeight: 20,
        barGap: 4,
        topPadding: 50,
        leftPadding: 75,
        gridLineStartPadding: 35,
        fontSize: 11,
        numberSectionStyles: 4,
      },
    });
  }, []);

  useEffect(() => {
    const renderDiagram = async () => {
      if (!containerRef.current) return;

      const container = containerRef.current;
      const id = `mermaid-${Date.now()}-${renderKeyRef.current++}`;

      try {
        container.innerHTML = '';
        
        const { svg } = await mermaid.render(id, code);
        
        const svgElement = document.createElement('div');
        svgElement.innerHTML = svg;
        
        const svgNode = svgElement.firstElementChild as SVGElement;
        if (svgNode) {
          svgNode.style.maxWidth = '100%';
          svgNode.style.height = 'auto';
        }
        
        container.appendChild(svgElement);
        setRendered(true);
        onError?.('');
      } catch (error: any) {
        console.error('Mermaid 渲染错误:', error);
        onError?.(error.message || '渲染失败');
        
        if (container) {
          container.innerHTML = `
            <div class="flex flex-col items-center justify-center h-full text-gray-500 p-8">
              <div class="text-lg font-medium mb-2">渲染错误</div>
              <div class="text-sm text-center max-w-md bg-red-50 dark:bg-red-900/10 p-4 rounded-lg border border-red-200 dark:border-red-800">
                <pre class="whitespace-pre-wrap text-xs text-red-600 dark:text-red-400">${error?.message || '未知错误'}</pre>
              </div>
            </div>
          `;
        }
      }
    };

    renderDiagram();
  }, [code, onError]);

  return (
    <div
      ref={containerRef}
      className={`w-full h-full overflow-auto ${className}`}
      data-rendered={rendered}
    />
  );
}
