"use client";

import { useState } from "react";
import { nanoid } from "nanoid";
import { useStore } from "@/lib/store";
import { categoryColours } from "@/lib/categories";
import type { Person, Category, OrgType } from "@/types";

const VALID_ORG_TYPES = new Set([
  "Government", "University", "Think tank", "Private sector",
  "Not-for-profit", "International organisation", "Independent", "Other",
]);

const FORMATTING_PROMPT = `Format the following contacts as a JSON array. Each contact should be an object with these fields:
- name (string, required): Full name
- role (string): Job title
- org (string): Organisation name, or "Independent" if none
- orgDomain (string or null): Organisation's website domain, e.g. "openai.com"
- orgType (string): One of: Government, University, Think tank, Private sector, Not-for-profit, International organisation, Independent, Other
- bio (string): One or two sentence bio
- twitterHandle (string or null): X/Twitter handle without the @ sign
- linkedinUrl (string or null): Full LinkedIn profile URL
- category (string): One of: Advocacy, Capabilities research, Career support, Conceptual research, Empirical research, Forecasting, Funding, Governance, Newsletter, Podcast, Research support, Strategy, Training and education

If you're unsure of a field, set it to null or an empty string. For category, use "Governance" as the default if unsure.

Output ONLY the JSON array, no other text.

Here are the contacts:
[paste contacts here]`;

interface ParsedContact {
  name: string;
  role: string;
  org: string;
  orgDomain: string | null;
  orgType: OrgType;
  bio: string;
  twitterHandle: string | null;
  linkedinUrl: string | null;
  category: Category;
}

const VALID_CATEGORIES = new Set([
  "Advocacy", "Capabilities research", "Career support", "Conceptual research",
  "Empirical research", "Forecasting", "Funding", "Governance", "Newsletter",
  "Podcast", "Research support", "Strategy", "Training and education",
]);

interface ImportModalProps {
  open: boolean;
  onClose: () => void;
}

export default function ImportModal({ open, onClose }: ImportModalProps) {
  const [step, setStep] = useState<"prompt" | "paste" | "preview">("prompt");
  const [jsonText, setJsonText] = useState("");
  const [parsed, setParsed] = useState<ParsedContact[]>([]);
  const [error, setError] = useState("");
  const [importing, setImporting] = useState(false);
  const [imported, setImported] = useState(0);
  const [copied, setCopied] = useState(false);
  const addPerson = useStore((s) => s.addPerson);

  if (!open) return null;

  function handleCopyPrompt() {
    navigator.clipboard.writeText(FORMATTING_PROMPT);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleParse() {
    setError("");
    let text = jsonText.trim();
    // Strip markdown fences
    if (text.startsWith("```")) {
      text = text.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "");
    }
    // Try to find array
    const start = text.indexOf("[");
    const end = text.lastIndexOf("]");
    if (start !== -1 && end > start) {
      text = text.slice(start, end + 1);
    }

    try {
      const data = JSON.parse(text);
      if (!Array.isArray(data)) {
        setError("Expected a JSON array.");
        return;
      }

      const contacts: ParsedContact[] = data
        .filter((d: any) => d && d.name && typeof d.name === "string")
        .map((d: any) => ({
          name: d.name.trim(),
          role: (d.role || "").trim(),
          org: (d.org || "Independent").trim(),
          orgDomain: d.orgDomain || null,
          orgType: VALID_ORG_TYPES.has(d.orgType) ? d.orgType : "Other",
          bio: (d.bio || "").trim(),
          twitterHandle: d.twitterHandle || null,
          linkedinUrl: d.linkedinUrl || null,
          category: VALID_CATEGORIES.has(d.category) ? d.category : "Governance",
        }));

      if (contacts.length === 0) {
        setError("No valid contacts found. Each entry needs at least a 'name' field.");
        return;
      }

      setParsed(contacts);
      setStep("preview");
    } catch {
      setError("Invalid JSON. Make sure you copied the full output from the LLM.");
    }
  }

  async function handleImport() {
    setImporting(true);
    setImported(0);

    for (let i = 0; i < parsed.length; i++) {
      const c = parsed[i];
      const person: Person = {
        id: nanoid(),
        name: c.name,
        role: c.role,
        org: c.org,
        orgDomain: c.orgDomain,
        orgType: c.orgType,
        bio: c.bio,
        photoUrl: null,
        twitterHandle: c.twitterHandle,
        linkedinUrl: c.linkedinUrl,
        category: c.category,
        metContext: "",
        notes: "",
      };
      addPerson(person);
      setImported(i + 1);
      // Small delay to let React render and avoid blocking
      await new Promise((r) => setTimeout(r, 50));
    }

    setImporting(false);
    // Brief pause to show completion, then close
    setTimeout(() => {
      handleReset();
      onClose();
    }, 500);
  }

  function handleReset() {
    setStep("prompt");
    setJsonText("");
    setParsed([]);
    setError("");
    setImporting(false);
    setImported(0);
  }

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/60">
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl shadow-2xl w-[600px] max-h-[80vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border)]">
          <h2 className="text-lg font-bold">Import contacts</h2>
          <button
            onClick={() => { handleReset(); onClose(); }}
            className="text-[var(--muted)] hover:text-[var(--foreground)] text-lg cursor-pointer"
          >
            &times;
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {step === "prompt" && (
            <div className="flex flex-col gap-4">
              <p className="text-sm">
                Copy this prompt and paste it into ChatGPT, Claude, or another LLM along with your contacts (from email, LinkedIn, a spreadsheet, etc.).
              </p>
              <div className="bg-[var(--background)] border border-[var(--border)] rounded-lg p-3 text-xs font-mono whitespace-pre-wrap max-h-[300px] overflow-y-auto">
                {FORMATTING_PROMPT}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleCopyPrompt}
                  className="px-4 py-2 text-sm bg-[#6366f1] text-white rounded-lg hover:bg-[#5558e6] transition-colors cursor-pointer"
                >
                  {copied ? "Copied" : "Copy prompt"}
                </button>
                <button
                  onClick={() => setStep("paste")}
                  className="px-4 py-2 text-sm border border-[var(--border)] rounded-lg hover:bg-[var(--border)] transition-colors cursor-pointer"
                >
                  Next: paste JSON
                </button>
              </div>
            </div>
          )}

          {step === "paste" && (
            <div className="flex flex-col gap-4">
              <p className="text-sm">
                Paste the JSON array the LLM gave you.
              </p>
              <textarea
                value={jsonText}
                onChange={(e) => setJsonText(e.target.value)}
                placeholder='[{"name": "Helen Toner", "role": "Director", ...}]'
                rows={12}
                className="w-full bg-[var(--background)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm font-mono resize-none outline-none focus:border-[#6366f1] transition-colors"
              />
              {error && (
                <p className="text-sm text-red-400">{error}</p>
              )}
              <div className="flex gap-2">
                <button
                  onClick={() => setStep("prompt")}
                  className="px-4 py-2 text-sm border border-[var(--border)] rounded-lg hover:bg-[var(--border)] transition-colors cursor-pointer"
                >
                  Back
                </button>
                <button
                  onClick={handleParse}
                  disabled={!jsonText.trim()}
                  className="px-4 py-2 text-sm bg-[#6366f1] text-white rounded-lg hover:bg-[#5558e6] transition-colors cursor-pointer disabled:opacity-50"
                >
                  Preview
                </button>
              </div>
            </div>
          )}

          {step === "preview" && (
            <div className="flex flex-col gap-4">
              <p className="text-sm">
                {importing
                  ? `Importing... ${imported} / ${parsed.length}`
                  : `${parsed.length} contacts ready to import.`}
              </p>
              <div className="max-h-[350px] overflow-y-auto border border-[var(--border)] rounded-lg">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[var(--border)] bg-[var(--background)]">
                      <th className="text-left px-3 py-2 text-xs text-[var(--muted)]">Name</th>
                      <th className="text-left px-3 py-2 text-xs text-[var(--muted)]">Organisation</th>
                      <th className="text-left px-3 py-2 text-xs text-[var(--muted)]">Category</th>
                    </tr>
                  </thead>
                  <tbody>
                    {parsed.map((c, i) => (
                      <tr key={i} className="border-b border-[var(--border)]">
                        <td className="px-3 py-2 font-medium">{c.name}</td>
                        <td className="px-3 py-2 text-[var(--muted)]">{c.org}</td>
                        <td className="px-3 py-2">
                          <span
                            className="text-xs px-2 py-0.5 rounded-full"
                            style={{
                              background: `${categoryColours[c.category]}20`,
                              color: categoryColours[c.category],
                            }}
                          >
                            {c.category}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setStep("paste")}
                  disabled={importing}
                  className="px-4 py-2 text-sm border border-[var(--border)] rounded-lg hover:bg-[var(--border)] transition-colors cursor-pointer disabled:opacity-50"
                >
                  Back
                </button>
                <button
                  onClick={handleImport}
                  disabled={importing}
                  className="px-4 py-2 text-sm bg-[#6366f1] text-white rounded-lg hover:bg-[#5558e6] transition-colors cursor-pointer disabled:opacity-50"
                >
                  {importing ? `Importing ${imported}/${parsed.length}...` : `Import all ${parsed.length}`}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
