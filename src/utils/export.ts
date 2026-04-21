import { Diagram } from '@/types';
import { toPng, toSvg } from 'html-to-image';
import jsPDF from 'jspdf';

export async function exportDiagram(
  diagram: Diagram,
  format: 'png' | 'svg' | 'pdf'
): Promise<void> {
  const element = document.getElementById('diagram-preview');
  
  if (!element) {
    throw new Error('找不到图表元素');
  }

  const filename = `${diagram.name || 'diagram'}`;

  switch (format) {
    case 'png':
      await exportAsPNG(element, filename);
      break;
    case 'svg':
      await exportAsSVG(element, filename);
      break;
    case 'pdf':
      await exportAsPDF(element, filename);
      break;
  }
}

async function exportAsPNG(element: HTMLElement, filename: string): Promise<void> {
  const dataUrl = await toPng(element, {
    backgroundColor: '#ffffff',
    pixelRatio: 2,
    cacheBust: true,
    style: {
      transform: 'scale(1)',
    },
  });
  
  downloadFile(dataUrl, `${filename}.png`, 'image/png');
}

async function exportAsSVG(element: HTMLElement, filename: string): Promise<void> {
  const svgElement = element.querySelector('svg');
  
  if (svgElement) {
    const svgData = new XMLSerializer().serializeToString(svgElement);
    const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const svgUrl = URL.createObjectURL(svgBlob);
    downloadFile(svgUrl, `${filename}.svg`, 'image/svg+xml');
    URL.revokeObjectURL(svgUrl);
  } else {
    const dataUrl = await toSvg(element, {
      backgroundColor: '#ffffff',
      cacheBust: true,
    });
    downloadFile(dataUrl, `${filename}.svg`, 'image/svg+xml');
  }
}

async function exportAsPDF(element: HTMLElement, filename: string): Promise<void> {
  const dataUrl = await toPng(element, {
    backgroundColor: '#ffffff',
    pixelRatio: 2,
    cacheBust: true,
    style: {
      transform: 'scale(1)',
    },
  });

  const img = new Image();
  img.crossOrigin = 'anonymous';
  
  return new Promise((resolve, reject) => {
    img.onload = () => {
      try {
        const imgWidth = img.width;
        const imgHeight = img.height;
        
        const pageWidth = imgWidth + 40;
        const pageHeight = imgHeight + 40;
        
        const pdf = new jsPDF({
          orientation: imgWidth > imgHeight ? 'landscape' : 'portrait',
          unit: 'px',
          format: [pageWidth, pageHeight],
        });
        
        const xOffset = 20;
        const yOffset = 20;
        
        pdf.addImage(img, 'PNG', xOffset, yOffset, imgWidth, imgHeight);
        pdf.save(`${filename}.pdf`);
        resolve();
      } catch (error) {
        reject(error);
      }
    };
    
    img.onerror = () => {
      reject(new Error('图片加载失败'));
    };
    
    img.src = dataUrl;
  });
}

function downloadFile(url: string, filename: string, mimeType: string): void {
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function exportMermaidCode(diagram: Diagram): void {
  const blob = new Blob([diagram.code], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  downloadFile(url, `${diagram.name}.mmd`, 'text/plain');
  URL.revokeObjectURL(url);
}

export function exportJSON(diagram: Diagram): void {
  const data = JSON.stringify(diagram, null, 2);
  const blob = new Blob([data], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  downloadFile(url, `${diagram.name}.json`, 'application/json');
  URL.revokeObjectURL(url);
}
