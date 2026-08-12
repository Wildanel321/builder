'use client';

import React, { useState } from 'react';
import { 
  X, 
  Smartphone, 
  Tablet as TabletIcon, 
  Monitor, 
  Download, 
  Sparkles 
} from 'lucide-react';
import { Project } from '../../types/editor';
import { exportProjectToHTML } from '../../lib/exporter/html-exporter';

interface PreviewModalProps {
  project: Project;
  isOpen: boolean;
  onClose: () => void;
}

type DeviceSize = 'desktop' | 'tablet' | 'mobile';

export default function PreviewModal({ project, isOpen, onClose }: PreviewModalProps) {
  const [deviceSize, setDeviceSize] = useState<DeviceSize>('desktop');

  if (!isOpen) return null;

  // Compile standalone HTML
  const previewHtml = exportProjectToHTML(project);

  // Resize boundaries based on active layout
  const getDeviceStyle = () => {
    switch (deviceSize) {
      case 'mobile':
        return { width: '375px', height: '667px' };
      case 'tablet':
        return { width: '768px', height: '1024px' };
      case 'desktop':
      default:
        return { width: '100%', height: '100%' };
    }
  };

  const handleDownload = () => {
    const blob = new Blob([previewHtml], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${project.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'my-confession'}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black/85 backdrop-blur-md select-none">
      {/* Top controls bar */}
      <header className="flex items-center justify-between px-6 py-3 border-b border-[#2d2d30] bg-[#1e1e1f] text-gray-200">
        {/* Title */}
        <div className="flex items-center space-x-2">
          <Sparkles className="text-[#ff4f81]" size={16} />
          <span className="text-xs font-semibold uppercase tracking-wider">Live Preview — {project.name}</span>
        </div>

        {/* Viewport resizing selectors */}
        <div className="flex items-center bg-[#141415] rounded-xl p-0.5 border border-[#2d2d30] text-xs">
          <button
            onClick={() => setDeviceSize('desktop')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors ${
              deviceSize === 'desktop' ? 'bg-[#ff4f81] text-white' : 'text-gray-400 hover:text-white'
            }`}
          >
            <Monitor size={14} />
            <span>Desktop</span>
          </button>
          <button
            onClick={() => setDeviceSize('tablet')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors ${
              deviceSize === 'tablet' ? 'bg-[#ff4f81] text-white' : 'text-gray-400 hover:text-white'
            }`}
          >
            <TabletIcon size={14} />
            <span>Tablet</span>
          </button>
          <button
            onClick={() => setDeviceSize('mobile')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors ${
              deviceSize === 'mobile' ? 'bg-[#ff4f81] text-white' : 'text-gray-400 hover:text-white'
            }`}
          >
            <Smartphone size={14} />
            <span>Mobile</span>
          </button>
        </div>

        {/* Action triggers */}
        <div className="flex items-center space-x-3">
          <button
            onClick={handleDownload}
            className="flex items-center gap-1.5 text-xs bg-[#ff4f81] hover:bg-[#ff3b71] text-white rounded-lg px-3 py-1.5 font-semibold transition-colors"
          >
            <Download size={14} />
            <span>Download HTML</span>
          </button>
          <button
            onClick={onClose}
            className="p-1.5 bg-[#252526] hover:bg-[#2d2d30] border border-[#3c3c3e] text-gray-400 hover:text-white rounded-lg transition-colors"
          >
            <X size={16} />
          </button>
        </div>
      </header>

      {/* Interactive viewport preview display area */}
      <div className="flex-grow flex items-center justify-center p-6 overflow-hidden bg-[#141415]">
        <div 
          className="relative transition-all duration-300 shadow-2xl rounded-xl border border-[#2d2d30] bg-[#1e1e1f] overflow-hidden flex items-center justify-center"
          style={getDeviceStyle()}
        >
          <iframe
            srcDoc={previewHtml}
            className="w-full h-full border-none bg-white"
            title="Standalone Confess HTML Preview"
            sandbox="allow-scripts allow-popups allow-modals"
          />
        </div>
      </div>
    </div>
  );
}
