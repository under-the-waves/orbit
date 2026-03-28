"use client";

import { useState, useMemo } from "react";
import { nanoid } from "nanoid";
import { useStore, getApiKey } from "@/lib/store";
import { categoryColours } from "@/lib/categories";
import Avatar from "./avatar";
import type { Person, Category, OrgType } from "@/types";

interface SearchResult {
  name: string;
  role: string;
  org: string;
  orgDomain: string | null;
  orgType: OrgType;
  bio: string;
  photoUrl: string | null;
  twitterHandle: string | null;
  linkedinUrl: string | null;
  category: Category;
}

const ALL_ORG_TYPES: OrgType[] = [
  "Government",
  "University",
  "Think tank",
  "Private sector",
  "Not-for-profit",
  "International organisation",
  "Independent",
  "Other",
];

const ALL_CATEGORIES: Category[] = [
  "Advocacy",
  "Capabilities research",
  "Career support",
  "Conceptual research",
  "Empirical research",
  "Forecasting",
  "Funding",
  "Governance",
  "Newsletter",
  "Podcast",
  "Research support",
  "Strategy",
  "Training and education",
];

export default function SearchInput() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SearchResult[] | null>(null);
  const [showManual, setShowManual] = useState(false);
  const [manual, setManual] = useState({
    name: "",
    role: "",
    org: "",
    orgDomain: "",
    orgType: "Other" as OrgType,
    bio: "",
    category: "Governance" as Category,
  });
  const addPerson = useStore((s) => s.addPerson);
  const people = useStore((s) => s.people);
  const selectPerson = useStore((s) => s.selectPerson);

  // Live filter of existing contacts
  const existingMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    return Object.values(people)
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.org.toLowerCase().includes(q) ||
          p.role.toLowerCase().includes(q)
      )
      .slice(0, 5);
  }, [query, people]);

  const showExisting = query.trim().length >= 2 && results === null && !showManual && !loading;

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const name = query.trim();
    if (!name || loading) return;

    setLoading(true);
    setResults(null);
    setShowManual(false);
    try {
      const res = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: name, apiKey: getApiKey() }),
      });
      const data = await res.json();
      if (data.error) {
        console.error("Search failed:", data.error);
        setResults([]);
        return;
      }
      setResults(data.results || []);
    } catch (err) {
      console.error("Search failed:", err);
      setResults([]);
    } finally {
      setLoading(false);
    }
  }

  function selectResult(r: SearchResult) {
    const person: Person = {
      id: nanoid(),
      name: r.name || query,
      role: r.role || "",
      org: r.org || "Independent",
      orgDomain: r.orgDomain || null,
      orgType: r.orgType || "Other",
      bio: r.bio || "",
      photoUrl: r.photoUrl || null,
      twitterHandle: r.twitterHandle || null,
      linkedinUrl: r.linkedinUrl || null,
      category: r.category || "Governance",
      metContext: "",
      notes: "",
    };
    addPerson(person);
    setQuery("");
    setResults(null);
    setShowManual(false);
  }

  function handleManualSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!manual.name.trim()) return;
    const person: Person = {
      id: nanoid(),
      name: manual.name.trim(),
      role: manual.role.trim(),
      org: manual.org.trim() || "Independent",
      orgDomain: manual.orgDomain.trim() || null,
      orgType: manual.orgType,
      bio: manual.bio.trim(),
      photoUrl: null,
      twitterHandle: null,
      linkedinUrl: null,
      category: manual.category,
      metContext: "",
      notes: "",
    };
    addPerson(person);
    setQuery("");
    setResults(null);
    setShowManual(false);
    setManual({ name: "", role: "", org: "", orgDomain: "", orgType: "Other", bio: "", category: "Governance" });
  }

  function handleClose() {
    setResults(null);
    setShowManual(false);
    setQuery("");
  }

  return (
    <div className="fixed top-4 left-4 z-10 w-80">
      {/* Search input */}
      <form onSubmit={handleSearch}>
        <div className="relative">
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              // Reset web results when typing
              if (results !== null) setResults(null);
              if (showManual) setShowManual(false);
            }}
            placeholder="Search contacts or add new..."
            disabled={loading}
            className="bg-[var(--surface)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm text-[var(--foreground)] placeholder:text-[var(--muted)] w-full outline-none focus:border-[#6366f1] transition-colors disabled:opacity-50"
          />
          {loading && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              <div className="w-4 h-4 border-2 border-[var(--muted)] border-t-transparent rounded-full animate-spin" />
            </div>
          )}
        </div>
      </form>

      {/* Live existing contact matches */}
      {showExisting && existingMatches.length > 0 && (
        <div className="mt-1 bg-[var(--surface)] border border-[var(--border)] rounded-lg overflow-hidden shadow-xl">
          <div className="px-3 py-1.5 text-[10px] uppercase tracking-wider text-[var(--muted)] border-b border-[var(--border)]">
            Existing contacts
          </div>
          {existingMatches.map((p) => (
            <button
              key={p.id}
              onClick={() => {
                selectPerson(p.id);
                setQuery("");
              }}
              className="w-full text-left px-3 py-2 hover:bg-[var(--border)] transition-colors cursor-pointer flex items-center gap-2"
            >
              <Avatar src={p.photoUrl} name={p.name} size={24} />
              <div className="min-w-0">
                <div className="text-sm font-medium truncate">{p.name}</div>
                <div className="text-xs text-[var(--muted)] truncate">
                  {p.role}{p.org ? ` · ${p.org}` : ""}
                </div>
              </div>
            </button>
          ))}
          <div className="px-3 py-1.5 text-[10px] text-[var(--muted)] border-t border-[var(--border)]">
            Press Enter to search the web for new contacts
          </div>
        </div>
      )}

      {/* Web search results dropdown */}
      {results !== null && !showManual && (
        <div className="mt-1 bg-[var(--surface)] border border-[var(--border)] rounded-lg overflow-hidden shadow-xl">
          <div className="px-3 py-1.5 text-[10px] uppercase tracking-wider text-[var(--muted)] border-b border-[var(--border)]">
            Web results
          </div>
          {results.length === 0 && (
            <div className="px-3 py-3 text-sm text-[var(--muted)]">
              No results found.
            </div>
          )}
          {results.map((r, i) => (
            <button
              key={i}
              onClick={() => selectResult(r)}
              className="w-full text-left px-3 py-3 hover:bg-[var(--border)] transition-colors cursor-pointer border-b border-[var(--border)] last:border-b-0"
            >
              <div className="flex items-center gap-2">
                <div
                  className="w-2 h-2 rounded-full flex-shrink-0"
                  style={{ background: categoryColours[r.category] || "#6366f1" }}
                />
                <div className="min-w-0">
                  <div className="text-sm font-bold truncate">{r.name}</div>
                  <div className="text-xs text-[var(--muted)] truncate">
                    {r.role}{r.org ? ` · ${r.org}` : ""}
                  </div>
                </div>
              </div>
            </button>
          ))}

          {/* Manual entry option */}
          <button
            onClick={() => {
              setShowManual(true);
              setManual((m) => ({ ...m, name: query }));
            }}
            className="w-full text-left px-3 py-3 hover:bg-[var(--border)] transition-colors cursor-pointer text-sm text-[var(--muted)] border-t border-[var(--border)]"
          >
            + Add manually
          </button>

          {/* Close */}
          <button
            onClick={handleClose}
            className="w-full text-left px-3 py-2 hover:bg-[var(--border)] transition-colors cursor-pointer text-xs text-[var(--muted)]"
          >
            Cancel
          </button>
        </div>
      )}

      {/* Manual entry form */}
      {showManual && (
        <form
          onSubmit={handleManualSubmit}
          className="mt-1 bg-[var(--surface)] border border-[var(--border)] rounded-lg shadow-xl p-3 flex flex-col gap-2"
        >
          <input
            type="text"
            value={manual.name}
            onChange={(e) => setManual((m) => ({ ...m, name: e.target.value }))}
            placeholder="Full name *"
            className="bg-[var(--background)] border border-[var(--border)] rounded px-2 py-1.5 text-sm outline-none focus:border-[#6366f1]"
          />
          <input
            type="text"
            value={manual.role}
            onChange={(e) => setManual((m) => ({ ...m, role: e.target.value }))}
            placeholder="Role / title"
            className="bg-[var(--background)] border border-[var(--border)] rounded px-2 py-1.5 text-sm outline-none focus:border-[#6366f1]"
          />
          <input
            type="text"
            value={manual.org}
            onChange={(e) => setManual((m) => ({ ...m, org: e.target.value }))}
            placeholder="Organisation"
            className="bg-[var(--background)] border border-[var(--border)] rounded px-2 py-1.5 text-sm outline-none focus:border-[#6366f1]"
          />
          <input
            type="text"
            value={manual.orgDomain}
            onChange={(e) => setManual((m) => ({ ...m, orgDomain: e.target.value }))}
            placeholder="Org domain (e.g. openai.com)"
            className="bg-[var(--background)] border border-[var(--border)] rounded px-2 py-1.5 text-sm outline-none focus:border-[#6366f1]"
          />
          <select
            value={manual.orgType}
            onChange={(e) => setManual((m) => ({ ...m, orgType: e.target.value as OrgType }))}
            className="bg-[var(--background)] border border-[var(--border)] rounded px-2 py-1.5 text-sm outline-none focus:border-[#6366f1]"
          >
            {ALL_ORG_TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
          <textarea
            value={manual.bio}
            onChange={(e) => setManual((m) => ({ ...m, bio: e.target.value }))}
            placeholder="Short bio"
            rows={2}
            className="bg-[var(--background)] border border-[var(--border)] rounded px-2 py-1.5 text-sm outline-none focus:border-[#6366f1] resize-none"
          />
          <select
            value={manual.category}
            onChange={(e) => setManual((m) => ({ ...m, category: e.target.value as Category }))}
            className="bg-[var(--background)] border border-[var(--border)] rounded px-2 py-1.5 text-sm outline-none focus:border-[#6366f1]"
          >
            {ALL_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <div className="flex gap-2">
            <button
              type="submit"
              className="flex-1 py-1.5 text-sm bg-[#6366f1] text-white rounded hover:bg-[#5558e6] transition-colors cursor-pointer"
            >
              Add
            </button>
            <button
              type="button"
              onClick={handleClose}
              className="flex-1 py-1.5 text-sm border border-[var(--border)] rounded hover:bg-[var(--border)] transition-colors cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
