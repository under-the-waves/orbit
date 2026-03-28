"use client";

import { useState, useMemo } from "react";
import { useStore } from "@/lib/store";
import { categoryColours } from "@/lib/categories";
import Avatar from "./avatar";
import type { Person } from "@/types";

export default function TableView() {
  const people = useStore((s) => s.people);
  const selectPerson = useStore((s) => s.selectPerson);
  const [sortKey, setSortKey] = useState<keyof Person>("name");
  const [sortAsc, setSortAsc] = useState(true);
  const [filter, setFilter] = useState("");

  const rows = useMemo(() => {
    let list = Object.values(people);

    if (filter) {
      const q = filter.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.org.toLowerCase().includes(q) ||
          p.role.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          (p.orgType || "").toLowerCase().includes(q)
      );
    }

    list.sort((a, b) => {
      const aVal = (a[sortKey] || "").toString().toLowerCase();
      const bVal = (b[sortKey] || "").toString().toLowerCase();
      return sortAsc ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
    });

    return list;
  }, [people, sortKey, sortAsc, filter]);

  function handleSort(key: keyof Person) {
    if (sortKey === key) {
      setSortAsc(!sortAsc);
    } else {
      setSortKey(key);
      setSortAsc(true);
    }
  }

  function SortIcon({ col }: { col: keyof Person }) {
    if (sortKey !== col) return null;
    return <span className="ml-1">{sortAsc ? "\u25B2" : "\u25BC"}</span>;
  }

  const headerClass =
    "text-left text-xs text-[var(--muted)] font-medium px-3 py-2 cursor-pointer hover:text-[var(--foreground)] select-none";

  return (
    <div className="absolute inset-0 overflow-auto bg-[var(--background)] p-6 pt-16">
      {/* Filter */}
      <div className="mb-4 max-w-md">
        <input
          type="text"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Filter contacts..."
          className="bg-[var(--surface)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm text-[var(--foreground)] placeholder:text-[var(--muted)] w-full outline-none focus:border-[#6366f1] transition-colors"
        />
      </div>

      {/* Count */}
      <div className="mb-3 text-xs text-[var(--muted)]">
        {rows.length} contact{rows.length !== 1 ? "s" : ""}
      </div>

      {/* Table */}
      <table className="w-full border-collapse">
        <thead>
          <tr className="border-b border-[var(--border)]">
            <th className={headerClass} style={{ width: 50 }}></th>
            <th className={headerClass} onClick={() => handleSort("name")}>
              Name<SortIcon col="name" />
            </th>
            <th className={headerClass} onClick={() => handleSort("role")}>
              Role<SortIcon col="role" />
            </th>
            <th className={headerClass} onClick={() => handleSort("org")}>
              Organisation<SortIcon col="org" />
            </th>
            <th className={headerClass} onClick={() => handleSort("orgType")}>
              Org type<SortIcon col="orgType" />
            </th>
            <th className={headerClass} onClick={() => handleSort("category")}>
              AI safety category<SortIcon col="category" />
            </th>
            <th className={headerClass} onClick={() => handleSort("metContext")}>
              Met<SortIcon col="metContext" />
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((p) => (
            <tr
              key={p.id}
              onClick={() => selectPerson(p.id)}
              className="border-b border-[var(--border)] hover:bg-[var(--surface)] cursor-pointer transition-colors"
            >
              <td className="px-3 py-2">
                <Avatar src={p.photoUrl} name={p.name} size={32} />
              </td>
              <td className="px-3 py-2 text-sm font-medium">{p.name}</td>
              <td className="px-3 py-2 text-sm text-[var(--muted)]">{p.role}</td>
              <td className="px-3 py-2 text-sm text-[var(--muted)]">{p.org}</td>
              <td className="px-3 py-2 text-sm text-[var(--muted)]">{p.orgType || "\u2014"}</td>
              <td className="px-3 py-2">
                <span
                  className="text-xs px-2 py-0.5 rounded-full"
                  style={{
                    background: `${categoryColours[p.category]}20`,
                    color: categoryColours[p.category],
                  }}
                >
                  {p.category}
                </span>
              </td>
              <td className="px-3 py-2 text-sm text-[var(--muted)] max-w-[200px] truncate">
                {p.metContext || "\u2014"}
              </td>
            </tr>
          ))}
          {rows.length === 0 && (
            <tr>
              <td colSpan={7} className="px-3 py-8 text-center text-sm text-[var(--muted)]">
                {filter ? "No contacts match your filter." : "No contacts yet."}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
