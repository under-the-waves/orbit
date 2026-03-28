"use client";

import { useCallback, useRef } from "react";
import { useStore } from "@/lib/store";

export default function Canvas({ children }: { children: React.ReactNode }) {
  const transform = useStore((s) => s.transform);
  const setTransform = useStore((s) => s.setTransform);
  const isPanning = useRef(false);
  const panStart = useRef({ x: 0, y: 0 });
  const panOrigin = useRef({ x: 0, y: 0 });

  const handleWheel = useCallback(
    (e: React.WheelEvent) => {
      e.preventDefault();
      const { panX, panY, zoom } = transform;
      const delta = e.deltaY > 0 ? 0.9 : 1.1;
      const newZoom = Math.min(3, Math.max(0.1, zoom * delta));
      const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
      const cursorX = e.clientX - rect.left;
      const cursorY = e.clientY - rect.top;
      setTransform({
        zoom: newZoom,
        panX: cursorX - (cursorX - panX) * (newZoom / zoom),
        panY: cursorY - (cursorY - panY) * (newZoom / zoom),
      });
    },
    [transform, setTransform]
  );

  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      if (e.target !== e.currentTarget && !(e.target as HTMLElement).dataset.canvas) return;
      isPanning.current = true;
      panStart.current = { x: e.clientX, y: e.clientY };
      panOrigin.current = { x: transform.panX, y: transform.panY };
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    },
    [transform.panX, transform.panY]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!isPanning.current) return;
      const dx = e.clientX - panStart.current.x;
      const dy = e.clientY - panStart.current.y;
      setTransform({
        panX: panOrigin.current.x + dx,
        panY: panOrigin.current.y + dy,
      });
    },
    [setTransform]
  );

  const handlePointerUp = useCallback(() => {
    isPanning.current = false;
  }, []);

  return (
    <div
      className="absolute inset-0 overflow-hidden cursor-grab active:cursor-grabbing"
      onWheel={handleWheel}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      data-canvas="true"
    >
      <div
        data-canvas="true"
        style={{
          transform: `translate(${transform.panX}px, ${transform.panY}px) scale(${transform.zoom})`,
          transformOrigin: "0 0",
          position: "absolute",
          top: 0,
          left: 0,
        }}
      >
        {children}
      </div>
    </div>
  );
}
