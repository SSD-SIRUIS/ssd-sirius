import "./site.css";
import Barre from "@/site/ui/Barre";
import Pied from "@/site/ui/Pied";
import DefilementFluide from "@/site/ui/DefilementFluide";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <DefilementFluide />
      <Barre />
      <main id="contenu">{children}</main>
      <Pied />
    </>
  );
}
