'use client';

/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useEffect, useState } from 'react';
import { 
  Undo2, 
  Redo2, 
  Eye, 
  Download, 
  Save, 
  Smartphone,
  Tablet as TabletIcon,
  Monitor,
  Heart,
  LayoutGrid,
  Sparkles,
  FolderOpen
} from 'lucide-react';
import { useEditorStore } from '../../stores/editor-store';
import Sidebar from './sidebar/Sidebar';
import PropertiesPanel from './properties/PropertiesPanel';
import PreviewModal from '../preview/PreviewModal';
import { TEMPLATES } from '../../lib/templates/templates';
import dynamic from 'next/dynamic';
import { saveProjectAction } from '../../app/actions/project-actions';
import { exportProjectToHTML } from '../../lib/exporter/html-exporter';

const DynamicCanvas = dynamic(() => import('./canvas/Canvas'), { ssr: false });

export default function EditorShell() {
  const { 
    project, 
    history, 
    undo, 
    redo, 
    loadProject 
  } = useEditorStore();

  const [mounted, setMounted] = useState(false);
  const [responsiveMode, setResponsiveMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // 1. Mount check & initial template selection
  useEffect(() => {
    setTimeout(() => {
      setMounted(true);
      // Attempt load from localStorage first
      const saved = localStorage.getItem('confess_studio_project');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (
            parsed &&
            typeof parsed === 'object' &&
            typeof parsed.id === 'string' &&
            typeof parsed.name === 'string' &&
            Array.isArray(parsed.pages) &&
            parsed.pages.length > 0 &&
            parsed.pages.every((p: any) => p && typeof p === 'object' && typeof p.id === 'string' && Array.isArray(p.elements))
          ) {
            loadProject(parsed);
            return;
          } else {
            console.warn('Saved project structure is invalid, clearing cache...');
            localStorage.removeItem('confess_studio_project');
          }
        } catch (e) {
          console.error('Failed to load saved project, clearing cache...', e);
          localStorage.removeItem('confess_studio_project');
        }
      }
      // If no saved project, open templates selector immediately
      setIsTemplateModalOpen(true);
    }, 0);
  }, [loadProject]);

  // 2. Debounced Autosave (1500ms delay)
  useEffect(() => {
    if (!project) return;
    const timer = setTimeout(async () => {
      // Local autosave
      localStorage.setItem('confess_studio_project', JSON.stringify(project));
      
      // Attempt database background save (resilient to connection offline)
      try {
        await saveProjectAction(project.id, project.name, project.pages, project.settings);
      } catch {
        // Silent catch for offline database
      }
    }, 1500);

    return () => clearTimeout(timer);
  }, [project]);

  // Manual save trigger
  const handleSave = async () => {
    if (!project) return;
    setIsSaving(true);
    localStorage.setItem('confess_studio_project', JSON.stringify(project));
    
    try {
      const res = await saveProjectAction(project.id, project.name, project.pages, project.settings);
      if (res.success) {
        alert('Saved successfully to Cloud database!');
      } else {
        alert('Saved to local browser storage (Cloud database offline).');
      }
    } catch {
      alert('Saved to local browser storage.');
    } finally {
      setIsSaving(false);
    }
  };

  // Trigger preview HTML download
  const handleExport = () => {
    if (!project) return;
    const htmlContent = exportProjectToHTML(project);
    
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${project.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'my-confession'}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (!mounted) {
    return (
      <div className="flex items-center justify-center w-screen h-screen bg-[#141415] text-[#ff4f81]">
        <div className="flex flex-col items-center space-y-4">
          <Heart className="animate-pulse" size={48} fill="#ff4f81" />
          <span className="text-sm font-medium tracking-widest uppercase">Loading Confess Studio...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col w-screen h-screen bg-[#141415] text-gray-200 overflow-hidden font-sans">
      {/* Top Header Bar */}
      <header className="flex items-center justify-between h-14 border-b border-[#2d2d30] px-4 bg-[#1e1e1f] shrink-0 select-none">
        {/* Brand / Logo */}
        <div className="flex items-center space-x-2">
          <div className="p-1.5 bg-[#ff4f81]/15 text-[#ff4f81] rounded-lg border border-[#ff4f81]/30">
            <Heart size={16} fill="#ff4f81" />
          </div>
          <span className="font-extrabold text-sm tracking-wide bg-gradient-to-r from-white via-gray-200 to-[#ff4f81] bg-clip-text text-transparent">
            CONFESS STUDIO
          </span>
        </div>

        {/* Project Name Editor */}
        {project && (
          <div className="flex items-center space-x-1">
            <input
              type="text"
              value={project.name}
              onChange={(e) => useEditorStore.getState().updateProjectName(e.target.value)}
              className="bg-transparent border-b border-transparent hover:border-gray-600 focus:border-[#ff4f81] focus:outline-none px-2 py-0.5 text-xs text-center text-gray-100 font-medium transition-colors"
            />
          </div>
        )}

        {/* Actions Controls */}
        <div className="flex items-center space-x-4">
          {/* Templates Trigger */}
          <button
            onClick={() => setIsTemplateModalOpen(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 bg-[#252526] hover:bg-[#2d2d30] border border-[#3c3c3e] rounded-lg text-xs text-gray-300 font-medium transition-colors"
            title="Open templates library"
          >
            <LayoutGrid size={14} />
            <span>Templates</span>
          </button>

          {/* Undo / Redo Actions */}
          <div className="flex items-center space-x-1 border-r border-[#2d2d30] pr-4">
            <button
              onClick={undo}
              disabled={history.past.length === 0}
              className={`p-1.5 rounded-lg transition-colors ${
                history.past.length === 0 
                  ? 'text-gray-600 cursor-not-allowed' 
                  : 'text-gray-400 hover:text-white hover:bg-[#2d2d30]'
              }`}
              title="Undo"
            >
              <Undo2 size={16} />
            </button>
            <button
              onClick={redo}
              disabled={history.future.length === 0}
              className={`p-1.5 rounded-lg transition-colors ${
                history.future.length === 0 
                  ? 'text-gray-600 cursor-not-allowed' 
                  : 'text-gray-400 hover:text-white hover:bg-[#2d2d30]'
              }`}
              title="Redo"
            >
              <Redo2 size={16} />
            </button>
          </div>

          {/* Device Viewport switch */}
          <div className="flex items-center bg-[#141415] rounded-lg p-0.5 border border-[#2d2d30]">
            <button
              onClick={() => setResponsiveMode('desktop')}
              className={`p-1.5 rounded ${responsiveMode === 'desktop' ? 'bg-[#ff4f81] text-white' : 'text-gray-400 hover:text-white'}`}
              title="Desktop width (800px)"
            >
              <Monitor size={14} />
            </button>
            <button
              onClick={() => setResponsiveMode('tablet')}
              className={`p-1.5 rounded ${responsiveMode === 'tablet' ? 'bg-[#ff4f81] text-white' : 'text-gray-400 hover:text-white'}`}
              title="Tablet width (768px)"
            >
              <TabletIcon size={14} />
            </button>
            <button
              onClick={() => setResponsiveMode('mobile')}
              className={`p-1.5 rounded ${responsiveMode === 'mobile' ? 'bg-[#ff4f81] text-white' : 'text-gray-400 hover:text-white'}`}
              title="Mobile width (375px)"
            >
              <Smartphone size={14} />
            </button>
          </div>

          {/* Action triggers */}
          {project && (
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setIsPreviewOpen(true)}
                className="flex items-center gap-1.5 text-xs bg-[#252526] hover:bg-[#2d2d30] border border-[#3c3c3e] rounded-lg px-3 py-1.5 text-gray-300 font-medium transition-colors"
                title="Preview interactive site"
              >
                <Eye size={14} />
                <span>Preview</span>
              </button>
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="flex items-center gap-1.5 text-xs bg-[#252526] hover:bg-[#2d2d30] border border-[#3c3c3e] rounded-lg px-3 py-1.5 text-gray-300 font-medium transition-colors disabled:opacity-50"
                title="Autosaves in background"
              >
                <Save size={14} />
                <span>{isSaving ? 'Saving...' : 'Save'}</span>
              </button>
              <button
                onClick={handleExport}
                className="flex items-center gap-1.5 text-xs bg-gradient-to-r from-[#ff4f81] to-[#ff3b71] hover:from-[#ff3b71] hover:to-[#e02b5e] text-white rounded-lg px-3 py-1.5 font-semibold transition-all duration-200 shadow-md shadow-[#ff4f81]/15"
                title="Export stand-alone single HTML file"
              >
                <Download size={14} />
                <span>Export</span>
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Main workspace layout */}
      <div className="flex flex-row flex-grow w-full overflow-hidden">
        {project ? (
          <>
            <Sidebar />
            <main className="flex-grow bg-[#141415] relative overflow-hidden flex items-center justify-center p-4">
              <div 
                className="relative shadow-2xl rounded-xl overflow-hidden border border-[#2d2d30] transition-all duration-300"
                style={{
                  width: responsiveMode === 'desktop' ? 'inherit' : responsiveMode === 'tablet' ? '768px' : '375px',
                  maxHeight: '100%',
                  overflowY: 'auto'
                }}
              >
                <DynamicCanvas responsiveMode={responsiveMode} />
              </div>
            </main>
            <PropertiesPanel />
          </>
        ) : (
          <div className="flex flex-col items-center justify-center flex-grow p-12 text-center space-y-4">
            <FolderOpen size={48} className="text-gray-600 animate-bounce" />
            <h2 className="text-lg font-bold text-white">No Active Project Loaded</h2>
            <p className="text-xs text-gray-400 max-w-sm">
              Select one of our templates or load your saved project history from the library.
            </p>
            <button
              onClick={() => setIsTemplateModalOpen(true)}
              className="bg-[#ff4f81] hover:bg-[#ff3b71] text-white text-xs font-semibold px-4 py-2 rounded-lg transition-colors"
            >
              Choose Template
            </button>
          </div>
        )}
      </div>

      {/* 3. PREVIEW MODAL OVERLAY */}
      {project && (
        <PreviewModal
          project={project}
          isOpen={isPreviewOpen}
          onClose={() => setIsPreviewOpen(false)}
        />
      )}

      {/* 4. TEMPLATES SELECTION DIALOG */}
      {isTemplateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
          <div className="bg-[#1e1e1f] border border-[#2d2d30] rounded-xl w-full max-w-4xl p-6 shadow-2xl text-gray-200 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-[#2d2d30] pb-4 mb-4">
              <div className="flex items-center gap-2">
                <Sparkles className="text-[#ff4f81]" size={18} />
                <h3 className="text-sm font-bold uppercase tracking-wider">Choose a Template</h3>
              </div>
              {project && (
                <button
                  onClick={() => setIsTemplateModalOpen(false)}
                  className="p-1.5 bg-[#252526] hover:bg-[#2d2d30] border border-[#3c3c3e] text-gray-400 hover:text-white rounded-lg transition-colors"
                >
                  Close
                </button>
              )}
            </div>

            <p className="text-xs text-gray-400 mb-6">
              Select an visual project template to start editing. Choosing a template will populate your active workspace canvas.
            </p>

            <div className="grid grid-cols-3 gap-4 overflow-y-auto pr-1 flex-grow custom-scrollbar">
              {TEMPLATES.map((tmpl) => (
                <div
                  key={tmpl.id}
                  onClick={() => {
                    // Deep copy template project to avoid reference mutation issues
                    loadProject(JSON.parse(JSON.stringify(tmpl.project)));
                    setIsTemplateModalOpen(false);
                  }}
                  className="bg-[#252526]/50 hover:bg-[#252526] border border-[#2d2d30] hover:border-[#ff4f81]/40 rounded-xl p-5 cursor-pointer text-left transition-all duration-300 group flex flex-col justify-between h-48"
                >
                  <div>
                    <div className="text-3xl mb-2">{tmpl.thumbnail}</div>
                    <h4 className="text-xs font-bold text-white group-hover:text-[#ff4f81] transition-colors">
                      {tmpl.name}
                    </h4>
                    <p className="text-[11px] text-gray-400 mt-1 line-clamp-3">
                      {tmpl.description}
                    </p>
                  </div>
                  <span className="text-[9px] font-bold text-gray-500 uppercase tracking-widest bg-[#1e1e1f] border border-[#2d2d30] px-2 py-0.5 rounded w-max mt-3">
                    {tmpl.category}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
