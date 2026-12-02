import { ReactNode } from 'react';

interface ThemeBackgroundProps {
  children: ReactNode;
}

/**
 * Obsidian-black canvas with warm amber/copper ambient glow, faint hex mesh,
 * and subtle cool accent for glassmorphism surfaces.
 */
export function ThemeBackground({ children }: ThemeBackgroundProps) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#050507] text-zinc-100">
      {/* Primary warm amber/copper glow (top-right / upper-center) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            'radial-gradient(ellipse 52% 38% at 64% 6%, rgba(234, 138, 60, 0.17), rgba(180, 90, 32, 0.06) 45%, transparent 75%), radial-gradient(circle at 8% 88%, rgba(99, 102, 241, 0.07), transparent 38%)',
        }}
      />

      {/* Hexagonal geometric pattern masked into the illuminated zone */}
      <div
        aria-hidden="true"
        className="bg-hex-mesh pointer-events-none fixed inset-0 opacity-90"
        style={{
          maskImage:
            'radial-gradient(ellipse 62% 52% at 64% 12%, rgba(0,0,0,1) 0%, rgba(0,0,0,0.4) 45%, transparent 78%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 62% 52% at 64% 12%, rgba(0,0,0,1) 0%, rgba(0,0,0,0.4) 45%, transparent 78%)',
        }}
      />

      {/* Foreground content */}
      <div className="relative z-10">{children}</div>
    </div>
  );
}
