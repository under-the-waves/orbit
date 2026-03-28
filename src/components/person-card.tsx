"use client";

import { useCallback, useRef } from "react";
import type { Person } from "@/types";
import { categoryColours } from "@/lib/categories";
import { useStore } from "@/lib/store";
import Avatar from "./avatar";

interface PersonCardProps {
  person: Person;
  /** Default position from circular layout (relative to bubble centre) */
  defaultX: number;
  defaultY: number;
  /** Bubble radius, used to position within the bubble div */
  bubbleRadius: number;
  zoom: number;
}

export default function PersonCard({
  person,
  defaultX,
  defaultY,
  bubbleRadius: bRadius,
  zoom,
}: PersonCardProps) {
  const selectPerson = useStore((s) => s.selectPerson);
  const updatePerson = useStore((s) => s.updatePerson);
  const isDragging = useRef(false);
  const hasMoved = useRef(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const posStart = useRef({ x: 0, y: 0 });

  const x = person.offsetX ?? defaultX;
  const y = person.offsetY ?? defaultY;

  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      e.stopPropagation();
      isDragging.current = true;
      hasMoved.current = false;
      dragStart.current = { x: e.clientX, y: e.clientY };
      posStart.current = { x, y };
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    },
    [x, y]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!isDragging.current) return;
      const dx = (e.clientX - dragStart.current.x) / zoom;
      const dy = (e.clientY - dragStart.current.y) / zoom;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
        hasMoved.current = true;
      }
      updatePerson(person.id, {
        offsetX: posStart.current.x + dx,
        offsetY: posStart.current.y + dy,
      });
    },
    [person.id, updatePerson, zoom]
  );

  const handlePointerUp = useCallback(
    (e: React.PointerEvent) => {
      isDragging.current = false;
      if (!hasMoved.current) {
        selectPerson(person.id);
      }
    },
    [person.id, selectPerson]
  );

  return (
    <div
      data-person-card="true"
      className="absolute flex flex-col items-center gap-1 cursor-grab active:cursor-grabbing hover:scale-105 transition-transform"
      style={{
        left: bRadius + x,
        top: bRadius + y,
        transform: "translate(-50%, -50%)",
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
    >
      <div
        className="rounded-full p-[2px]"
        style={{ background: categoryColours[person.category] }}
      >
        <Avatar src={person.photoUrl} name={person.name} size={50} />
      </div>
      <span className="text-xs font-bold text-center whitespace-nowrap max-w-[90px] truncate">
        {person.name}
      </span>
      <span className="text-[10px] text-[var(--muted)] text-center whitespace-nowrap max-w-[90px] truncate">
        {person.role}
      </span>
    </div>
  );
}
