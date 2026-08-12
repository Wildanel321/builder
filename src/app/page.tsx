'use client';

import EditorShell from '@/components/editor/EditorShell';
import useKeyboardShortcuts from '@/hooks/useKeyboardShortcuts';

export default function Home() {
  // Initialize keyboard hotkeys for the canvas editor
  useKeyboardShortcuts();

  return <EditorShell />;
}
