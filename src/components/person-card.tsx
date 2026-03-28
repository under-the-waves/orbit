"use client";

import type { Person } from "@/types";
import { categoryColours } from "@/lib/categories";
import { useStore } from "@/lib/store";
import Avatar from "./avatar";

interface PersonCardProps {
  person: Person;
  style?: React.CSSProperties;
}

export default function PersonCard({ person, style }: PersonCardProps) {
  const selectPerson = useStore((s) => s.selectPerson);

  return (
    <div
      data-person-card="true"
      className="absolute flex flex-col items-center gap-1 cursor-pointer hover:scale-105 transition-transform"
      style={{
        ...style,
        transform: `translate(-50%, -50%) ${style?.transform || ""}`,
      }}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        e.stopPropagation();
        selectPerson(person.id);
      }}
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
