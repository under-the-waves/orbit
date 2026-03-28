export type Category =
  | "Advocacy"
  | "Capabilities research"
  | "Career support"
  | "Conceptual research"
  | "Empirical research"
  | "Forecasting"
  | "Funding"
  | "Governance"
  | "Newsletter"
  | "Podcast"
  | "Research support"
  | "Strategy"
  | "Training and education";

export type OrgType =
  | "Government"
  | "University"
  | "Think tank"
  | "Private sector"
  | "Not-for-profit"
  | "International organisation"
  | "Independent"
  | "Other";

export interface Person {
  id: string;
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
  metContext: string;
  notes: string;
  offsetX?: number;
  offsetY?: number;
}

export interface OrgState {
  name: string;
  position: { x: number; y: number };
  memberIds: string[];
}

export interface CanvasTransform {
  panX: number;
  panY: number;
  zoom: number;
}

export interface NetworkState {
  people: Record<string, Person>;
  orgs: Record<string, OrgState>;
}
