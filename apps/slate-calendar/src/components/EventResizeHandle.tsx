import React, { useRef } from 'react';

interface EventResizeHandleProps {
  eventId: string;
  pixelsPerHour: number;
  disabled?: boolean;
  onResize: (eventId: string, deltaMinutes: number) => void;
}

export const EventResizeHandle: React.FC<EventResizeHandleProps> = ({
  eventId,
  pixelsPerHour,
  disabled = false,
  onResize,
}) => {
  const pointerStart = useRef<{ pointerId: number; y: number } | null>(null);

  const finishResize = (event: React.PointerEvent<HTMLButtonElement>) => {
    const start = pointerStart.current;
    if (!start || start.pointerId !== event.pointerId) return;
    pointerStart.current = null;
    const deltaMinutes = Math.round(((event.clientY - start.y) / pixelsPerHour * 60) / 15) * 15;
    if (deltaMinutes !== 0) onResize(eventId, deltaMinutes);
  };

  return (
    <button
      type="button"
      data-event-resize-handle
      aria-label="Resize event duration"
      title="Drag to change duration; use arrow keys for 15-minute steps"
      disabled={disabled}
      onClick={(event) => event.stopPropagation()}
      onPointerDown={(event) => {
        event.preventDefault();
        event.stopPropagation();
        pointerStart.current = { pointerId: event.pointerId, y: event.clientY };
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerUp={finishResize}
      onPointerCancel={() => { pointerStart.current = null; }}
      onKeyDown={(event) => {
        if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
        event.preventDefault();
        event.stopPropagation();
        onResize(eventId, event.key === 'ArrowDown' ? 15 : -15);
      }}
      className="absolute bottom-0 left-1/2 z-20 h-2.5 w-10 -translate-x-1/2 cursor-ns-resize rounded-full bg-slate-400/70 hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600 disabled:hidden"
    />
  );
};
