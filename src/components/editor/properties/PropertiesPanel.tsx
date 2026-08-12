'use client';

/* eslint-disable @typescript-eslint/no-explicit-any */

import React from 'react';
import { 
  AlignLeft, 
  AlignCenter, 
  AlignRight, 
  Bold,
  Italic,
  Trash2
} from 'lucide-react';
import { useEditorStore } from '../../../stores/editor-store';
import { VisualElement } from '../../../types/editor';

export default function PropertiesPanel() {
  const { 
    project, 
    currentPageId, 
    selectedElementIds, 
    updateElement, 
    updatePageSettings 
  } = useEditorStore();

  const currentPage = project?.pages.find((p) => p.id === currentPageId);
  
  // Find selected elements
  const selectedElements = currentPage?.elements.filter((el) => 
    selectedElementIds.includes(el.id)
  ) || [];

  const isSingleSelect = selectedElements.length === 1;
  const isMultiSelect = selectedElements.length > 1;
  const activeElement = isSingleSelect ? selectedElements[0] : null;

  // Handlers for active element update
  const handlePropChange = (field: keyof VisualElement, value: any) => {
    if (!activeElement) return;
    updateElement(activeElement.id, { [field]: value });
  };

  const handleStyleChange = (styleKey: string, value: any) => {
    if (!activeElement) return;
    const style = { ...(activeElement.style || {}), [styleKey]: value };
    updateElement(activeElement.id, { style });
  };

  const handleContentChange = (contentKey: string, value: any) => {
    if (!activeElement) return;
    const content = { ...(activeElement.content || {}), [contentKey]: value };
    updateElement(activeElement.id, { content });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeElement) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (data.url) {
        if (activeElement.type === 'image') {
          handleContentChange('src', data.url);
        } else if (activeElement.type === 'audio' || activeElement.type === 'video') {
          handleContentChange('url', data.url);
        }
        alert('File uploaded successfully!');
      } else {
        alert('Upload failed: ' + (data.error || 'unknown'));
      }
    } catch (err) {
      console.error(err);
      alert('Upload failed!');
    }
  };

  // Handler for page background color change
  const handlePageBgColorChange = (color: string) => {
    if (!currentPage) return;
    updatePageSettings(currentPage.id, {
      background: {
        type: 'color',
        color,
      },
    });
  };

  const handlePageSizeChange = (key: 'width' | 'height', val: number) => {
    if (!currentPage) return;
    updatePageSettings(currentPage.id, {
      [key]: val,
    } as any);
  };

  // Font choices
  const fontFamilies = [
    { value: 'Arial', label: 'Sans-Serif (Arial)' },
    { value: 'Georgia', label: 'Serif (Georgia)' },
    { value: 'Courier New', label: 'Monospace (Courier)' },
    { value: 'Playfair Display', label: 'Elegant (Playfair)' },
    { value: 'Pacifico', label: 'Handwritten (Pacifico)' },
    { value: 'Outfit', label: 'Modern (Outfit)' }
  ];

  return (
    <div className="w-80 h-full border-l border-[#2d2d30] bg-[#1e1e1f] text-gray-200 flex flex-col select-none overflow-y-auto custom-scrollbar">
      <div className="p-4 border-b border-[#2d2d30] flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400">
          Properties
        </h3>
        <span className="text-[10px] text-gray-500 bg-[#252526] border border-[#2d2d30] px-2 py-0.5 rounded">
          {isSingleSelect ? `${activeElement?.type} selected` : isMultiSelect ? `${selectedElements.length} items` : 'canvas'}
        </span>
      </div>

      <div className="p-4 space-y-5">
        {/* NO ELEMENT SELECTED: SHOW PAGE SETTINGS */}
        {!activeElement && !isMultiSelect && currentPage && (
          <div className="space-y-4">
            <div>
              <h4 className="text-[11px] font-bold text-gray-400 mb-2 uppercase tracking-wide">
                Canvas Setup
              </h4>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <label className="block text-gray-500 mb-1 text-[10px]">Width (px)</label>
                  <input
                    type="number"
                    value={currentPage.width}
                    onChange={(e) => handlePageSizeChange('width', Math.max(100, Number(e.target.value)))}
                    className="w-full bg-[#252526] border border-[#2d2d30] rounded p-1 text-white text-center focus:outline-none focus:border-[#ff4f81]"
                  />
                </div>
                <div>
                  <label className="block text-gray-500 mb-1 text-[10px]">Height (px)</label>
                  <input
                    type="number"
                    value={currentPage.height}
                    onChange={(e) => handlePageSizeChange('height', Math.max(100, Number(e.target.value)))}
                    className="w-full bg-[#252526] border border-[#2d2d30] rounded p-1 text-white text-center focus:outline-none focus:border-[#ff4f81]"
                  />
                </div>
              </div>
            </div>

            <div className="border-t border-[#2d2d30] pt-4">
              <label className="block text-xs text-gray-400 mb-2 font-medium">Page Background</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={currentPage.settings.background.color || '#ffffff'}
                  onChange={(e) => handlePageBgColorChange(e.target.value)}
                  className="w-8 h-8 rounded border border-[#2d2d30] bg-transparent cursor-pointer"
                />
                <input
                  type="text"
                  value={currentPage.settings.background.color || '#ffffff'}
                  onChange={(e) => handlePageBgColorChange(e.target.value)}
                  className="bg-[#252526] border border-[#2d2d30] rounded px-2.5 py-1 text-xs text-white uppercase focus:outline-none focus:border-[#ff4f81] flex-grow font-mono"
                />
              </div>
            </div>
            
            <div className="border-t border-[#2d2d30] pt-4 text-center py-6 text-xs text-gray-500">
              Select an element on the canvas to configure its layout, styles, and interactions.
            </div>
          </div>
        )}

        {/* MULTI-SELECT: SHOW BULK INFO */}
        {isMultiSelect && (
          <div className="text-center py-8 text-xs text-gray-500 space-y-2">
            <div>Multiple elements selected ({selectedElements.length} items)</div>
            <button
              onClick={() => useEditorStore.getState().deleteElements()}
              className="bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30 px-3 py-1.5 rounded-lg text-[10px] font-semibold transition-colors"
            >
              Delete Selected ({selectedElements.length})
            </button>
          </div>
        )}

        {/* SINGLE ELEMENT SELECTED: SHOW STYLE & PROPERTY CONTROLS */}
        {activeElement && (
          <div className="space-y-5">
            {/* Dimensions & Coordinates */}
            <div>
              <h4 className="text-[10px] font-bold text-gray-500 mb-2 uppercase tracking-wider">
                Layout
              </h4>
              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <div className="flex items-center bg-[#252526] rounded border border-[#2d2d30] px-2 py-1">
                  <span className="text-gray-500 mr-2 text-[10px]">X:</span>
                  <input
                    type="number"
                    value={Math.round(activeElement.x)}
                    onChange={(e) => handlePropChange('x', Number(e.target.value))}
                    className="w-full bg-transparent text-white focus:outline-none"
                  />
                </div>
                <div className="flex items-center bg-[#252526] rounded border border-[#2d2d30] px-2 py-1">
                  <span className="text-gray-500 mr-2 text-[10px]">Y:</span>
                  <input
                    type="number"
                    value={Math.round(activeElement.y)}
                    onChange={(e) => handlePropChange('y', Number(e.target.value))}
                    className="w-full bg-transparent text-white focus:outline-none"
                  />
                </div>
                <div className="flex items-center bg-[#252526] rounded border border-[#2d2d30] px-2 py-1">
                  <span className="text-gray-500 mr-2 text-[10px]">W:</span>
                  <input
                    type="number"
                    value={Math.round(activeElement.width)}
                    onChange={(e) => handlePropChange('width', Math.max(1, Number(e.target.value)))}
                    className="w-full bg-transparent text-white focus:outline-none"
                  />
                </div>
                <div className="flex items-center bg-[#252526] rounded border border-[#2d2d30] px-2 py-1">
                  <span className="text-gray-500 mr-2 text-[10px]">H:</span>
                  <input
                    type="number"
                    value={Math.round(activeElement.height)}
                    onChange={(e) => handlePropChange('height', Math.max(1, Number(e.target.value)))}
                    className="w-full bg-transparent text-white focus:outline-none"
                  />
                </div>
              </div>
              
              {/* Rotation & Opacity */}
              <div className="grid grid-cols-2 gap-2 mt-2 text-xs">
                <div className="flex items-center bg-[#252526] rounded border border-[#2d2d30] px-2 py-1">
                  <span className="text-gray-500 mr-2 text-[10px]">Rot:</span>
                  <input
                    type="number"
                    value={Math.round(activeElement.rotation || 0)}
                    onChange={(e) => handlePropChange('rotation', Number(e.target.value))}
                    className="w-full bg-transparent text-white focus:outline-none font-mono"
                  />
                </div>
                <div className="flex items-center bg-[#252526] rounded border border-[#2d2d30] px-2 py-1">
                  <span className="text-gray-500 mr-2 text-[10px]">Opac:</span>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="1"
                    value={activeElement.opacity ?? 1}
                    onChange={(e) => handlePropChange('opacity', Number(e.target.value))}
                    className="w-full bg-transparent text-white focus:outline-none font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Element Text Content (for elements that store text) */}
            {['text', 'heading', 'button'].includes(activeElement.type) && (
              <div className="border-t border-[#2d2d30] pt-4">
                <label className="block text-xs text-gray-400 mb-1.5 font-medium">Text Content</label>
                <textarea
                  value={activeElement.content?.text || ''}
                  onChange={(e) => handleContentChange('text', e.target.value)}
                  className="w-full bg-[#252526] border border-[#2d2d30] rounded-lg p-2 text-xs text-white focus:outline-none focus:border-[#ff4f81] h-16 resize-none"
                />
              </div>
            )}

            {/* Typography Section for Text-type elements */}
            {['text', 'heading', 'button'].includes(activeElement.type) && (
              <div className="border-t border-[#2d2d30] pt-4 space-y-3">
                <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                  Typography
                </h4>
                
                {/* Font Family */}
                <div>
                  <label className="block text-[10px] text-gray-500 mb-1">Font Family</label>
                  <select
                    value={activeElement.style?.fontFamily || 'Arial'}
                    onChange={(e) => handleStyleChange('fontFamily', e.target.value)}
                    className="w-full bg-[#252526] border border-[#2d2d30] rounded p-1.5 text-xs text-white focus:outline-none focus:border-[#ff4f81]"
                  >
                    {fontFamilies.map((font) => (
                      <option key={font.value} value={font.value}>
                        {font.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  {/* Font Size */}
                  <div>
                    <label className="block text-[10px] text-gray-500 mb-1">Size (px)</label>
                    <input
                      type="number"
                      value={activeElement.style?.fontSize || 16}
                      onChange={(e) => handleStyleChange('fontSize', Number(e.target.value))}
                      className="w-full bg-[#252526] border border-[#2d2d30] rounded p-1 text-white text-center focus:outline-none focus:border-[#ff4f81]"
                    />
                  </div>
                  
                  {/* Alignment buttons */}
                  <div>
                    <label className="block text-[10px] text-gray-500 mb-1">Align</label>
                    <div className="flex bg-[#252526] rounded border border-[#2d2d30] p-0.5 justify-around">
                      <button
                        onClick={() => handleStyleChange('align', 'left')}
                        className={`p-1 rounded ${activeElement.style?.align === 'left' ? 'bg-[#ff4f81] text-white' : 'text-gray-400 hover:text-white'}`}
                      >
                        <AlignLeft size={12} />
                      </button>
                      <button
                        onClick={() => handleStyleChange('align', 'center')}
                        className={`p-1 rounded ${activeElement.style?.align === 'center' ? 'bg-[#ff4f81] text-white' : 'text-gray-400 hover:text-white'}`}
                      >
                        <AlignCenter size={12} />
                      </button>
                      <button
                        onClick={() => handleStyleChange('align', 'right')}
                        className={`p-1 rounded ${activeElement.style?.align === 'right' ? 'bg-[#ff4f81] text-white' : 'text-gray-400 hover:text-white'}`}
                      >
                        <AlignRight size={12} />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  {/* Font weight and style */}
                  <button
                    onClick={() => handleStyleChange(
                      'fontWeight', 
                      activeElement.style?.fontWeight === 'bold' ? 'normal' : 'bold'
                    )}
                    className={`flex items-center justify-center gap-1.5 p-1.5 rounded border border-[#2d2d30] transition-colors ${
                      activeElement.style?.fontWeight === 'bold' 
                        ? 'bg-[#ff4f81]/10 border-[#ff4f81] text-white' 
                        : 'bg-[#252526] text-gray-400 hover:text-white'
                    }`}
                  >
                    <Bold size={12} />
                    <span>Bold</span>
                  </button>

                  <button
                    onClick={() => handleStyleChange(
                      'fontStyle', 
                      activeElement.style?.fontStyle === 'italic' ? 'normal' : 'italic'
                    )}
                    className={`flex items-center justify-center gap-1.5 p-1.5 rounded border border-[#2d2d30] transition-colors ${
                      activeElement.style?.fontStyle === 'italic' 
                        ? 'bg-[#ff4f81]/10 border-[#ff4f81] text-white' 
                        : 'bg-[#252526] text-gray-400 hover:text-white'
                    }`}
                  >
                    <Italic size={12} />
                    <span>Italic</span>
                  </button>
                </div>
              </div>
            )}

            {/* Colors (Fill / Text Color) */}
            <div className="border-t border-[#2d2d30] pt-4">
              <label className="block text-xs text-gray-400 mb-2 font-medium">
                {['text', 'heading'].includes(activeElement.type) ? 'Text Color' : 'Fill Color'}
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={activeElement.style?.fill || '#000000'}
                  onChange={(e) => handleStyleChange('fill', e.target.value)}
                  className="w-8 h-8 rounded border border-[#2d2d30] bg-transparent cursor-pointer"
                />
                <input
                  type="text"
                  value={activeElement.style?.fill || '#000000'}
                  onChange={(e) => handleStyleChange('fill', e.target.value)}
                  className="bg-[#252526] border border-[#2d2d30] rounded px-2.5 py-1 text-xs text-white uppercase focus:outline-none focus:border-[#ff4f81] flex-grow font-mono"
                />
              </div>
            </div>

            {/* Shape Specific styles (Rounded borders for rects, strokes, etc.) */}
            {activeElement.type === 'rectangle' && (
              <div className="border-t border-[#2d2d30] pt-4 space-y-3">
                <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                  Shape Styles
                </h4>
                
                <div>
                  <label className="block text-[10px] text-gray-500 mb-1">Corner Radius (px)</label>
                  <input
                    type="number"
                    value={activeElement.style?.borderRadius || 0}
                    onChange={(e) => handleStyleChange('borderRadius', Number(e.target.value))}
                    className="w-full bg-[#252526] border border-[#2d2d30] rounded p-1 text-xs text-white focus:outline-none focus:border-[#ff4f81]"
                  />
                </div>
              </div>
            )}

            {/* Button Specific styling (Border radius, padding, text color) */}
            {activeElement.type === 'button' && (
              <div className="border-t border-[#2d2d30] pt-4 space-y-3">
                <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                  Button Styles
                </h4>

                <div>
                  <label className="block text-[10px] text-gray-500 mb-1">Text Color</label>
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      value={activeElement.style?.textColor || '#ffffff'}
                      onChange={(e) => handleStyleChange('textColor', e.target.value)}
                      className="w-8 h-8 rounded border border-[#2d2d30] bg-transparent cursor-pointer"
                    />
                    <input
                      type="text"
                      value={activeElement.style?.textColor || '#ffffff'}
                      onChange={(e) => handleStyleChange('textColor', e.target.value)}
                      className="bg-[#252526] border border-[#2d2d30] rounded px-2.5 py-1 text-xs text-white uppercase focus:outline-none focus:border-[#ff4f81] flex-grow font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] text-gray-500 mb-1">Rounded corners</label>
                  <input
                    type="number"
                    value={activeElement.style?.borderRadius || 0}
                    onChange={(e) => handleStyleChange('borderRadius', Number(e.target.value))}
                    className="w-full bg-[#252526] border border-[#2d2d30] rounded p-1 text-xs text-white focus:outline-none"
                  />
                </div>
              </div>
            )}

            {/* Image / Video / Audio Specific Upload */}
            {['image', 'video', 'audio'].includes(activeElement.type) && (
              <div className="border-t border-[#2d2d30] pt-4 space-y-3">
                <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                  Asset Media
                </h4>
                <div>
                  <label className="block text-[10px] text-gray-500 mb-1">Source URL</label>
                  <input
                    type="text"
                    value={activeElement.content?.[activeElement.type === 'image' ? 'src' : 'url'] || ''}
                    onChange={(e) => handleContentChange(activeElement.type === 'image' ? 'src' : 'url', e.target.value)}
                    className="w-full bg-[#252526] border border-[#2d2d30] rounded p-1 text-xs text-white focus:outline-none focus:border-[#ff4f81] mb-2"
                    placeholder="https://..."
                  />
                  <div className="relative">
                    <input
                      type="file"
                      id="asset-file-picker"
                      onChange={handleFileUpload}
                      className="hidden"
                      accept={activeElement.type === 'image' ? 'image/*' : activeElement.type === 'video' ? 'video/*' : 'audio/*'}
                    />
                    <label
                      htmlFor="asset-file-picker"
                      className="w-full bg-blue-500/10 border border-blue-500/20 hover:bg-blue-500/20 text-blue-400 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors flex items-center justify-center gap-1.5 text-center"
                    >
                      Upload File
                    </label>
                  </div>
                </div>

                {['video', 'audio'].includes(activeElement.type) && (
                  <div className="pt-2 border-t border-[#2d2d30]/50">
                    <div className="flex justify-between items-center mb-1">
                      <label className="text-[10px] text-gray-500">Volume</label>
                      <span className="text-[10px] text-gray-400 font-mono">
                        {activeElement.content?.volume !== undefined ? activeElement.content.volume : 100}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={activeElement.content?.volume !== undefined ? activeElement.content.volume : 100}
                      onChange={(e) => handleContentChange('volume', Number(e.target.value))}
                      className="w-full h-1 bg-[#252526] rounded-lg appearance-none cursor-pointer accent-[#ff4f81]"
                    />
                  </div>
                )}
              </div>
            )}

            {/* Animations Panel */}
            <div className="border-t border-[#2d2d30] pt-4 space-y-3">
              <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                Animations
              </h4>
              <div className="space-y-2 text-xs">
                <div>
                  <label className="block text-[10px] text-gray-500 mb-1">Animation Type</label>
                  <select
                    value={activeElement.animation?.type || 'none'}
                    onChange={(e) => {
                      if (e.target.value === 'none') {
                        handlePropChange('animation', undefined);
                      } else {
                        handlePropChange('animation', {
                          type: e.target.value,
                          duration: activeElement.animation?.duration || 1000,
                          delay: activeElement.animation?.delay || 0,
                          easing: activeElement.animation?.easing || 'ease',
                        });
                      }
                    }}
                    className="w-full bg-[#252526] border border-[#2d2d30] rounded p-1.5 text-xs text-white focus:outline-none focus:border-[#ff4f81]"
                  >
                    <option value="none">None</option>
                    <optgroup label="Entrance Animations">
                      <option value="fadeIn">Fade In</option>
                      <option value="slideIn">Slide In</option>
                      <option value="zoomIn">Zoom In</option>
                      <option value="bounce">Bounce</option>
                    </optgroup>
                    <optgroup label="Loop Animations">
                      <option value="pulse">Pulse (Scale)</option>
                      <option value="float">Float (Up/Down)</option>
                      <option value="shake">Shake (Left/Right)</option>
                      <option value="heartbeat">Heartbeat</option>
                    </optgroup>
                  </select>
                </div>

                {activeElement.animation && (
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    <div>
                      <label className="block text-[10px] text-gray-500 mb-1">Duration (ms)</label>
                      <input
                        type="number"
                        value={activeElement.animation.duration}
                        onChange={(e) => {
                          const animation = { ...(activeElement.animation || {}), duration: Number(e.target.value) };
                          handlePropChange('animation', animation);
                        }}
                        className="w-full bg-[#252526] border border-[#2d2d30] rounded p-1 text-white text-center focus:outline-none focus:border-[#ff4f81]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-gray-500 mb-1">Delay (ms)</label>
                      <input
                        type="number"
                        value={activeElement.animation.delay}
                        onChange={(e) => {
                          const animation = { ...(activeElement.animation || {}), delay: Number(e.target.value) };
                          handlePropChange('animation', animation);
                        }}
                        className="w-full bg-[#252526] border border-[#2d2d30] rounded p-1 text-white text-center focus:outline-none focus:border-[#ff4f81]"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Interactions Panel */}
            <div className="border-t border-[#2d2d30] pt-4 space-y-3">
              <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                Interactions (WHEN → DO)
              </h4>
              
              {/* Add Interaction Form */}
              <div className="bg-[#252526]/50 p-2.5 rounded-lg border border-[#2d2d30] text-xs space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] text-gray-500 mb-0.5">When Event</label>
                    <select
                      id="new-int-event"
                      className="w-full bg-[#1e1e1f] border border-[#2d2d30] rounded p-1 text-[11px] text-white focus:outline-none"
                    >
                      <option value="click">Click</option>
                      <option value="hover">Hover</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-500 mb-0.5">Do Action</label>
                    <select
                      id="new-int-action"
                      className="w-full bg-[#1e1e1f] border border-[#2d2d30] rounded p-1 text-[11px] text-white focus:outline-none"
                      onChange={(e) => {
                        const act = e.target.value;
                        const pageSel = document.getElementById('new-int-page-wrapper');
                        const targetSel = document.getElementById('new-int-target-wrapper');
                        const urlSel = document.getElementById('new-int-url-wrapper');
                        const animSel = document.getElementById('new-int-anim-wrapper');

                        if (pageSel) pageSel.style.display = act === 'navigate' ? 'block' : 'none';
                        if (targetSel) targetSel.style.display = ['show', 'hide', 'toggle', 'animate'].includes(act) ? 'block' : 'none';
                        if (urlSel) urlSel.style.display = act === 'openUrl' ? 'block' : 'none';
                        if (animSel) animSel.style.display = act === 'animate' ? 'block' : 'none';
                      }}
                    >
                      <option value="show">Show Element</option>
                      <option value="hide">Hide Element</option>
                      <option value="toggle">Toggle Element</option>
                      <option value="animate">Animate Element</option>
                      <option value="navigate">Go to Page</option>
                      <option value="openUrl">Open URL</option>
                    </select>
                  </div>
                </div>

                {/* Target Element Selector */}
                <div id="new-int-target-wrapper">
                  <label className="block text-[10px] text-gray-500 mb-0.5">Target Element</label>
                  <select
                    id="new-int-target"
                    className="w-full bg-[#1e1e1f] border border-[#2d2d30] rounded p-1 text-[11px] text-white focus:outline-none"
                  >
                    {currentPage?.elements
                      .filter((el) => el.id !== activeElement.id)
                      .map((el) => (
                        <option key={el.id} value={el.id}>
                          {el.content?.name || el.content?.text || `${el.type} (${el.id.slice(-4)})`}
                        </option>
                      ))}
                  </select>
                </div>

                {/* Target Page Selector */}
                <div id="new-int-page-wrapper" className="hidden">
                  <label className="block text-[10px] text-gray-500 mb-0.5">Target Page</label>
                  <select
                    id="new-int-page"
                    className="w-full bg-[#1e1e1f] border border-[#2d2d30] rounded p-1 text-[11px] text-white focus:outline-none"
                  >
                    {project?.pages.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Target URL Selector */}
                <div id="new-int-url-wrapper" className="hidden">
                  <label className="block text-[10px] text-gray-500 mb-0.5">Target URL</label>
                  <input
                    type="text"
                    id="new-int-url"
                    className="w-full bg-[#1e1e1f] border border-[#2d2d30] rounded p-1 text-[11px] text-white focus:outline-none"
                    placeholder="https://..."
                  />
                </div>

                {/* Target Animation Selector */}
                <div id="new-int-anim-wrapper" className="hidden">
                  <label className="block text-[10px] text-gray-500 mb-0.5">Animation</label>
                  <select
                    id="new-int-anim"
                    className="w-full bg-[#1e1e1f] border border-[#2d2d30] rounded p-1 text-[11px] text-white focus:outline-none"
                  >
                    <option value="fadeIn">Fade In</option>
                    <option value="zoomIn">Zoom In</option>
                    <option value="bounce">Bounce</option>
                    <option value="shake">Shake</option>
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const evtEl = document.getElementById('new-int-event') as HTMLSelectElement;
                    const actEl = document.getElementById('new-int-action') as HTMLSelectElement;
                    const targetEl = document.getElementById('new-int-target') as HTMLSelectElement;
                    const pageEl = document.getElementById('new-int-page') as HTMLSelectElement;
                    const urlEl = document.getElementById('new-int-url') as HTMLInputElement;
                    const animEl = document.getElementById('new-int-anim') as HTMLSelectElement;

                    if (!evtEl || !actEl) return;

                    const action: any = {
                      type: actEl.value,
                    };

                    if (['show', 'hide', 'toggle', 'animate'].includes(actEl.value)) {
                      action.targetId = targetEl.value;
                    }
                    if (actEl.value === 'navigate') {
                      action.pageId = pageEl.value;
                    }
                    if (actEl.value === 'openUrl') {
                      action.url = urlEl.value;
                    }
                    if (actEl.value === 'animate') {
                      action.animation = animEl.value;
                    }

                    const current = activeElement.interactions || [];
                    const index = current.findIndex((c) => c.event === evtEl.value);
                    let updated;

                    if (index > -1) {
                      updated = [...current];
                      updated[index] = {
                        event: evtEl.value as any,
                        actions: [...updated[index].actions, action],
                      };
                    } else {
                      updated = [
                        ...current,
                        {
                          event: evtEl.value as any,
                          actions: [action],
                        },
                      ];
                    }

                    handlePropChange('interactions', updated);
                  }}
                  className="w-full bg-[#ff4f81]/15 border border-[#ff4f81]/30 hover:bg-[#ff4f81]/25 text-[#ff4f81] py-1.5 rounded text-[11px] font-semibold transition-colors text-center"
                >
                  Add Action
                </button>
              </div>

              {/* Display existing interactions */}
              <div className="space-y-1.5 mt-2">
                {activeElement.interactions?.map((int, iIdx) => (
                  <div key={iIdx} className="bg-[#252526]/30 border border-[#2d2d30] rounded-lg p-2 space-y-1 text-[10px]">
                    <div className="text-[#ff4f81] font-bold uppercase tracking-wider">
                      WHEN {int.event}
                    </div>
                    {int.actions.map((act, aIdx) => (
                      <div key={aIdx} className="flex justify-between items-center text-gray-300 py-0.5 border-t border-[#2d2d30]/50 pt-1">
                        <span>
                          DO {act.type}{' '}
                          {act.targetId && `(${currentPage?.elements.find((el) => el.id === act.targetId)?.content?.name || act.targetId.slice(-4)})`}
                          {act.pageId && `(page: ${project?.pages.find((p) => p.id === act.pageId)?.name || act.pageId})`}
                          {act.url && `(url: ${act.url})`}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            const updated = activeElement.interactions!.map((c) => {
                              if (c.event !== int.event) return c;
                              return {
                                ...c,
                                actions: c.actions.filter((_, idx) => idx !== aIdx),
                              };
                            }).filter((c) => c.actions.length > 0);

                            handlePropChange('interactions', updated);
                          }}
                          className="text-gray-500 hover:text-red-400 font-bold"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>

            {/* Actions for selected elements */}
            <div className="border-t border-[#2d2d30] pt-4">
              <button
                onClick={() => useEditorStore.getState().deleteElements([activeElement.id])}
                className="w-full bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 text-red-400 hover:text-red-300 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
              >
                <Trash2 size={12} />
                Delete Element
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
