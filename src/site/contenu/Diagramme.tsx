import type { IdExpertise } from "./index";

// Un schéma par expertise : abstrait, dans la palette, jamais une fausse capture.
// Au survol de la carte parente (classe group), les liaisons se tracent.
const lien = "transition-[stroke-dashoffset] duration-700 ease-[var(--ease-sortie)] [stroke-dasharray:120] [stroke-dashoffset:120] group-hover:[stroke-dashoffset:0] group-focus-within:[stroke-dashoffset:0]";

export default function Diagramme({ id, className = "" }: { id: IdExpertise; className?: string }) {
  if (id === "plateformes")
    return (
      <svg viewBox="0 0 320 200" className={className} aria-hidden>
        <rect x="20" y="18" width="280" height="164" rx="12" fill="#fff" stroke="#e8e8ed" />
        <rect x="20" y="18" width="280" height="22" rx="12" fill="#f5f5f7" />
        <circle cx="34" cy="29" r="3" fill="#ff5f57" /><circle cx="44" cy="29" r="3" fill="#febc2e" /><circle cx="54" cy="29" r="3" fill="#28c840" />
        <rect x="32" y="52" width="58" height="118" rx="7" fill="#f5f5f7" />
        {[0, 1, 2, 3].map((i) => <rect key={i} x="40" y={62 + i * 16} width={i === 1 ? 42 : 34} height="6" rx="3" fill={i === 1 ? "#0a5cff" : "#d2d2d7"} />)}
        <rect x="102" y="52" width="88" height="54" rx="7" fill="#eaf1ff" />
        <rect x="200" y="52" width="88" height="54" rx="7" fill="#f5f5f7" />
        <rect x="102" y="116" width="186" height="54" rx="7" fill="#f5f5f7" />
        <path d="M112 156 C140 150 150 128 178 134 S230 124 278 128" fill="none" stroke="#0a5cff" strokeWidth="2" />
        <path d="M146 106 V116 M244 106 V116" stroke="#0a5cff" strokeWidth="1.5" className={lien} />
      </svg>
    );
  if (id === "mobile")
    return (
      <svg viewBox="0 0 320 200" className={className} aria-hidden>
        <rect x="118" y="10" width="84" height="180" rx="16" fill="#0b0b0f" />
        <rect x="123" y="15" width="74" height="170" rx="12" fill="#fff" />
        <rect x="131" y="28" width="58" height="34" rx="7" fill="#0a5cff" />
        {[0, 1, 2].map((i) => <rect key={i} x="131" y={70 + i * 22} width="58" height="16" rx="5" fill="#f5f5f7" />)}
        <rect x="131" y="146" width="58" height="22" rx="11" fill="#0b0b0f" />
        <rect x="30" y="66" width="62" height="40" rx="9" fill="#fff" stroke="#e8e8ed" />
        <rect x="38" y="76" width="30" height="5" rx="2.5" fill="#0a5cff" /><rect x="38" y="88" width="44" height="5" rx="2.5" fill="#d2d2d7" />
        <rect x="228" y="96" width="62" height="40" rx="9" fill="#fff" stroke="#e8e8ed" />
        <rect x="236" y="106" width="44" height="5" rx="2.5" fill="#d2d2d7" /><rect x="236" y="118" width="26" height="5" rx="2.5" fill="#12a150" />
        <path d="M92 86 H118 M202 116 H228" stroke="#0a5cff" strokeWidth="1.5" className={lien} />
      </svg>
    );
  if (id === "logiciels")
    return (
      <svg viewBox="0 0 320 200" className={className} aria-hidden>
        <rect x="24" y="20" width="272" height="160" rx="12" fill="#fff" stroke="#e8e8ed" />
        <rect x="24" y="20" width="272" height="30" rx="12" fill="#f5f5f7" />
        {["Produit", "Stock", "Seuil"].map((t, i) => <text key={t} x={40 + i * 92} y="40" fontSize="10" fill="#6e6e73" fontFamily="system-ui">{t}</text>)}
        {[0, 1, 2, 3].map((i) => (
          <g key={i} transform={`translate(0 ${62 + i * 28})`}>
            <rect x="40" y="0" width={70 - i * 8} height="7" rx="3.5" fill="#d2d2d7" />
            <rect x="132" y="0" width="70" height="7" rx="3.5" fill="#f5f5f7" />
            <rect x="132" y="0" width={[58, 22, 44, 9][i]} height="7" rx="3.5" fill={i === 3 ? "#e5484d" : i === 1 ? "#f59e0b" : "#0a5cff"} />
            <rect x="224" y="-4" width="48" height="15" rx="7.5" fill={i === 3 ? "#fde8e8" : "#f5f5f7"} />
          </g>
        ))}
        <path d="M296 160 H312" stroke="#0a5cff" strokeWidth="1.5" className={lien} />
      </svg>
    );
  return (
    <svg viewBox="0 0 320 200" className={className} aria-hidden>
      {[[60, 50], [60, 150], [260, 50], [260, 150]].map(([x, y], i) => (
        <g key={i}>
          <path d={`M${x} ${y} L160 100`} stroke="#0a5cff" strokeWidth="1.5" fill="none" className={lien} />
          <rect x={x - 34} y={y - 18} width="68" height="36" rx="10" fill="#fff" stroke="#e8e8ed" />
          <rect x={x - 22} y={y - 6} width={[34, 40, 28, 44][i]} height="5" rx="2.5" fill="#d2d2d7" />
          <rect x={x - 22} y={y + 3} width="18" height="5" rx="2.5" fill="#0a5cff" />
        </g>
      ))}
      <circle cx="160" cy="100" r="30" fill="#0a5cff" />
      <path d="M150 100 h20 M164 94 l6 6 -6 6" stroke="#fff" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
