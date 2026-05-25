import React, { useRef } from 'react';

interface PaneResizerProps {
  onResize: (delta: number) => void;
}

export const PaneResizer: React.FC<PaneResizerProps> = ({ onResize }) => {
  const dragging = useRef(false);

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    dragging.current = true;
    document.body.style.cursor = 'col-resize';
    const startX = e.clientX;
    const handleMouseMove = (moveEvent: MouseEvent) => {
      if (!dragging.current) return;
      const delta = moveEvent.clientX - startX;
      onResize(delta);
    };
    const handleMouseUp = () => {
      dragging.current = false;
      document.body.style.cursor = '';
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  return (
    <div
      style={{
        width: '6px',
        cursor: 'col-resize',
        background: '#e5e5e5',
        position: 'absolute',
        top: 0,
        bottom: 0,
        right: '-3px',
        zIndex: 2,
      }}
      onMouseDown={handleMouseDown}
      aria-label="Resize panes"
    />
  );
};
