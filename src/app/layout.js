import { Inter, Geist_Mono, Instrument_Serif } from "next/font/google";
import { themeInitScript } from "@/components/ThemeToggle";
import { modeSiteScript } from "@/site/ui/mode";
import { SITE, CONTACT, SOCIAL, LEGAL, TEAM } from "@/data/site";
import { EXPERTISES } from "@/site/contenu";

// Inter : la typographie de référence de l esthétique retenue.
// Police variable : toutes les graisses intermédiaires (510, 590…) sont disponibles.
const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

// Italique éditoriale pour les mots d'accent des titres (contraste typographique).
const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-instrument",
});

// Chasse fixe pour les chiffres et identifiants (démos, journaux).
const mono = Geist_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-geist-mono",
});

export const metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "Développement logiciel et applications au Mali | Sirius",
    template: "%s | Sirius",
  },
  description: SITE.description,
  // Expressions prioritaires de l'audit SEO (04/12/2026), à confirmer avec Search Console.
  keywords: [
    "développement logiciel Mali",
    "agence développement web Mali",
    "développement application mobile Mali",
    "création site e-commerce Mali",
    "logiciel gestion entreprise Mali",
    "intégration Mobile Money Mali",
    "développement plateforme web",
    "développement logiciel sur mesure Bamako",
    "automatisation entreprise",
    "développement API",
  ],
  applicationName: SITE.legalName,
  category: "technology",
  formatDetection: { telephone: false },
  authors: [{ name: SITE.legalName }],
  openGraph: {
    type: "website",
    locale: SITE.locale,
    siteName: SITE.legalName,
    title: "Développement logiciel et applications au Mali | Sirius",
    description: SITE.description,
    url: SITE.url,
  },
  twitter: {
    card: "summary_large_image",
    title: "Développement logiciel et applications au Mali | Sirius",
    description: SITE.description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
};

export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#08090a" },
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
  ],
};

export default function RootLayout({ children }) {
  // Données structurées : l'organisation et le site, reliés par leur @id.
  const sameAs = Object.values(SOCIAL).filter(Boolean);
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        // ProfessionalService est à la fois une Organization et un LocalBusiness.
        // Nom, adresse et téléphone identiques à ceux du site et de la fiche Google.
        "@type": "ProfessionalService",
        "@id": `${SITE.url}/#organization`,
        name: SITE.legalName,
        alternateName: ["SSD Sirius", "Sirius"],
        url: SITE.url,
        logo: `${SITE.url}/logo.svg`,
        description: SITE.description,
        slogan: SITE.tagline,
        email: CONTACT.email,
        telephone: CONTACT.phone,
        address: {
          "@type": "PostalAddress",
          addressLocality: "Bamako",
          addressRegion: "District de Bamako",
          streetAddress: LEGAL.address.split(",").slice(0, 2).join(",").trim(),
          addressCountry: "ML",
        },
        geo: { "@type": "GeoCoordinates", latitude: 12.65, longitude: -8.0 },
        areaServed: [
          { "@type": "City", name: "Bamako" },
          { "@type": "Country", name: "Mali" },
          ...["Sénégal", "Côte d'Ivoire", "Guinée", "Burkina Faso", "Niger"].map((name) => ({ "@type": "Country", name })),
        ],
        founder: TEAM.map((m) => ({ "@type": "Person", name: m.name, jobTitle: m.role, ...(m.linkedin ? { sameAs: m.linkedin } : {}) })),
        knowsAbout: [
          "Développement logiciel sur mesure",
          "Développement d'applications mobiles",
          "Développement de plateformes web",
          "Logiciels de gestion",
          "Intégration Mobile Money",
          "Développement d'API et automatisation",
        ],
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Services de développement logiciel",
          itemListElement: EXPERTISES.map((e) => ({
            "@type": "Offer",
            itemOffered: { "@type": "Service", name: e.titre, url: `${SITE.url}/expertises/${e.id}`, description: e.impact },
          })),
        },
        ...(sameAs.length ? { sameAs } : {}),
      },
      {
        "@type": "WebSite",
        "@id": `${SITE.url}/#website`,
        url: SITE.url,
        name: SITE.legalName,
        inLanguage: "fr",
        publisher: { "@id": `${SITE.url}/#organization` },
      },
    ],
  };

  return (
    <html lang="fr" className={`${inter.variable} ${mono.variable} ${serif.variable}`} data-theme="light" suppressHydrationWarning>
      <head>
        {/* Applique le thème mémorisé avant le premier rendu (évite le flash) */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        {/* Site public : mode sombre selon le choix mémorisé, sinon selon l'appareil */}
        <script dangerouslySetInnerHTML={{ __html: modeSiteScript }} />
      </head>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
