"use client";

import { useState, useEffect } from "react";
import { getApiKey, setApiKey } from "@/lib/store";

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
}

export default function SettingsModal({ open, onClose }: SettingsModalProps) {
  const [key, setKey] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (open) {
      setKey(getApiKey() || "");
      setSaved(false);
    }
  }, [open]);

  if (!open) return null;

  function handleSave() {
    setApiKey(key.trim());
    setSaved(true);
    setTimeout(() => onClose(), 600);
  }

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/60">
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl shadow-2xl w-[450px] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border)]">
          <h2 className="text-lg font-bold">Settings</h2>
          <button
            onClick={onClose}
            className="text-[var(--muted)] hover:text-[var(--foreground)] text-lg cursor-pointer"
          >
            &times;
          </button>
        </div>

        {/* Body */}
        <div className="p-5 flex flex-col gap-4">
          <div>
            <label className="text-sm font-medium mb-1.5 block">
              Anthropic API key
            </label>
            <p className="text-xs text-[var(--muted)] mb-2">
              Get yours at{" "}
              <a
                href="https://console.anthropic.com/settings/keys"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#6366f1] hover:underline"
              >
                console.anthropic.com
              </a>
              . Your key is stored only in this browser and never sent to our servers.
            </p>
            <input
              type="password"
              value={key}
              onChange={(e) => { setKey(e.target.value); setSaved(false); }}
              placeholder="sk-ant-..."
              className="w-full bg-[var(--background)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm font-mono outline-none focus:border-[#6366f1] transition-colors"
            />
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleSave}
              disabled={!key.trim()}
              className="px-4 py-2 text-sm bg-[#6366f1] text-white rounded-lg hover:bg-[#5558e6] transition-colors cursor-pointer disabled:opacity-50"
            >
              {saved ? "Saved" : "Save"}
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm border border-[var(--border)] rounded-lg hover:bg-[var(--border)] transition-colors cursor-pointer"
            >
              Cancel
            </button>
          </div>

          <div className="border-t border-[var(--border)] pt-4">
            <p className="text-xs text-[var(--muted)]">
              Orbit uses Claude with web search to look up people. Each search costs a small amount of API credits. Your data is stored locally in this browser -- nothing is sent to any server except the Anthropic API.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
