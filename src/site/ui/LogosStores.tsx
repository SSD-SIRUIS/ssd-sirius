// Logos des stores (usage conforme : renvoi vers les fiches officielles de l'application).
export function LogoApple({ className = "size-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M16.37 12.6c-.02-2.3 1.88-3.4 1.96-3.46-1.07-1.56-2.73-1.78-3.32-1.8-1.41-.14-2.76.83-3.47.83-.72 0-1.82-.81-3-.79-1.54.02-2.96.9-3.75 2.27-1.6 2.78-.41 6.89 1.15 9.14.76 1.1 1.67 2.34 2.86 2.3 1.15-.05 1.58-.74 2.97-.74 1.38 0 1.77.74 2.98.72 1.23-.02 2.01-1.12 2.76-2.23.87-1.28 1.23-2.52 1.25-2.58-.03-.01-2.39-.92-2.41-3.66ZM14.1 5.86c.63-.77 1.06-1.83.94-2.89-.91.04-2.01.61-2.66 1.37-.58.67-1.1 1.76-.96 2.8 1.01.08 2.05-.52 2.68-1.28Z" />
    </svg>
  );
}
export function LogoPlay({ className = "size-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path d="M4.2 2.6 13.6 12l-9.4 9.4a1.6 1.6 0 0 1-.6-1.25V3.85c0-.5.23-.95.6-1.25Z" fill="#00d2ff" />
      <path d="m16.7 8.9-3.1 3.1L4.2 2.6c.4-.3.98-.37 1.5-.08L16.7 8.9Z" fill="#00f076" />
      <path d="m16.7 15.1-11 6.38c-.52.3-1.1.22-1.5-.08l9.4-9.4 3.1 3.1Z" fill="#f73448" />
      <path d="m20.4 10.6-3.7-1.7-3.1 3.1 3.1 3.1 3.7-1.7c1.1-.65 1.1-2.15 0-2.8Z" fill="#ffd400" />
    </svg>
  );
}
