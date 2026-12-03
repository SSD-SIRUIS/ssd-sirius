// Symbole Sirius : anneau et étoile à quatre branches, en currentColor.
export function Symbole({ taille = 22, className = "" }: { taille?: number; className?: string }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 100 100" aria-hidden className={className}>
      <circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" strokeWidth="8" />
      <path
        d="M50 14 C52.6 37 63 47.4 86 50 C63 52.6 52.6 63 50 86 C47.4 63 37 52.6 14 50 C37 47.4 47.4 37 50 14 Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function Marque({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 text-[19px] font-semibold tracking-[-0.03em] ${className}`}>
      <Symbole taille={22} />
      Sirius
    </span>
  );
}
