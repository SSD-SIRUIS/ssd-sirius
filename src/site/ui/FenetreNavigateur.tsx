import type { ReactNode } from "react";
import { Lock } from "lucide-react";

// Cadre de fenêtre de navigateur, façon macOS, qui accueille une démonstration.
export default function FenetreNavigateur({
  adresse,
  children,
  className = "",
  sombre = false,
}: {
  adresse: string;
  children: ReactNode;
  className?: string;
  sombre?: boolean;
}) {
  return (
    <div
      className={`flex flex-col overflow-hidden rounded-[18px] bg-white shadow-[0_0_0_1px_rgb(0_0_0/0.08),0_30px_80px_-20px_rgb(0_0_0/0.35),0_12px_24px_-12px_rgb(0_0_0/0.18)] ${className}`}
    >
      <div className={`flex h-10 shrink-0 items-center gap-3 border-b px-3.5 ${sombre ? "border-white/10 bg-[#1c1c1f]" : "border-ligne bg-[#f6f6f8]"}`}>
        <div className="flex gap-1.5" aria-hidden>
          <span className="size-3 rounded-full bg-[#ff5f57]" />
          <span className="size-3 rounded-full bg-[#febc2e]" />
          <span className="size-3 rounded-full bg-[#28c840]" />
        </div>
        <div className="mx-auto flex h-6 min-w-0 max-w-sm flex-1 items-center justify-center gap-1.5 rounded-md bg-white/90 px-3 text-[11.5px] text-gris shadow-[0_0_0_1px_rgb(0_0_0/0.05)]">
          <Lock className="size-3 shrink-0" />
          <span className="truncate">{adresse}</span>
        </div>
        <span className="w-[54px]" aria-hidden />
      </div>
      <div className="relative min-h-0 flex-1">{children}</div>
    </div>
  );
}
