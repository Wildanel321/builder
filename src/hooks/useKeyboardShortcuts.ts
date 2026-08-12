'use client';

import { useEffect } from 'react';
import { useEditorStore } from '../stores/editor-store';

export default function useKeyboardShortcuts() {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeEl = document.activeElement;
      
      // Ignore shortcuts if user is typing in an input, select, textarea, or double-click inline editor
      if (
        activeEl &&
        (activeEl.tagName === 'INPUT' ||
          activeEl.tagName === 'TEXTAREA' ||
          activeEl.tagName === 'SELECT' ||
          activeEl.getAttribute('contenteditable') === 'true')
      ) {
        return;
      }

      const { 
        project,
        currentPageId,
        selectedElementIds,
        undo, 
        redo, 
        deleteElements, 
        duplicateElements,
        copyElements,
        pasteElements,
        selectElements,
        updateElementsBatch,
        saveToHistory
      } = useEditorStore.getState();

      const isCtrlOrCmd = e.ctrlKey || e.metaKey;
      const isShift = e.shiftKey;

      // 1. Delete / Backspace -> Delete elements
      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        deleteElements();
        return;
      }

      // 2. Ctrl/Cmd + Z / Ctrl/Cmd + Shift + Z -> Undo / Redo
      if (isCtrlOrCmd && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (isShift) {
          redo();
        } else {
          undo();
        }
        return;
      }

      // 3. Ctrl/Cmd + C -> Copy
      if (isCtrlOrCmd && e.key.toLowerCase() === 'c') {
        e.preventDefault();
        copyElements();
        return;
      }

      // 4. Ctrl/Cmd + V -> Paste
      if (isCtrlOrCmd && e.key.toLowerCase() === 'v') {
        e.preventDefault();
        pasteElements();
        return;
      }

      // 5. Ctrl/Cmd + D -> Duplicate
      if (isCtrlOrCmd && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        duplicateElements();
        return;
      }

      // 6. Ctrl/Cmd + A -> Select All
      if (isCtrlOrCmd && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        if (!project || !currentPageId) return;
        const currentPage = project.pages.find((p) => p.id === currentPageId);
        if (currentPage) {
          const allIds = currentPage.elements.map((el) => el.id);
          selectElements(allIds, 'set');
        }
        return;
      }

      // 7. Arrow keys -> Nudge elements
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
        if (!project || !currentPageId || selectedElementIds.length === 0) return;

        const currentPage = project.pages.find((p) => p.id === currentPageId);
        if (!currentPage) return;

        const nudgeStep = isShift ? 10 : 1;
        let dx = 0;
        let dy = 0;

        if (e.key === 'ArrowUp') dy = -nudgeStep;
        if (e.key === 'ArrowDown') dy = nudgeStep;
        if (e.key === 'ArrowLeft') dx = -nudgeStep;
        if (e.key === 'ArrowRight') dx = nudgeStep;

        saveToHistory();

        const batch = currentPage.elements
          .filter((el) => selectedElementIds.includes(el.id))
          .map((el) => ({
            id: el.id,
            updates: {
              x: el.x + dx,
              y: el.y + dy,
            },
          }));

        updateElementsBatch(batch);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);
}
