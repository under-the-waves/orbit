"use client";

import { useState, useEffect } from "react";

interface AvatarProps {
  src: string | null;
  name: string;
  size?: number;
}

function Placeholder({ size }: { size: number }) {
  return (
    <div
      className="rounded-full bg-[var(--border)] flex items-center justify-center flex-shrink-0"
      style={{ width: size, height: size }}
    >
      <svg
        width={size * 0.5}
        height={size * 0.5}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className="text-[var(--muted)]"
      >
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    </div>
  );
}

export default function Avatar({ src, name, size = 50 }: AvatarProps) {
  const [failed, setFailed] = useState(false);

  // Reset failed state when src changes
  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return <Placeholder size={size} />;
  }

  return (
    <img
      src={src}
      alt={name}
      className="rounded-full object-cover flex-shrink-0"
      style={{ width: size, height: size }}
      onError={() => setFailed(true)}
    />
  );
}
