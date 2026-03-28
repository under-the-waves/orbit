"use client";

import { useState } from "react";
import { useStore, getApiKey } from "@/lib/store";
import Avatar from "./avatar";
import { categoryColours } from "@/lib/categories";

export default function Sidebar() {
  const selectedId = useStore((s) => s.selectedPersonId);
  const person = useStore((s) => (s.selectedPersonId ? s.people[s.selectedPersonId] : null));
  const selectPerson = useStore((s) => s.selectPerson);
  const updatePerson = useStore((s) => s.updatePerson);
  const deletePerson = useStore((s) => s.deletePerson);
  const [searchingPhoto, setSearchingPhoto] = useState(false);

  function handleFieldChange(field: string, value: string | null) {
    if (!selectedId) return;
    updatePerson(selectedId, { [field]: value });
  }

  if (!person) return null;

  return (
    <div className="fixed top-0 right-0 h-full w-80 bg-[var(--surface)] border-l border-[var(--border)] z-10 flex flex-col overflow-y-auto">
      {/* Close button */}
      <button
        onClick={() => selectPerson(null)}
        className="absolute top-3 right-3 text-[var(--muted)] hover:text-[var(--foreground)] text-lg cursor-pointer"
      >
        &times;
      </button>

      <div className="p-6 flex flex-col gap-4">
        {/* Photo */}
        <div className="flex justify-center">
          <div
            className="rounded-full p-[3px] cursor-pointer group relative"
            style={{ background: categoryColours[person.category] }}
          >
            <Avatar src={person.photoUrl} name={person.name} size={96} />
          </div>
        </div>

        {/* Find photo button */}
        <button
          onClick={async () => {
            if (!selectedId || !person || searchingPhoto) return;
            setSearchingPhoto(true);
            try {
              const res = await fetch("/api/photo-search", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  name: person.name,
                  org: person.org,
                  twitterHandle: person.twitterHandle,
                  apiKey: getApiKey(),
                }),
              });
              const data = await res.json();
              if (data.photoUrl) {
                updatePerson(selectedId, { photoUrl: data.photoUrl });
              }
            } catch (err) {
              console.error("Photo search failed:", err);
            } finally {
              setSearchingPhoto(false);
            }
          }}
          disabled={searchingPhoto}
          className="w-full py-1.5 text-xs border border-[var(--border)] rounded-lg hover:bg-[var(--border)] transition-colors cursor-pointer disabled:opacity-50 flex items-center justify-center gap-1.5"
        >
          {searchingPhoto ? (
            <>
              <div className="w-3 h-3 border-2 border-[var(--muted)] border-t-transparent rounded-full animate-spin" />
              Searching...
            </>
          ) : (
            "Find photo"
          )}
        </button>

        {/* Photo URL */}
        <div>
          <label className="text-xs text-[var(--muted)] mb-1 block">
            Photo URL
          </label>
          <input
            type="text"
            value={person.photoUrl || ""}
            onChange={(e) => handleFieldChange("photoUrl", e.target.value || null)}
            placeholder="Paste image URL..."
            className="w-full bg-[var(--background)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm outline-none focus:border-[#6366f1] transition-colors"
          />
        </div>

        {/* Name, role, org */}
        <div className="flex flex-col gap-1.5">
          <input
            type="text"
            value={person.name}
            onChange={(e) => handleFieldChange("name", e.target.value)}
            className="text-lg font-bold text-center bg-transparent outline-none border-b border-transparent hover:border-[var(--border)] focus:border-[#6366f1] transition-colors w-full"
          />
          <input
            type="text"
            value={person.role}
            onChange={(e) => handleFieldChange("role", e.target.value)}
            placeholder="Role / title"
            className="text-sm text-[var(--muted)] text-center bg-transparent outline-none border-b border-transparent hover:border-[var(--border)] focus:border-[#6366f1] transition-colors w-full"
          />
          <input
            type="text"
            value={person.org}
            onChange={(e) => handleFieldChange("org", e.target.value)}
            placeholder="Organisation"
            className="text-sm text-[var(--muted)] text-center bg-transparent outline-none border-b border-transparent hover:border-[var(--border)] focus:border-[#6366f1] transition-colors w-full"
          />
        </div>

        {/* Badges */}
        <div className="flex justify-center gap-2 flex-wrap">
          <span
            className="text-xs px-2 py-1 rounded-full"
            style={{
              background: `${categoryColours[person.category]}20`,
              color: categoryColours[person.category],
            }}
          >
            {person.category}
          </span>
          {person.orgType && (
            <span className="text-xs px-2 py-1 rounded-full bg-[var(--border)] text-[var(--muted)]">
              {person.orgType}
            </span>
          )}
        </div>

        {/* Social links */}
        <div className="flex justify-center gap-3">
          {person.twitterHandle && (
            <a
              href={`https://x.com/${person.twitterHandle}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
            >
              <span className="flex items-center gap-1">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
                @{person.twitterHandle}
              </span>
            </a>
          )}
          {person.linkedinUrl && (
            <a
              href={person.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
            >
              <span className="flex items-center gap-1">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                </svg>
                LinkedIn
              </span>
            </a>
          )}
        </div>
        {(!person.twitterHandle && !person.linkedinUrl) && (
          <div className="text-center text-xs text-[var(--muted)]">No social profiles</div>
        )}

        {/* Social edits */}
        <div className="flex gap-2">
          <div className="flex-1">
            <label className="text-xs text-[var(--muted)] mb-1 block">X handle</label>
            <input
              type="text"
              value={person.twitterHandle || ""}
              onChange={(e) => handleFieldChange("twitterHandle", e.target.value || null)}
              placeholder="handle"
              className="w-full bg-[var(--background)] border border-[var(--border)] rounded-lg px-2 py-1.5 text-sm outline-none focus:border-[#6366f1] transition-colors"
            />
          </div>
          <div className="flex-1">
            <label className="text-xs text-[var(--muted)] mb-1 block">LinkedIn URL</label>
            <input
              type="text"
              value={person.linkedinUrl || ""}
              onChange={(e) => handleFieldChange("linkedinUrl", e.target.value || null)}
              placeholder="https://linkedin.com/in/..."
              className="w-full bg-[var(--background)] border border-[var(--border)] rounded-lg px-2 py-1.5 text-sm outline-none focus:border-[#6366f1] transition-colors"
            />
          </div>
        </div>

        {/* Bio */}
        {person.bio && (
          <p className="text-sm leading-relaxed">{person.bio}</p>
        )}

        {/* Where / when we met */}
        <div>
          <label className="text-xs text-[var(--muted)] mb-1 block">
            Where / when we met
          </label>
          <textarea
            value={person.metContext}
            onChange={(e) => handleFieldChange("metContext", e.target.value)}
            rows={3}
            className="w-full bg-[var(--background)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm resize-none outline-none focus:border-[#6366f1] transition-colors"
          />
        </div>

        {/* Notes */}
        <div>
          <label className="text-xs text-[var(--muted)] mb-1 block">
            Notes
          </label>
          <textarea
            value={person.notes}
            onChange={(e) => handleFieldChange("notes", e.target.value)}
            rows={5}
            className="w-full bg-[var(--background)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm resize-none outline-none focus:border-[#6366f1] transition-colors"
          />
        </div>

        {/* Delete */}
        <button
          onClick={() => {
            if (selectedId) deletePerson(selectedId);
          }}
          className="mt-2 w-full py-2 text-sm text-red-400 border border-red-400/30 rounded-lg hover:bg-red-400/10 transition-colors cursor-pointer"
        >
          Remove from network
        </button>
      </div>
    </div>
  );
}
