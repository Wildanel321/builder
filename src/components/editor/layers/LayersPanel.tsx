'use client';

import React, { useState } from 'react';
import { 
  DndContext, 
  closestCenter, 
  KeyboardSensor, 
  PointerSensor, 
  useSensor, 
  useSensors, 
  DragEndEvent 
} from '@dnd-kit/core';
import { 
  SortableContext, 
  sortableKeyboardCoordinates, 
  useSortable, 
  verticalListSortingStrategy 
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { 
  Eye, 
  EyeOff, 
  Lock, 
  Unlock, 
  GripVertical, 
  Type, 
  Heading as HeadingIcon, 
  Square, 
  Circle as CircleIcon, 
  MousePointerClick, 
  Minus, 
  Trash2,
  Image as ImageIcon,
  Video,
  Music
} from 'lucide-react';
import { useEditorStore } from '../../../stores/editor-store';
import { VisualElement } from '../../../types/editor';

interface SortableItemProps {
  element: VisualElement;
  isSelected: boolean;
  onSelect: () => void;
  onToggleVisible: () => void;
  onToggleLock: () => void;
  onRename: (newName: string) => void;
  onDelete: () => void;
}

const SortableItem: React.FC<SortableItemProps> = ({
  element,
  isSelected,
  onSelect,
  onToggleVisible,
  onToggleLock,
  onRename,
  onDelete,
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: element.id });

  const [isEditing, setIsEditing] = useState(false);
  const [nameVal, setNameVal] = useState(element.content?.name || element.content?.text || `${element.type} element`);

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const getElementIcon = () => {
    switch (element.type) {
      case 'heading': return HeadingIcon;
      case 'text': return Type;
      case 'button': return MousePointerClick;
      case 'rectangle': return Square;
      case 'circle': return CircleIcon;
      case 'divider': return Minus;
      case 'image': return ImageIcon;
      case 'video': return Video;
      case 'audio': return Music;
      default: return Square;
    }
  };

  const elementIcon = getElementIcon();

  const handleBlur = () => {
    setIsEditing(false);
    onRename(nameVal);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      setIsEditing(false);
      onRename(nameVal);
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={onSelect}
      className={`group flex items-center justify-between p-2 rounded-lg border text-xs cursor-pointer select-none transition-all duration-200 ${
        isSelected
          ? 'bg-[#2a2a2b] border-[#ff4f81]/50 text-white'
          : 'bg-[#252526]/40 border-[#2d2d30] hover:bg-[#2a2a2b]/60 text-gray-300'
      }`}
    >
      {/* Left: Drag Handle, Icon, Name */}
      <div className="flex items-center gap-2 overflow-hidden flex-grow">
        <button
          {...attributes}
          {...listeners}
          className="cursor-grab text-gray-500 hover:text-white"
        >
          <GripVertical size={14} />
        </button>

        <div className="text-[#ff4f81] shrink-0">
          {React.createElement(elementIcon, { size: 14 })}
        </div>

        {isEditing ? (
          <input
            type="text"
            value={nameVal}
            onChange={(e) => setNameVal(e.target.value)}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            autoFocus
            className="bg-[#1e1e1f] border border-[#ff4f81]/40 rounded px-1.5 py-0.5 text-xs text-white focus:outline-none w-full"
          />
        ) : (
          <span 
            onDoubleClick={() => setIsEditing(true)} 
            className="truncate font-medium hover:underline"
            title="Double click to rename"
          >
            {element.content?.name || element.content?.text || `${element.type} element`}
          </span>
        )}
      </div>

      {/* Right: Lock, Eye, Trash Actions */}
      <div className="flex items-center gap-1 shrink-0 ml-2">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleLock();
          }}
          className={`p-1 rounded hover:bg-[#333] transition-colors ${
            element.locked ? 'text-[#ff4f81]' : 'text-gray-500 hover:text-white'
          }`}
          title={element.locked ? 'Unlock element' : 'Lock element'}
        >
          {element.locked ? <Lock size={12} /> : <Unlock size={12} />}
        </button>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleVisible();
          }}
          className="p-1 text-gray-500 hover:text-white rounded hover:bg-[#333] transition-colors"
          title={element.visible !== false ? 'Hide element' : 'Show element'}
        >
          {element.visible !== false ? <Eye size={12} /> : <EyeOff size={12} />}
        </button>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          className="p-1 text-gray-500 hover:text-red-400 rounded hover:bg-[#333] opacity-0 group-hover:opacity-100 transition-all"
          title="Delete element"
        >
          <Trash2 size={12} />
        </button>
      </div>
    </div>
  );
};

export default function LayersPanel() {
  const { 
    project, 
    currentPageId, 
    selectedElementIds, 
    selectElements, 
    updateElement, 
    reorderElements, 
    deleteElements 
  } = useEditorStore();

  const currentPage = project?.pages.find((p) => p.id === currentPageId);
  const elements = currentPage?.elements || [];

  // Setup sensors for drag-and-drop reordering
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 4, // Drag starts only after moving 4px to distinguish clicks
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      reorderElements(active.id as string, over.id as string);
    }
  };

  if (!currentPage) return null;

  return (
    <div className="flex flex-col h-full bg-[#1e1e1f] text-gray-200 select-none">
      <div className="p-4 border-b border-[#2d2d30] flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400">
          Layers ({elements.length})
        </h3>
      </div>

      <div className="flex-grow overflow-y-auto p-3 space-y-2 custom-scrollbar">
        {elements.length === 0 ? (
          <div className="text-center py-12 text-xs text-gray-500">
            No elements on this page.<br/>Add elements from sidebar.
          </div>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            {/* Reverse array to show highest zIndex elements at the top of the layers list! */}
            <SortableContext
              items={[...elements].reverse().map((el) => el.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="space-y-1.5">
                {[...elements].reverse().map((el) => (
                  <SortableItem
                    key={el.id}
                    element={el}
                    isSelected={selectedElementIds.includes(el.id)}
                    onSelect={() => selectElements([el.id], 'set')}
                    onToggleVisible={() => updateElement(el.id, { visible: el.visible === false })}
                    onToggleLock={() => updateElement(el.id, { locked: !el.locked })}
                    onRename={(newName) => updateElement(el.id, { content: { ...el.content, name: newName } })}
                    onDelete={() => deleteElements([el.id])}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        )}
      </div>
    </div>
  );
}
