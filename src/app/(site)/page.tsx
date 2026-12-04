import type { Metadata } from "next";
import PageAccueil from "@/site/accueil/PageAccueil";

export const revalidate = 300;

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Accueil() {
  return <PageAccueil />;
}
