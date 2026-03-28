"use client";

import type { Category } from "@/types";
import { categoryColours } from "@/lib/categories";

// Layout: 13 categories in a grid, each zone is a large square region
// 4 columns x 4 rows (last row has 1 item)
const ZONE_SIZE = 1200;
const GAP = 100;
const COLS = 4;

const categories: Category[] = [
  "Governance",
  "Strategy",
  "Advocacy",
  "Funding",
  "Empirical research",
  "Conceptual research",
  "Capabilities research",
  "Forecasting",
  "Career support",
  "Training and education",
  "Research support",
  "Newsletter",
  "Podcast",
];

export interface ZoneLayout {
  category: Category;
  x: number;
  y: number;
  size: number;
}

export function getZoneLayouts(): ZoneLayout[] {
  return categories.map((cat, i) => {
    const col = i % COLS;
    const row = Math.floor(i / COLS);
    return {
      category: cat,
      x: col * (ZONE_SIZE + GAP),
      y: row * (ZONE_SIZE + GAP),
      size: ZONE_SIZE,
    };
  });
}

export function getZoneCentre(category: Category): { x: number; y: number } {
  const layouts = getZoneLayouts();
  const zone = layouts.find((z) => z.category === category);
  if (!zone) return { x: 0, y: 0 };
  return {
    x: zone.x + zone.size / 2,
    y: zone.y + zone.size / 2,
  };
}

export default function CategoryZones() {
  const zones = getZoneLayouts();

  return (
    <>
      {zones.map((zone) => {
        const colour = categoryColours[zone.category];
        return (
          <div
            key={zone.category}
            data-canvas="true"
            className="absolute rounded-2xl pointer-events-none"
            style={{
              left: zone.x,
              top: zone.y,
              width: zone.size,
              height: zone.size,
              border: `1px solid ${colour}50`,
              background: `${colour}12`,
            }}
          >
            <span
              className="absolute top-8 left-8 font-bold pointer-events-none"
              style={{ color: `${colour}90`, fontSize: "80px", lineHeight: 1 }}
            >
              {zone.category}
            </span>
          </div>
        );
      })}
    </>
  );
}
