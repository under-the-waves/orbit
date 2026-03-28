import { create } from "zustand";
import type { Person, OrgState, CanvasTransform, Category } from "@/types";
import { viewportCentre, bubbleRadius, findNonOverlappingPosition } from "./geometry";
import { categoryColours } from "./categories";
import { getZoneCentre } from "@/components/category-zones";

export type ViewMode = "canvas" | "table";

const STORAGE_KEY = "orbit-network";

interface OrbitStore {
  people: Record<string, Person>;
  orgs: Record<string, OrgState>;
  transform: CanvasTransform;
  selectedPersonId: string | null;
  loading: boolean;
  viewMode: ViewMode;

  setViewMode: (mode: ViewMode) => void;
  setTransform: (t: Partial<CanvasTransform>) => void;
  selectPerson: (id: string | null) => void;
  addPerson: (person: Person) => void;
  updatePerson: (id: string, updates: Partial<Person>) => void;
  deletePerson: (id: string) => void;
  moveOrg: (name: string, position: { x: number; y: number }) => void;
  loadState: () => void;
  saveState: () => void;
}

let saveTimeout: ReturnType<typeof setTimeout> | null = null;

function saveToLocalStorage(state: OrbitStore) {
  if (saveTimeout) clearTimeout(saveTimeout);
  saveTimeout = setTimeout(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ people: state.people, orgs: state.orgs })
      );
    } catch (e) {
      console.error("Failed to save to localStorage:", e);
    }
  }, 500);
}

export const useStore = create<OrbitStore>((set, get) => ({
  people: {},
  orgs: {},
  transform: { panX: 0, panY: 0, zoom: 1 },
  selectedPersonId: null,
  loading: false,
  viewMode: "canvas" as ViewMode,

  setViewMode: (mode) => set({ viewMode: mode }),

  setTransform: (t) =>
    set((s) => ({ transform: { ...s.transform, ...t } })),

  selectPerson: (id) => set({ selectedPersonId: id }),

  addPerson: (person) =>
    set((s) => {
      const newPeople = { ...s.people, [person.id]: person };
      const orgName = person.org;
      const newOrgs = { ...s.orgs };

      if (newOrgs[orgName]) {
        newOrgs[orgName] = {
          ...newOrgs[orgName],
          memberIds: [...newOrgs[orgName].memberIds, person.id],
        };
      } else {
        const zoneCentre = getZoneCentre(person.category);
        const newR = bubbleRadius(1);
        const existingBubbles = Object.values(newOrgs).map((o) => ({
          x: o.position.x,
          y: o.position.y,
          r: bubbleRadius(o.memberIds.length),
        }));
        const position = findNonOverlappingPosition(zoneCentre, newR, existingBubbles);
        newOrgs[orgName] = {
          name: orgName,
          position,
          memberIds: [person.id],
        };
      }

      const newState = { people: newPeople, orgs: newOrgs };
      setTimeout(() => saveToLocalStorage(get()), 0);
      return newState;
    }),

  updatePerson: (id, updates) =>
    set((s) => {
      const person = s.people[id];
      if (!person) return s;
      const newState = {
        people: { ...s.people, [id]: { ...person, ...updates } },
      };
      setTimeout(() => saveToLocalStorage(get()), 0);
      return newState;
    }),

  deletePerson: (id) =>
    set((s) => {
      const person = s.people[id];
      if (!person) return s;
      const newPeople = { ...s.people };
      delete newPeople[id];
      const newOrgs = { ...s.orgs };
      const orgName = person.org;
      if (newOrgs[orgName]) {
        const remaining = newOrgs[orgName].memberIds.filter((mid) => mid !== id);
        if (remaining.length === 0) {
          delete newOrgs[orgName];
        } else {
          newOrgs[orgName] = { ...newOrgs[orgName], memberIds: remaining };
        }
      }
      const newState = { people: newPeople, orgs: newOrgs, selectedPersonId: null };
      setTimeout(() => saveToLocalStorage(get()), 0);
      return newState;
    }),

  moveOrg: (name, position) =>
    set((s) => {
      const org = s.orgs[name];
      if (!org) return s;
      const newState = {
        orgs: { ...s.orgs, [name]: { ...org, position } },
      };
      setTimeout(() => saveToLocalStorage(get()), 0);
      return newState;
    }),

  loadState: () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const data = JSON.parse(raw);
        if (data.people && data.orgs) {
          set({ people: data.people, orgs: data.orgs });
        }
      }
    } catch {
      // No saved state yet
    }
  },

  saveState: () => saveToLocalStorage(get()),
}));

export function getApiKey(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("orbit-api-key");
}

export function setApiKey(key: string) {
  localStorage.setItem("orbit-api-key", key);
}

export function getOrgColour(
  org: OrgState,
  people: Record<string, Person>
): string {
  const counts: Partial<Record<Category, number>> = {};
  for (const id of org.memberIds) {
    const cat = people[id]?.category;
    if (cat) counts[cat] = (counts[cat] || 0) + 1;
  }
  let maxCat: Category = "Governance";
  let maxCount = 0;
  for (const [cat, count] of Object.entries(counts)) {
    if (count > maxCount) {
      maxCount = count;
      maxCat = cat as Category;
    }
  }
  return categoryColours[maxCat];
}
