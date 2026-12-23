import "../(site)/site.css";

// Les démonstrations occupent tout l'écran : ni menu ni pied de page du site autour.
export default function DemoLayout({ children }: { children: React.ReactNode }) {
  return <main id="contenu" className="h-dvh overflow-hidden bg-white">{children}</main>;
}
