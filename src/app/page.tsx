"use client";

import { useEffect, useState } from "react";
import { useStore, getApiKey } from "@/lib/store";
import Canvas from "@/components/canvas";
import SearchInput from "@/components/search-input";
import Sidebar from "@/components/sidebar";
import OrgBubble from "@/components/org-bubble";
import CategoryZones from "@/components/category-zones";
import TableView from "@/components/table-view";
import ViewToggle from "@/components/view-toggle";
import ImportModal from "@/components/import-modal";
import SettingsModal from "@/components/settings-modal";

export default function Home() {
  const orgs = useStore((s) => s.orgs);
  const loadState = useStore((s) => s.loadState);
  const viewMode = useStore((s) => s.viewMode);
  const [importOpen, setImportOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    loadState();
    // Show settings on first visit if no API key
    if (!getApiKey()) {
      setSettingsOpen(true);
    }
  }, [loadState]);

  return (
    <main className="h-screen w-screen relative">
      <SearchInput />
      <ViewToggle
        onImport={() => setImportOpen(true)}
        onSettings={() => setSettingsOpen(true)}
      />

      {viewMode === "canvas" ? (
        <Canvas>
          <CategoryZones />
          {Object.values(orgs).map((org) => (
            <OrgBubble key={org.name} org={org} />
          ))}
        </Canvas>
      ) : (
        <TableView />
      )}

      <Sidebar />
      <ImportModal open={importOpen} onClose={() => setImportOpen(false)} />
      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </main>
  );
}
