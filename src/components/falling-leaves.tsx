"use client";

import { useEffect, useState } from "react";
import { Leaf } from "lucide-react";

export function FallingLeaves() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  // Generate a fixed number of leaves with random properties
  const leaves = Array.from({ length: 15 }).map((_, i) => ({
    id: i,
    left: `${Math.random() * 100}%`,
    animationDuration: `${10 + Math.random() * 15}s`, // fall duration 10-25s
    animationDelay: `-${Math.random() * 20}s`, // start at different points
    swayDuration: `${3 + Math.random() * 4}s`, // sway duration 3-7s
    size: 16 + Math.random() * 24, // 16px to 40px
    color: Math.random() > 0.5 ? "text-sage/40" : "text-sage-soft/40",
  }));

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {leaves.map((leaf) => (
        <div
          key={leaf.id}
          className="absolute top-0"
          style={{
            left: leaf.left,
            animation: `fall ${leaf.animationDuration} linear infinite`,
            animationDelay: leaf.animationDelay,
          }}
        >
          <div
            style={{
              animation: `sway ${leaf.swayDuration} ease-in-out infinite alternate`,
            }}
          >
            <Leaf
              size={leaf.size}
              className={leaf.color}
              strokeWidth={1.5}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
