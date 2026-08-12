/* eslint-disable @typescript-eslint/no-explicit-any */

import { create } from 'zustand';
import { Project, Page, VisualElement, ElementType, PageSettings } from '../types/editor';

interface HistoryState {
  past: Project[];
  future: Project[];
}

interface EditorState {
  project: Project | null;
  currentPageId: string | null;
  selectedElementIds: string[];
  history: HistoryState;
  
  // Actions
  loadProject: (project: Project) => void;
  updateProjectName: (name: string) => void;
  setCurrentPageId: (pageId: string) => void;
  
  // Page operations
  addPage: (name?: string) => void;
  deletePage: (pageId: string) => void;
  duplicatePage: (pageId: string) => void;
  updatePageSettings: (pageId: string, settings: Partial<PageSettings>) => void;
  
  // Element operations
  addElement: (type: ElementType, customProps?: Partial<VisualElement>) => void;
  updateElement: (elementId: string, updates: Partial<VisualElement>) => void;
  updateElementsBatch: (elements: { id: string; updates: Partial<VisualElement> }[]) => void;
  reorderElements: (activeId: string, overId: string) => void;
  deleteElements: (elementIds?: string[]) => void;
  duplicateElements: (elementIds?: string[]) => void;
  
  // Selection operations
  selectElements: (elementIds: string[], mode?: 'set' | 'toggle' | 'add') => void;
  clearSelection: () => void;
  
  // Clipboard
  clipboard: VisualElement[];
  copyElements: (elementIds?: string[]) => void;
  pasteElements: () => void;
  
  // History operations
  saveToHistory: () => void;
  undo: () => void;
  redo: () => void;
}

// Deep clone helper
const clone = <T>(obj: T): T => JSON.parse(JSON.stringify(obj));

export const useEditorStore = create<EditorState>((set, get) => ({
  project: null,
  currentPageId: null,
  selectedElementIds: [],
  clipboard: [],
  history: {
    past: [],
    future: [],
  },

  loadProject: (project) => {
    set({
      project,
      currentPageId: project.pages[0]?.id || null,
      selectedElementIds: [],
      history: { past: [], future: [] },
    });
  },

  updateProjectName: (name) => {
    const { project } = get();
    if (!project) return;
    
    get().saveToHistory();
    set({
      project: { ...project, name },
    });
  },

  setCurrentPageId: (pageId) => {
    set({
      currentPageId: pageId,
      selectedElementIds: [],
    });
  },

  addPage: (name) => {
    const { project } = get();
    if (!project) return;

    get().saveToHistory();

    const newPageId = `page-${Date.now()}`;
    const newPage: Page = {
      id: newPageId,
      name: name || `Page ${project.pages.length + 1}`,
      width: 800,
      height: 600,
      settings: {
        background: {
          type: 'color',
          color: '#ffffff',
        },
      },
      elements: [],
    };

    set({
      project: {
        ...project,
        pages: [...project.pages, newPage],
      },
      currentPageId: newPageId,
      selectedElementIds: [],
    });
  },

  deletePage: (pageId) => {
    const { project, currentPageId } = get();
    if (!project || project.pages.length <= 1) return; // Keep at least one page

    get().saveToHistory();

    const newPages = project.pages.filter((p) => p.id !== pageId);
    let nextCurrentPageId = currentPageId;
    if (currentPageId === pageId) {
      nextCurrentPageId = newPages[0].id;
    }

    set({
      project: {
        ...project,
        pages: newPages,
      },
      currentPageId: nextCurrentPageId,
      selectedElementIds: [],
    });
  },

  duplicatePage: (pageId) => {
    const { project } = get();
    if (!project) return;

    const pageToDuplicate = project.pages.find((p) => p.id === pageId);
    if (!pageToDuplicate) return;

    get().saveToHistory();

    const newPageId = `page-${Date.now()}`;
    const clonedElements = pageToDuplicate.elements.map((el) => ({
      ...clone(el),
      id: `el-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    }));

    const newPage: Page = {
      ...clone(pageToDuplicate),
      id: newPageId,
      name: `${pageToDuplicate.name} (Copy)`,
      elements: clonedElements,
    };

    const targetIndex = project.pages.findIndex((p) => p.id === pageId);
    const newPages = [...project.pages];
    newPages.splice(targetIndex + 1, 0, newPage);

    set({
      project: {
        ...project,
        pages: newPages,
      },
      currentPageId: newPageId,
      selectedElementIds: [],
    });
  },

  updatePageSettings: (pageId, settings) => {
    const { project } = get();
    if (!project) return;

    get().saveToHistory();

    const newPages = project.pages.map((p) => {
      if (p.id !== pageId) return p;
      return {
        ...p,
        settings: {
          ...p.settings,
          ...settings,
          background: {
            ...p.settings.background,
            ...(settings.background || {}),
          },
        },
      };
    });

    set({
      project: {
        ...project,
        pages: newPages,
      },
    });
  },

  addElement: (type, customProps) => {
    const { project, currentPageId } = get();
    if (!project || !currentPageId) return;

    get().saveToHistory();

    const defaultStyles: Record<string, any> = {};
    const defaultContent: Record<string, any> = {};

    switch (type) {
      case 'text':
        defaultContent.text = 'Double-click to Edit Text';
        defaultStyles.fontSize = 24;
        defaultStyles.fontFamily = 'Arial';
        defaultStyles.fill = '#ff4f81';
        defaultStyles.align = 'center';
        defaultStyles.fontWeight = 'normal';
        defaultStyles.fontStyle = 'normal';
        break;
      case 'heading':
        defaultContent.text = 'Add Heading';
        defaultStyles.fontSize = 40;
        defaultStyles.fontFamily = 'Arial';
        defaultStyles.fill = '#ff4f81';
        defaultStyles.align = 'center';
        defaultStyles.fontWeight = 'bold';
        defaultStyles.fontStyle = 'normal';
        break;
      case 'button':
        defaultContent.text = 'Click Me';
        defaultStyles.fill = '#ff4f81';
        defaultStyles.textColor = '#ffffff';
        defaultStyles.fontSize = 16;
        defaultStyles.fontFamily = 'Arial';
        defaultStyles.borderRadius = 8;
        defaultStyles.padding = 12;
        break;
      case 'rectangle':
        defaultStyles.fill = '#e2e8f0';
        defaultStyles.stroke = '#94a3b8';
        defaultStyles.strokeWidth = 0;
        defaultStyles.borderRadius = 0;
        break;
      case 'circle':
        defaultStyles.fill = '#e2e8f0';
        defaultStyles.stroke = '#94a3b8';
        defaultStyles.strokeWidth = 0;
        break;
      case 'divider':
        defaultStyles.fill = '#cbd5e1';
        defaultStyles.strokeWidth = 2;
        break;
      case 'spacer':
        defaultStyles.fill = 'transparent';
        break;
    }

    const newElement: VisualElement = {
      id: `el-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type,
      x: 100,
      y: 100,
      width: type === 'text' || type === 'heading' ? 300 : 100,
      height: type === 'text' || type === 'heading' ? 50 : 100,
      rotation: 0,
      opacity: 1,
      zIndex: 1,
      visible: true,
      locked: false,
      style: { ...defaultStyles, ...(customProps?.style || {}) },
      content: { ...defaultContent, ...(customProps?.content || {}) },
      ...customProps,
    };

    // Recalculate z-index to be highest
    const page = project.pages.find((p) => p.id === currentPageId);
    if (page) {
      const maxZ = page.elements.reduce((max, el) => Math.max(max, el.zIndex || 0), 0);
      newElement.zIndex = maxZ + 1;
    }

    const newPages = project.pages.map((p) => {
      if (p.id !== currentPageId) return p;
      return {
        ...p,
        elements: [...p.elements, newElement],
      };
    });

    set({
      project: {
        ...project,
        pages: newPages,
      },
      selectedElementIds: [newElement.id],
    });
  },

  updateElement: (elementId, updates) => {
    const { project, currentPageId } = get();
    if (!project || !currentPageId) return;

    const newPages = project.pages.map((p) => {
      if (p.id !== currentPageId) return p;
      return {
        ...p,
        elements: p.elements.map((el) => {
          if (el.id !== elementId) return el;
          return {
            ...el,
            ...updates,
            style: el.style || updates.style ? { ...(el.style || {}), ...(updates.style || {}) } : undefined,
            content: el.content || updates.content ? { ...(el.content || {}), ...(updates.content || {}) } : undefined,
          };
        }),
      };
    });

    set({
      project: {
        ...project,
        pages: newPages,
      },
    });
  },

  updateElementsBatch: (batch) => {
    const { project, currentPageId } = get();
    if (!project || !currentPageId) return;

    const updatesMap = new Map(batch.map((item) => [item.id, item.updates]));

    const newPages = project.pages.map((p) => {
      if (p.id !== currentPageId) return p;
      return {
        ...p,
        elements: p.elements.map((el) => {
          const updates = updatesMap.get(el.id);
          if (!updates) return el;
          return {
            ...el,
            ...updates,
            style: el.style || updates.style ? { ...(el.style || {}), ...(updates.style || {}) } : undefined,
            content: el.content || updates.content ? { ...(el.content || {}), ...(updates.content || {}) } : undefined,
          };
        }),
      };
    });

    set({
      project: {
        ...project,
        pages: newPages,
      },
    });
  },

  reorderElements: (activeId, overId) => {
    const { project, currentPageId } = get();
    if (!project || !currentPageId) return;

    get().saveToHistory();

    const newPages = project.pages.map((p) => {
      if (p.id !== currentPageId) return p;

      const elements = [...p.elements];
      const oldIndex = elements.findIndex((el) => el.id === activeId);
      const newIndex = elements.findIndex((el) => el.id === overId);

      if (oldIndex > -1 && newIndex > -1) {
        const [moved] = elements.splice(oldIndex, 1);
        elements.splice(newIndex, 0, moved);

        // Update zIndexes based on new array order
        const updated = elements.map((el, idx) => ({
          ...el,
          zIndex: idx + 1,
        }));

        return {
          ...p,
          elements: updated,
        };
      }
      return p;
    });

    set({
      project: {
        ...project,
        pages: newPages,
      },
    });
  },

  deleteElements: (elementIds) => {
    const { project, currentPageId, selectedElementIds } = get();
    if (!project || !currentPageId) return;

    const idsToDelete = elementIds || selectedElementIds;
    if (idsToDelete.length === 0) return;

    get().saveToHistory();

    const newPages = project.pages.map((p) => {
      if (p.id !== currentPageId) return p;
      return {
        ...p,
        elements: p.elements.filter((el) => !idsToDelete.includes(el.id)),
      };
    });

    set({
      project: {
        ...project,
        pages: newPages,
      },
      selectedElementIds: selectedElementIds.filter((id) => !idsToDelete.includes(id)),
    });
  },

  duplicateElements: (elementIds) => {
    const { project, currentPageId, selectedElementIds } = get();
    if (!project || !currentPageId) return;

    const idsToDuplicate = elementIds || selectedElementIds;
    if (idsToDuplicate.length === 0) return;

    get().saveToHistory();

    const currentPage = project.pages.find((p) => p.id === currentPageId);
    if (!currentPage) return;

    const duplicates: VisualElement[] = [];
    const maxZ = currentPage.elements.reduce((max, el) => Math.max(max, el.zIndex || 0), 0);

    currentPage.elements.forEach((el, index) => {
      if (idsToDuplicate.includes(el.id)) {
        duplicates.push({
          ...clone(el),
          id: `el-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          x: el.x + 20, // Offset duplicated elements slightly
          y: el.y + 20,
          zIndex: maxZ + 1 + index,
        });
      }
    });

    const newPages = project.pages.map((p) => {
      if (p.id !== currentPageId) return p;
      return {
        ...p,
        elements: [...p.elements, ...duplicates],
      };
    });

    set({
      project: {
        ...project,
        pages: newPages,
      },
      selectedElementIds: duplicates.map((el) => el.id),
    });
  },

  copyElements: (elementIds) => {
    const { project, currentPageId, selectedElementIds } = get();
    if (!project || !currentPageId) return;
    
    const idsToCopy = elementIds || selectedElementIds;
    if (idsToCopy.length === 0) return;
    
    const currentPage = project.pages.find((p) => p.id === currentPageId);
    if (!currentPage) return;
    
    const copied = currentPage.elements
      .filter((el) => idsToCopy.includes(el.id))
      .map((el) => clone(el));
      
    set({ clipboard: copied });
  },

  pasteElements: () => {
    const { project, currentPageId, clipboard } = get();
    if (!project || !currentPageId || clipboard.length === 0) return;

    get().saveToHistory();

    const currentPage = project.pages.find((p) => p.id === currentPageId);
    if (!currentPage) return;

    const maxZ = currentPage.elements.reduce((max, el) => Math.max(max, el.zIndex || 0), 0);
    const pasted: VisualElement[] = clipboard.map((el, index) => ({
      ...clone(el),
      id: `el-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      x: el.x + 20,
      y: el.y + 20,
      zIndex: maxZ + 1 + index,
    }));

    const newPages = project.pages.map((p) => {
      if (p.id !== currentPageId) return p;
      return {
        ...p,
        elements: [...p.elements, ...pasted],
      };
    });

    set({
      project: {
        ...project,
        pages: newPages,
      },
      selectedElementIds: pasted.map((el) => el.id),
    });
  },

  selectElements: (elementIds, mode = 'set') => {
    const { selectedElementIds } = get();
    if (mode === 'set') {
      set({ selectedElementIds: [...elementIds] });
    } else if (mode === 'add') {
      const uniqueIds = Array.from(new Set([...selectedElementIds, ...elementIds]));
      set({ selectedElementIds: uniqueIds });
    } else if (mode === 'toggle') {
      const newSelection = [...selectedElementIds];
      elementIds.forEach((id) => {
        const index = newSelection.indexOf(id);
        if (index > -1) {
          newSelection.splice(index, 1);
        } else {
          newSelection.push(id);
        }
      });
      set({ selectedElementIds: newSelection });
    }
  },

  clearSelection: () => {
    set({ selectedElementIds: [] });
  },

  saveToHistory: () => {
    const { project, history } = get();
    if (!project) return;
    
    // Perform a deep clone of the project state to avoid reference sharing
    const projectSnapshot = clone(project);
    
    const newPast = [...history.past, projectSnapshot];
    if (newPast.length > 50) {
      newPast.shift();
    }
    
    set({
      history: {
        past: newPast,
        future: [],
      },
    });
  },

  undo: () => {
    const { project, history } = get();
    if (!project || history.past.length === 0) return;

    const previousProject = history.past[history.past.length - 1];
    const newPast = history.past.slice(0, -1);
    const newFuture = [clone(project), ...history.future];

    set({
      project: previousProject,
      history: {
        past: newPast,
        future: newFuture,
      },
      // Clear selection to avoid references to deleted elements or wrong pages
      selectedElementIds: [],
    });
  },

  redo: () => {
    const { project, history } = get();
    if (!project || history.future.length === 0) return;

    const nextProject = history.future[0];
    const newFuture = history.future.slice(1);
    const newPast = [...history.past, clone(project)];

    set({
      project: nextProject,
      history: {
        past: newPast,
        future: newFuture,
      },
      selectedElementIds: [],
    });
  },
}));
