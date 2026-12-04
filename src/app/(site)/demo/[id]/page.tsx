import { balises } from "@/lib/seo";
import { notFound } from "next/navigation";
import PleinEcran from "./PleinEcran";
import { DEMOS_META } from "@/site/demos/meta";

export function generateStaticParams() {
  return DEMOS_META.map((d) => ({ id: d.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const d = DEMOS_META.find((x) => x.id === id);
  if (!d) return {};
  return balises({
    titre: `Démonstration : ${d.titre} | Sirius`,
    description: `Essayez notre démonstration « ${d.titre} », pensée pour : ${d.pour.toLowerCase()}. Exemple interactif, données fictives, rien n'est enregistré.`,
    chemin: `/demo/${d.id}`,
  });
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const d = DEMOS_META.find((x) => x.id === id);
  if (!d) notFound();
  return <PleinEcran id={d.id} />;
}
