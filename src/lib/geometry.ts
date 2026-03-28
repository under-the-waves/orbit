export function bubbleRadius(memberCount: number): number {
  return 100 + memberCount * 50;
}

export function arrangeInCircle(
  count: number,
  bubbleR: number
): Array<{ x: number; y: number }> {
  if (count === 1) return [{ x: 0, y: 0 }];
  const orbitR = bubbleR - 60;
  return Array.from({ length: count }, (_, i) => {
    const angle = (2 * Math.PI * i) / count - Math.PI / 2;
    return {
      x: Math.cos(angle) * orbitR,
      y: Math.sin(angle) * orbitR,
    };
  });
}

export function viewportCentre(
  panX: number,
  panY: number,
  zoom: number
): { x: number; y: number } {
  const vw = typeof window !== "undefined" ? window.innerWidth : 1000;
  const vh = typeof window !== "undefined" ? window.innerHeight : 800;
  return {
    x: (-panX + vw / 2) / zoom,
    y: (-panY + vh / 2) / zoom,
  };
}

interface PlacedBubble {
  x: number;
  y: number;
  r: number;
}

export function findNonOverlappingPosition(
  centre: { x: number; y: number },
  newRadius: number,
  existing: PlacedBubble[]
): { x: number; y: number } {
  if (existing.length === 0) return centre;

  const padding = 30;

  function overlaps(x: number, y: number): boolean {
    return existing.some((b) => {
      const dx = x - b.x;
      const dy = y - b.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      return dist < newRadius + b.r + padding;
    });
  }

  // Try the centre first
  if (!overlaps(centre.x, centre.y)) return centre;

  // Spiral outward to find a free spot
  for (let ring = 1; ring <= 20; ring++) {
    const ringRadius = ring * (newRadius + padding);
    const steps = Math.max(6, ring * 6);
    for (let i = 0; i < steps; i++) {
      const angle = (2 * Math.PI * i) / steps;
      const x = centre.x + Math.cos(angle) * ringRadius;
      const y = centre.y + Math.sin(angle) * ringRadius;
      if (!overlaps(x, y)) return { x, y };
    }
  }

  // Fallback: offset far enough to avoid everything
  return { x: centre.x + (existing.length * 300), y: centre.y };
}
