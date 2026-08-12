'use client';

/* eslint-disable react-hooks/immutability */
/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useRef, useEffect, useState, useMemo } from 'react';
import { Stage, Layer, Rect, Circle, Text, Line, Group, Transformer, Image as KonvaImage } from 'react-konva';
import { useEditorStore } from '../../../stores/editor-store';
import { VisualElement } from '../../../types/editor';

interface CanvasTransformerProps {
  selectedElementIds: string[];
}

const CanvasTransformer: React.FC<CanvasTransformerProps> = ({ selectedElementIds }) => {
  const trRef = useRef<any>(null);

  useEffect(() => {
    if (trRef.current) {
      const stage = trRef.current.getStage();
      if (!stage) return;

      const nodes = selectedElementIds
        .map((id) => stage.findOne(`#${id}`))
        .filter(Boolean);

      trRef.current.nodes(nodes);
      trRef.current.getLayer().batchDraw();
    }
  }, [selectedElementIds]);

  if (selectedElementIds.length === 0) return null;

  return (
    <Transformer
      ref={trRef}
      rotateAnchorOffset={25}
      anchorSize={8}
      anchorCornerRadius={2}
      anchorStroke="#ff4f81"
      anchorFill="#ffffff"
      borderStroke="#ff4f81"
      borderDash={[3, 3]}
      keepRatio={false}
      boundBoxFunc={(oldBox, newBox) => {
        if (newBox.width < 10 || newBox.height < 10) {
          return oldBox;
        }
        return newBox;
      }}
    />
  );
};

// Custom React Image Loader for Konva Canvas
const CanvasImageLoader: React.FC<{ el: VisualElement; elementProps: any }> = ({ el, elementProps }) => {
  const [imageObj, setImageObj] = useState<HTMLImageElement | null>(null);

  useEffect(() => {
    if (el.content?.src) {
      const img = new window.Image();
      img.src = el.content.src;
      img.onload = () => {
        setImageObj(img);
      };
    } else {
      setTimeout(() => setImageObj(null), 0);
    }
  }, [el.content?.src]);

  if (imageObj) {
    return <KonvaImage key={el.id} image={imageObj} {...elementProps} />;
  }

  // Placeholder
  return (
    <Group key={el.id} {...elementProps}>
      <Rect
        x={0}
        y={0}
        width={el.width}
        height={el.height}
        fill="#252526"
        stroke="#2d2d30"
        strokeWidth={1}
        cornerRadius={el.style?.borderRadius || 0}
      />
      <Text
        x={0}
        y={0}
        width={el.width}
        height={el.height}
        text="🖼️ Choose Image URL or Upload File"
        fontSize={12}
        fill="#94a3b8"
        align="center"
        verticalAlign="middle"
      />
    </Group>
  );
};

// Custom React HTML5 Video player loader for Konva Canvas
const CanvasVideoLoader: React.FC<{ el: VisualElement; elementProps: any }> = ({ el, elementProps }) => {
  const videoEl = useMemo(() => {
    if (typeof window === 'undefined') return null;
    const vid = document.createElement('video');
    vid.muted = true;
    vid.loop = true;
    vid.playsInline = true;
    vid.crossOrigin = 'anonymous';
    return vid;
  }, []);

  const imageRef = useRef<any>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (!videoEl || !el.content?.url) return;

    videoEl.src = el.content.url;
    videoEl.oncanplay = () => {
      videoEl.play()
        .then(() => setIsPlaying(true))
        .catch((err) => console.error('Video autoplay prevented on canvas: ', err));
    };

    return () => {
      videoEl.pause();
    };
  }, [videoEl, el.content?.url]);

  useEffect(() => {
    if (!isPlaying || !videoEl) return;

    let animId: number;
    const layer = imageRef.current?.getLayer();

    const update = () => {
      if (layer) {
        layer.batchDraw();
      }
      animId = requestAnimationFrame(update);
    };

    update();
    return () => cancelAnimationFrame(animId);
  }, [isPlaying, videoEl]);

  if (videoEl && el.content?.url) {
    return <KonvaImage ref={imageRef} key={el.id} image={videoEl} {...elementProps} />;
  }

  // Placeholder
  return (
    <Group key={el.id} {...elementProps}>
      <Rect
        x={0}
        y={0}
        width={el.width}
        height={el.height}
        fill="#1e293b"
        stroke="#475569"
        strokeWidth={1}
        cornerRadius={el.style?.borderRadius || 0}
      />
      <Text
        x={0}
        y={0}
        width={el.width}
        height={el.height}
        text="📹 Paste Video URL or Upload File"
        fontSize={12}
        fill="#94a3b8"
        align="center"
        verticalAlign="middle"
      />
    </Group>
  );
};

interface CanvasProps {
  responsiveMode?: 'desktop' | 'tablet' | 'mobile';
}

export default function Canvas({ responsiveMode = 'desktop' }: CanvasProps) {
  const { 
    project, 
    currentPageId, 
    selectedElementIds, 
    selectElements, 
    clearSelection,
    updateElement,
    saveToHistory
  } = useEditorStore();

  const stageRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [tempText, setTempText] = useState('');
  const [showSnapGuides, setShowSnapGuides] = useState(false);

  const currentPage = project?.pages.find((p) => p.id === currentPageId);

  const handleStageMouseDown = (e: any) => {
    if (e.target === e.target.getStage() || e.target.name() === 'page-bg') {
      clearSelection();
      setEditingId(null);
    }
  };

  const handleElementSelect = (id: string, e: any) => {
    e.cancelBubble = true;
    const isShift = e.evt.shiftKey;
    selectElements([id], isShift ? 'toggle' : 'set');
  };

  const handleDragStart = () => {
    saveToHistory();
    setShowSnapGuides(true);
  };

  const handleDragMove = (id: string, e: any) => {
    if (!currentPage) return;
    const node = e.target;
    const x = node.x();
    const y = node.y();
    const width = node.width();
    const height = node.height();

    const snapThreshold = 10;
    let newX = x;
    let newY = y;

    // Snap to Page Horizontal Center
    const pageCenterX = currentPage.width / 2;
    const elCenterX = x + width / 2;
    if (Math.abs(elCenterX - pageCenterX) < snapThreshold) {
      newX = pageCenterX - width / 2;
    }

    // Snap to Page Vertical Center
    const pageCenterY = currentPage.height / 2;
    const elCenterY = y + height / 2;
    if (Math.abs(elCenterY - pageCenterY) < snapThreshold) {
      newY = pageCenterY - height / 2;
    }

    node.x(newX);
    node.y(newY);
  };

  const handleDragEnd = (id: string, e: any) => {
    setShowSnapGuides(false);
    updateElement(id, {
      x: e.target.x(),
      y: e.target.y(),
    });
  };

  const handleTransformStart = () => {
    saveToHistory();
  };

  const handleTransformEnd = (id: string, e: any) => {
    const node = e.target;
    const scaleX = node.scaleX();
    const scaleY = node.scaleY();

    node.scaleX(1);
    node.scaleY(1);

    updateElement(id, {
      x: node.x(),
      y: node.y(),
      width: Math.max(10, node.width() * scaleX),
      height: Math.max(10, node.height() * scaleY),
      rotation: node.rotation(),
    });
  };

  const handleTextDoubleClick = (el: VisualElement) => {
    setEditingId(el.id);
    setTempText(el.content?.text || '');
  };

  const handleInlineTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setTempText(e.target.value);
    if (editingId) {
      updateElement(editingId, {
        content: { text: e.target.value }
      });
    }
  };

  const handleInlineTextBlur = () => {
    setEditingId(null);
  };

  if (!currentPage) return null;

  // Calculate dynamic editor workspace scale factor
  let scale = 1;
  const margin = 40;
  if (responsiveMode === 'mobile') {
    scale = (375 - margin) / currentPage.width;
  } else if (responsiveMode === 'tablet') {
    scale = (768 - margin) / currentPage.width;
  }
  scale = Math.min(scale, 1);

  const editingElement = currentPage.elements.find((el) => el.id === editingId);

  return (
    <div 
      ref={containerRef}
      className="relative flex items-center justify-center bg-[#181819] border border-[#2d2d30] rounded-xl overflow-hidden shadow-inner transition-all duration-300"
      style={{
        width: currentPage.width * scale + 40,
        height: currentPage.height * scale + 40,
        padding: '20px',
      }}
    >
      <Stage
        ref={stageRef}
        width={currentPage.width * scale}
        height={currentPage.height * scale}
        scaleX={scale}
        scaleY={scale}
        onMouseDown={handleStageMouseDown}
        onTouchStart={handleStageMouseDown}
        className="bg-white shadow-lg relative"
      >
        <Layer>
          {/* Page Background */}
          <Rect
            name="page-bg"
            x={0}
            y={0}
            width={currentPage.width}
            height={currentPage.height}
            fill={currentPage.settings.background.type === 'color' ? currentPage.settings.background.color : '#ffffff'}
          />

          {/* Optional Page Center Guidelines */}
          {showSnapGuides && (
            <>
              {/* Horizontal Center Guide */}
              <Line
                points={[currentPage.width / 2, 0, currentPage.width / 2, currentPage.height]}
                stroke="#ff4f81"
                strokeWidth={0.5}
                dash={[4, 4]}
              />
              {/* Vertical Center Guide */}
              <Line
                points={[0, currentPage.height / 2, currentPage.width, currentPage.height / 2]}
                stroke="#ff4f81"
                strokeWidth={0.5}
                dash={[4, 4]}
              />
            </>
          )}

          {/* Render Page Elements */}
          {currentPage.elements.map((el) => {
            const isEditing = editingId === el.id;

            const elementProps = {
              id: el.id,
              x: el.x,
              y: el.y,
              width: el.width,
              height: el.height,
              rotation: el.rotation,
              opacity: el.opacity,
              draggable: !el.locked && !isEditing,
              onClick: (e: any) => handleElementSelect(el.id, e),
              onTap: (e: any) => handleElementSelect(el.id, e),
              onDragStart: handleDragStart,
              onDragMove: (e: any) => handleDragMove(el.id, e),
              onDragEnd: (e: any) => handleDragEnd(el.id, e),
              onTransformStart: handleTransformStart,
              onTransformEnd: (e: any) => handleTransformEnd(el.id, e),
            };

            if (isEditing) return null;

            // Render based on Element Type
            switch (el.type) {
              case 'text':
              case 'heading':
                return (
                  <Text
                    key={el.id}
                    {...elementProps}
                    text={el.content?.text || ''}
                    fontSize={el.style?.fontSize || 16}
                    fontFamily={el.style?.fontFamily || 'Arial'}
                    fill={el.style?.fill || '#000000'}
                    align={el.style?.align || 'left'}
                    fontStyle={`${el.style?.fontStyle || 'normal'} ${el.style?.fontWeight || 'normal'}`}
                    onDblClick={() => handleTextDoubleClick(el)}
                    onDblTap={() => handleTextDoubleClick(el)}
                  />
                );

              case 'image':
                return <CanvasImageLoader key={el.id} el={el} elementProps={elementProps} />;

              case 'rectangle':
                return (
                  <Rect
                    key={el.id}
                    {...elementProps}
                    fill={el.style?.fill || '#cccccc'}
                    stroke={el.style?.stroke || '#333333'}
                    strokeWidth={el.style?.strokeWidth || 0}
                    cornerRadius={el.style?.borderRadius || 0}
                  />
                );

              case 'circle':
                return (
                  <Circle
                    key={el.id}
                    {...elementProps}
                    x={el.x + el.width / 2}
                    y={el.y + el.height / 2}
                    radius={el.width / 2}
                    fill={el.style?.fill || '#e2e8f0'}
                    stroke={el.style?.stroke || '#94a3b8'}
                    strokeWidth={el.style?.strokeWidth || 0}
                  />
                );

              case 'button':
                return (
                  <Group key={el.id} {...elementProps}>
                    <Rect
                      x={0}
                      y={0}
                      width={el.width}
                      height={el.height}
                      fill={el.style?.fill || '#ff4f81'}
                      cornerRadius={el.style?.borderRadius || 8}
                    />
                    <Text
                      x={0}
                      y={0}
                      width={el.width}
                      height={el.height}
                      text={el.content?.text || 'Click'}
                      fontSize={el.style?.fontSize || 16}
                      fontFamily={el.style?.fontFamily || 'Outfit'}
                      fill={el.style?.textColor || '#ffffff'}
                      align="center"
                      verticalAlign="middle"
                    />
                  </Group>
                );

              case 'divider':
                return (
                  <Line
                    key={el.id}
                    {...elementProps}
                    points={[0, el.height / 2, el.width, el.height / 2]}
                    stroke={el.style?.fill || '#cbd5e1'}
                    strokeWidth={el.style?.strokeWidth || 2}
                  />
                );

              case 'video':
                return <CanvasVideoLoader key={el.id} el={el} elementProps={elementProps} />;

              case 'audio':
                return (
                  <Group key={el.id} {...elementProps}>
                    <Rect
                      x={0}
                      y={0}
                      width={el.width}
                      height={el.height}
                      fill="transparent"
                      stroke="#ff4f81"
                      strokeWidth={1}
                      dash={[4, 4]}
                      opacity={selectedElementIds.includes(el.id) ? 0.8 : 0.25}
                    />
                    <Text
                      x={0}
                      y={0}
                      width={el.width}
                      height={el.height}
                      text="🎵 Background Music"
                      fontSize={10}
                      fill="#ff4f81"
                      align="center"
                      verticalAlign="middle"
                      opacity={selectedElementIds.includes(el.id) ? 0.8 : 0.25}
                    />
                  </Group>
                );

              default:
                return (
                  <Rect
                    key={el.id}
                    {...elementProps}
                    fill="rgba(255, 79, 129, 0.1)"
                    stroke="#ff4f81"
                    strokeWidth={1}
                    dash={[2, 2]}
                  />
                );
            }
          })}

          {/* Dynamic visual transform selector */}
          <CanvasTransformer selectedElementIds={selectedElementIds} />
        </Layer>
      </Stage>

      {/* HTML TEXTAREA OVERLAY FOR INLINE DOUBLE-CLICK EDIT */}
      {editingId && editingElement && (
        <textarea
          autoFocus
          value={tempText}
          onChange={handleInlineTextChange}
          onBlur={handleInlineTextBlur}
          className="absolute z-50 bg-white border border-[#ff4f81] shadow-xl p-1 focus:outline-none resize-none overflow-hidden"
          style={{
            left: editingElement.x * scale + 20,
            top: editingElement.y * scale + 20,
            width: editingElement.width * scale,
            height: editingElement.height * scale,
            fontSize: `${(editingElement.style?.fontSize || 16) * scale}px`,
            fontFamily: editingElement.style?.fontFamily || 'Arial',
            color: editingElement.style?.fill || '#000000',
            textAlign: (editingElement.style?.align || 'left') as any,
            fontWeight: editingElement.style?.fontWeight || 'normal',
            fontStyle: editingElement.style?.fontStyle || 'normal',
            transform: `rotate(${editingElement.rotation || 0}deg)`,
            transformOrigin: 'top left',
            lineHeight: 1.2,
          }}
        />
      )}
    </div>
  );
}
