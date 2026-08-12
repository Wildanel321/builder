'use client';

import React, { useState } from 'react';
import { 
  Type, 
  Heading, 
  Square, 
  Circle as CircleIcon, 
  MousePointerClick, 
  Minus, 
  Image as ImageIcon,
  Video, 
  Music, 
  Layers, 
  Settings, 
  Plus, 
  Trash2, 
  Copy,
  ChevronRight,
  Search,
  Files
} from 'lucide-react';
import { useEditorStore } from '../../../stores/editor-store';
import { ElementType } from '../../../types/editor';
import LayersPanel from '../layers/LayersPanel';

type TabType = 'elements' | 'layers' | 'pages' | 'settings';

export default function Sidebar() {
  const [activeTab, setActiveTab] = useState<TabType>('elements');
  const [searchTerm, setSearchTerm] = useState('');
  
  const { 
    project, 
    currentPageId, 
    setCurrentPageId, 
    addPage, 
    deletePage, 
    duplicatePage, 
    addElement 
  } = useEditorStore();

  const elementCategories = [
    { type: 'heading' as ElementType, label: 'Heading', icon: Heading, description: 'Large title text' },
    { type: 'text' as ElementType, label: 'Text', icon: Type, description: 'Paragraph or label text' },
    { type: 'button' as ElementType, label: 'Button', icon: MousePointerClick, description: 'Interactive button' },
    { type: 'rectangle' as ElementType, label: 'Rectangle', icon: Square, description: 'Rectangular block/card' },
    { type: 'circle' as ElementType, label: 'Circle', icon: CircleIcon, description: 'Circular shape/badge' },
    { type: 'divider' as ElementType, label: 'Divider', icon: Minus, description: 'Horizontal dividing line' },
    { type: 'image' as ElementType, label: 'Image', icon: ImageIcon, description: 'Upload or link image' },
    { type: 'video' as ElementType, label: 'Video', icon: Video, description: 'YouTube/Vimeo or file' },
    { type: 'audio' as ElementType, label: 'Music/Audio', icon: Music, description: 'Background music track' },
  ];

  const filteredElements = elementCategories.filter((el) =>
    el.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
    el.type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex h-full border-r border-[#2d2d30] bg-[#1e1e1f] text-gray-200 select-none">
      {/* Icon Tabs Bar */}
      <div className="flex flex-col items-center w-16 border-r border-[#2d2d30] py-4 space-y-4 bg-[#181819]">
        <button
          onClick={() => setActiveTab('elements')}
          className={`p-3 rounded-xl transition-all duration-200 ${
            activeTab === 'elements' 
              ? 'bg-[#ff4f81] text-white shadow-lg shadow-[#ff4f81]/20' 
              : 'text-gray-400 hover:text-white hover:bg-[#2d2d30]'
          }`}
          title="Add Elements"
        >
          <Plus size={20} />
        </button>
        <button
          onClick={() => setActiveTab('layers')}
          className={`p-3 rounded-xl transition-all duration-200 ${
            activeTab === 'layers' 
              ? 'bg-[#ff4f81] text-white shadow-lg shadow-[#ff4f81]/20' 
              : 'text-gray-400 hover:text-white hover:bg-[#2d2d30]'
          }`}
          title="Layers Stack"
        >
          <Layers size={20} />
        </button>
        <button
          onClick={() => setActiveTab('pages')}
          className={`p-3 rounded-xl transition-all duration-200 ${
            activeTab === 'pages' 
              ? 'bg-[#ff4f81] text-white shadow-lg shadow-[#ff4f81]/20' 
              : 'text-gray-400 hover:text-white hover:bg-[#2d2d30]'
          }`}
          title="Pages Manager"
        >
          <Files size={20} />
        </button>
        <div className="flex-grow" />
        <button
          onClick={() => setActiveTab('settings')}
          className={`p-3 rounded-xl transition-all duration-200 ${
            activeTab === 'settings' 
              ? 'bg-[#ff4f81] text-white' 
              : 'text-gray-400 hover:text-white hover:bg-[#2d2d30]'
          }`}
          title="Project Settings"
        >
          <Settings size={20} />
        </button>
      </div>

      {/* Panel Contents */}
      <div className="w-64 flex flex-col h-full bg-[#1e1e1f]">
        {activeTab === 'elements' && (
          <div className="flex flex-col h-full p-4 space-y-4">
            <h3 className="text-sm font-semibold tracking-wider text-gray-400 uppercase">
              Add Elements
            </h3>
            
            {/* Search Input */}
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
              <input
                type="text"
                placeholder="Search elements..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-[#2a2a2b] border border-[#3c3c3e] rounded-lg pl-9 pr-3 py-1.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#ff4f81] transition-colors"
              />
            </div>

            {/* Elements List */}
            <div className="flex-grow overflow-y-auto space-y-2 pr-1 custom-scrollbar">
              {filteredElements.map((el) => (
                <button
                  key={el.type}
                  onClick={() => addElement(el.type)}
                  className="flex items-center w-full p-3 bg-[#252526] hover:bg-[#2e2e30] border border-[#2d2d30] rounded-xl transition-all duration-200 text-left group"
                >
                  <div className="p-2 bg-[#1e1e1f] group-hover:bg-[#252526] text-[#ff4f81] rounded-lg mr-3 transition-colors border border-[#2d2d30]">
                    <el.icon size={18} />
                  </div>
                  <div>
                    <h4 className="text-xs font-medium text-white">{el.label}</h4>
                    <p className="text-[10px] text-gray-400 mt-0.5">{el.description}</p>
                  </div>
                  <ChevronRight size={14} className="ml-auto text-gray-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
              ))}
              {filteredElements.length === 0 && (
                <div className="text-center py-8 text-xs text-gray-500">
                  No elements match search
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'layers' && (
          <div className="h-full overflow-hidden">
            <LayersPanel />
          </div>
        )}

        {activeTab === 'pages' && (
          <div className="flex flex-col h-full p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold tracking-wider text-gray-400 uppercase">
                Pages
              </h3>
              <button
                onClick={() => addPage()}
                className="flex items-center gap-1 bg-[#ff4f81] hover:bg-[#ff3b71] text-white text-[10px] font-medium px-2 py-1 rounded transition-colors"
              >
                <Plus size={10} /> Add
              </button>
            </div>

            {/* Pages List */}
            <div className="flex-grow overflow-y-auto space-y-2 pr-1 custom-scrollbar">
              {project?.pages.map((page, index) => (
                <div
                  key={page.id}
                  onClick={() => setCurrentPageId(page.id)}
                  className={`group flex items-center justify-between p-2.5 rounded-lg border cursor-pointer transition-all duration-200 ${
                    currentPageId === page.id
                      ? 'bg-[#2a2a2b] border-[#ff4f81]/60 text-white'
                      : 'bg-[#252526]/50 border-[#2d2d30] hover:bg-[#2a2a2b] text-gray-300'
                  }`}
                >
                  <div className="flex items-center gap-2 overflow-hidden">
                    <div className="text-[10px] font-bold text-[#ff4f81] bg-[#ff4f81]/10 px-1.5 py-0.5 rounded border border-[#ff4f81]/20">
                      {index + 1}
                    </div>
                    <span className="text-xs font-medium truncate">{page.name}</span>
                  </div>
                  
                  {/* Page operations */}
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        duplicatePage(page.id);
                      }}
                      className="p-1 text-gray-400 hover:text-white rounded hover:bg-[#333]"
                      title="Duplicate Page"
                    >
                      <Copy size={12} />
                    </button>
                    {(project?.pages.length ?? 0) > 1 && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deletePage(page.id);
                        }}
                        className="p-1 text-gray-400 hover:text-red-400 rounded hover:bg-[#333]"
                        title="Delete Page"
                      >
                        <Trash2 size={12} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="flex flex-col h-full p-4 space-y-4">
            <h3 className="text-sm font-semibold tracking-wider text-gray-400 uppercase">
              Project Settings
            </h3>
            
            <div className="space-y-4 text-xs">
              <div>
                <label className="block text-gray-400 mb-1">Project Name</label>
                <input
                  type="text"
                  value={project?.name || ''}
                  onChange={(e) => useEditorStore.getState().updateProjectName(e.target.value)}
                  className="w-full bg-[#2a2a2b] border border-[#3c3c3e] rounded-lg px-3 py-1.5 text-white placeholder-gray-500 focus:outline-none focus:border-[#ff4f81] transition-colors"
                />
              </div>

              <div>
                <label className="block text-gray-400 mb-1">Responsive Breakpoints</label>
                <div className="space-y-2 bg-[#252526] p-2.5 rounded-lg border border-[#2d2d30] text-[10px] text-gray-400">
                  <div className="flex justify-between">
                    <span>Desktop</span>
                    <span className="font-bold text-white">1280 px</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Tablet</span>
                    <span className="font-bold text-white">768 px</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Mobile</span>
                    <span className="font-bold text-white">375 px</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
