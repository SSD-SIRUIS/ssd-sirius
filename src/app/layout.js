import { Inter, Geist_Mono, Instrument_Serif } from "next/font/google";
import { themeInitScript } from "@/components/ThemeToggle";
import { SITE, CONTACT, SOCIAL } from "@/data/site";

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
    default: `${SITE.legalName} — Studio d’ingénierie numérique : plateformes, applications et logiciels`,
    template: `%s — ${SITE.name}`,
  },
  description: SITE.description,
  keywords: [
    "agence digitale Mali",
    "développement application mobile Mali",
    "création application Bamako",
    "création site web Bamako",
    "intégration Mobile Money",
    "paiement Orange Money application",
    "développeur React Native Mali",
    "solutions digitales Mali",
  ],
  applicationName: SITE.legalName,
  category: "technology",
  formatDetection: { telephone: false },
  authors: [{ name: SITE.legalName }],
  openGraph: {
    type: "website",
    locale: SITE.locale,
    siteName: SITE.legalName,
    title: `${SITE.legalName} — Studio d’ingénierie numérique`,
    description: SITE.description,
    url: SITE.url,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE.legalName,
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
        "@type": "Organization",
        "@id": `${SITE.url}/#organization`,
        name: SITE.legalName,
        alternateName: SITE.name,
        url: SITE.url,
        logo: `${SITE.url}/logo.svg`,
        description: SITE.description,
        slogan: SITE.tagline,
        email: CONTACT.email,
        telephone: CONTACT.phone,
        address: { "@type": "PostalAddress", addressLocality: "Bamako", addressCountry: "ML" },
        areaServed: ["ML", "SN", "CI", "GN", "BF", "NE"],
        knowsAbout: [
          "Développement d'applications mobiles",
          "Développement web",
          "Intégration Mobile Money",
          "Intelligence artificielle",
        ],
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
