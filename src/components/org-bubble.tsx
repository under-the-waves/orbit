"use client";

import { useCallback, useRef, useState } from "react";
import type { OrgState, Person } from "@/types";
import { useStore, getOrgColour } from "@/lib/store";
import { bubbleRadius, arrangeInCircle } from "@/lib/geometry";
import PersonCard from "./person-card";

interface OrgBubbleProps {
  org: OrgState;
}

export default function OrgBubble({ org }: OrgBubbleProps) {
  const people = useStore((s) => s.people);
  const moveOrg = useStore((s) => s.moveOrg);
  const zoom = useStore((s) => s.transform.zoom);
  const isDragging = useRef(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const posStart = useRef({ x: 0, y: 0 });
  const [dragged, setDragged] = useState(false);

  const members = org.memberIds.map((id) => people[id]).filter(Boolean);
  const radius = bubbleRadius(members.length);
  const diameter = radius * 2;
  const positions = arrangeInCircle(members.length, radius);
  const colour = getOrgColour(org, people);
  const isIndependent = org.name === "Independent";

  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      // Don't start drag if clicking on a person card
      const target = e.target as HTMLElement;
      if (target.closest("[data-person-card]")) return;
      e.stopPropagation();
      isDragging.current = true;
      setDragged(false);
      dragStart.current = { x: e.clientX, y: e.clientY };
      posStart.current = { x: org.position.x, y: org.position.y };
    },
    [org.position]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!isDragging.current) return;
      setDragged(true);
      const dx = (e.clientX - dragStart.current.x) / zoom;
      const dy = (e.clientY - dragStart.current.y) / zoom;
      moveOrg(org.name, {
        x: posStart.current.x + dx,
        y: posStart.current.y + dy,
      });
    },
    [moveOrg, org.name, zoom]
  );

  const handlePointerUp = useCallback(() => {
    isDragging.current = false;
  }, []);

  const logoUrl = org.memberIds.length > 0 && people[org.memberIds[0]]?.orgDomain
    ? `https://logo.clearbit.com/${people[org.memberIds[0]].orgDomain}`
    : null;

  return (
    <div
      className="absolute cursor-grab active:cursor-grabbing"
      style={{
        left: org.position.x - radius,
        top: org.position.y - radius,
        width: diameter,
        height: diameter,
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
    >
      {/* Bubble circle */}
      <div
        className="absolute inset-0 rounded-full"
        style={{
          border: `2px ${isIndependent ? "dashed" : "solid"} ${colour}`,
          background: `${colour}08`,
        }}
      />

      {/* Org label + logo */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1">
        {logoUrl && (
          <img
            src={logoUrl}
            alt={org.name}
            className="w-6 h-6 rounded"
            onError={(e) => (e.currentTarget.style.display = "none")}
          />
        )}
        <span className="text-xs text-[var(--muted)] whitespace-nowrap">
          {org.name}
        </span>
      </div>

      {/* Person cards */}
      {members.map((person, i) => (
        <PersonCard
          key={person.id}
          person={person}
          defaultX={positions[i].x}
          defaultY={positions[i].y}
          bubbleRadius={radius}
          zoom={zoom}
        />
      ))}
    </div>
  );
}
