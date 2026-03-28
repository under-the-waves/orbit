"use client";

import { useStore } from "@/lib/store";
import type { ViewMode } from "@/lib/store";

interface ViewToggleProps {
  onImport: () => void;
  onSettings: () => void;
}

export default function ViewToggle({ onImport, onSettings }: ViewToggleProps) {
  const viewMode = useStore((s) => s.viewMode);
  const setViewMode = useStore((s) => s.setViewMode);

  const btn = (mode: ViewMode, label: string) => (
    <button
      onClick={() => setViewMode(mode)}
      className={`px-3 py-1.5 text-xs transition-colors cursor-pointer ${
        viewMode === mode
          ? "bg-[var(--foreground)] text-[var(--background)]"
          : "text-[var(--muted)] hover:text-[var(--foreground)]"
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="fixed top-4 right-4 z-10 flex gap-2">
      <button
        onClick={onSettings}
        className="px-3 py-1.5 text-xs bg-[var(--surface)] border border-[var(--border)] rounded-lg text-[var(--muted)] hover:text-[var(--foreground)] transition-colors cursor-pointer"
      >
        Settings
      </button>
      <button
        onClick={onImport}
        className="px-3 py-1.5 text-xs bg-[var(--surface)] border border-[var(--border)] rounded-lg text-[var(--muted)] hover:text-[var(--foreground)] transition-colors cursor-pointer"
      >
        Import
      </button>
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-lg overflow-hidden flex">
        {btn("canvas", "Canvas")}
        {btn("table", "Table")}
      </div>
    </div>
  );
}
