import { balises } from "@/lib/seo";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowUpRight, BadgeCheck, BellRing, Boxes, Camera, ChevronLeft, Cpu, Download, Globe, Layers, LayoutDashboard,
  MapPin, MessageCircle, PenTool, RefreshCw, ShieldCheck, ShoppingCart, Smartphone, Sparkles, Star, Store, Users, Wallet,
  type LucideIcon,
} from "lucide-react";
import { getProject } from "@/lib/content";
import { getPortfolioLabel, getProjectStage } from "@/lib/portfolio";
import { SITE } from "@/data/site";
import Apparition from "@/site/ui/Apparition";
import FenetreNavigateur from "@/site/ui/FenetreNavigateur";
import { LogoApple, LogoPlay } from "@/site/ui/LogosStores";
import { lienWhatsapp } from "@/site/ui/liens";
import ContactAccueil from "@/site/accueil/ContactAccueil";
import Galerie, { type ImageGalerie } from "@/site/realisations/Galerie";
import { VITRINE, chargerVitrine } from "@/site/realisations/vitrine";

export const revalidate = 300;
export const dynamicParams = true;

const ICONES: Record<string, LucideIcon> = {
  BadgeCheck, BellRing, Boxes, Camera, Cpu, Download, Globe, Layers, LayoutDashboard, MapPin, MessageCircle, PenTool,
  RefreshCw, ShieldCheck, ShoppingCart, Smartphone, Sparkles, Star, Store, Users, Wallet,
};
// Les projets qui ont une démonstration vivante sur le site.
const DEMO_LIEE: Record<string, { href: string; label: string }> = {};
const TYPES: Record<string, string> = { site: "Site web", application: "Application mobile", plateforme: "Plateforme web" };
// Le service correspondant à chaque réalisation (maillage fiche projet → expertise).
const MOBILE = { href: "/expertises/mobile", label: "Applications mobiles" };
const WEB = { href: "/expertises/plateformes", label: "Plateformes web" };
const SERVICES_LIES: Record<string, { href: string; label: string }[]> = {
  "flash-market": [MOBILE, { href: "/expertises/mobile-money", label: "Intégration Mobile Money" }],
  bama: [{ href: "/expertises/ecommerce", label: "Création de sites e-commerce" }, MOBILE],
  malilink: [WEB],
  "picasso-resolve": [WEB, { href: "/expertises/integrations", label: "API et automatisation" }],
  "mk-auto": [WEB],
};

type Projet = Awaited<ReturnType<typeof getProject>> & Record<string, any>;

export async function generateStaticParams() {
  try {
    const { projets } = await chargerVitrine();
    return projets.map((p) => ({ slug: p.slug }));
  } catch {
    return [];
  }
}

const imagePartage = (p: Projet) => p.cover_url || p.card_image || p.screens?.find((s: any) => s.url)?.url || "";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = (await getProject(slug)) as Projet | null;
  if (!p || getProjectStage(p)) return { title: "Réalisation introuvable", robots: { index: false } };
  const image = imagePartage(p);
  const description = p.seo_description || p.summary || p.solution?.slice(0, 155);
  return balises({
    titre: p.seo_title || `${p.title} – ${p.category} | Sirius`,
    description,
    chemin: `/realisations/${p.slug}`,
    image: image || undefined,
  });
}

export default async function FicheProjet({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = (await getProject(slug)) as Projet | null;
  // Seules les réalisations livrées sont publiques (cahier des charges §5).
  if (!p || getProjectStage(p)) notFound();

  const etape = getProjectStage(p);
  const enPreparation = Boolean(etape);
  const telephone = p.type === "application";
  const vitrine = VITRINE[p.slug];
  const captures: ImageGalerie[] = (p.screens?.length ? p.screens.map((s: any) => ({ src: s.url, legende: s.label })) : (p.images?.length ? p.images.map((im: any) => ({ src: im.url, legende: im.alt })) : (p.gallery || []).map((g: any) => ({ src: g.url, legende: g.label || g.alt })))).filter((x: ImageGalerie) => x.src);
  const trio = telephone ? captures.slice(0, 3) : [];
  const message = enPreparation
    ? `Bonjour SSD Sirius, le projet ${p.title} m'intéresse. J'aimerais en discuter.`
    : `Bonjour SSD Sirius, j'ai vu ${p.title} sur votre site. J'aimerais discuter d'un projet similaire pour mon activité.`;
  const services = SERVICES_LIES[p.slug] || [];

  const lignes: [string, string | undefined][] = [
    ["Type", TYPES[p.type] || "Projet"],
    ["Secteur", p.category],
    ["Nature", getPortfolioLabel(p)],
    ["Client", !p.own_product && !enPreparation ? p.client_name : undefined],
    ["Partenaire visé", p.target_partner || undefined],
    [enPreparation ? "Composants envisagés" : "Plateformes", p.platforms?.join(" · ")],
    ["Équipe", p.credits?.join(", ")],
  ];

  const recit: [string, string | undefined][] = [
    ["Le contexte", p.context],
    ["Le problème", p.problem],
    [etape?.solutionTitle || "La solution développée", p.solution],
    [etape?.descriptionTitle || "Le résultat", p.description],
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": enPreparation ? "CreativeWork" : telephone ? "MobileApplication" : "WebApplication",
        name: p.title,
        url: p.link_url || `${SITE.url}/realisations/${p.slug}`,
        description: p.summary,
        ...(enPreparation ? { creativeWorkStatus: etape?.label } : { applicationCategory: p.category }),
        inLanguage: "fr",
        creator: { "@id": `${SITE.url}/#organization` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Accueil", item: SITE.url },
          { "@type": "ListItem", position: 2, name: "Réalisations", item: `${SITE.url}/realisations` },
          { "@type": "ListItem", position: 3, name: p.title, item: `${SITE.url}/realisations/${p.slug}` },
        ],
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* En-tête */}
      <header className="bg-white pb-14 pt-32 md:pt-40">
        <div className="conteneur">
          <Link href="/realisations" className="inline-flex min-h-11 items-center gap-1 text-[15px] font-medium text-gris hover:text-encre">
            <ChevronLeft className="size-4" /> Réalisations
          </Link>
          <Apparition className="mt-6">
            <div className="flex flex-wrap items-center gap-3">
              {p.logo_url && <Image src={p.logo_url} alt="" width={48} height={48} className="size-12 rounded-xl object-contain ring-1 ring-black/5" />}
              <span className={`rounded-full px-3 py-1 text-[13px] font-semibold ${enPreparation ? "bg-attention/12 text-[#9a5b00]" : "bg-bleu-pale text-bleu"}`}>{getPortfolioLabel(p)}</span>
              <span className="text-[14px] text-gris">{p.category}</span>
            </div>
            <h1 className="mt-5">
              <span className="titre-geant block">{p.title}</span>
              {p.seo_h1 && (
                <span className="mt-3 block text-[clamp(22px,2.6vw,34px)] font-semibold leading-tight tracking-[-0.03em] text-gris">
                  <span className="sr-only"> : </span>{p.seo_h1}
                </span>
              )}
            </h1>
            <p className="chapeau mt-6 max-w-3xl">{p.summary}</p>
            {enPreparation && p.stage_note && (
              <p role="note" className="mt-8 max-w-3xl rounded-2xl border border-attention/30 bg-attention/8 px-5 py-4 text-[16px] leading-relaxed text-encre/80">
                <strong className="font-semibold text-encre">{etape?.label}.</strong> {p.stage_note}
              </p>
            )}
            <div className="mt-9 flex flex-wrap gap-3">
              {p.link_url && (
                <a href={p.link_url} target="_blank" rel="noopener" className="bouton bouton-bleu">
                  {p.link_label || "Voir en ligne"} <ArrowUpRight className="size-4" />
                </a>
              )}
              {p.store_links?.app_store && (
                <a href={p.store_links.app_store} target="_blank" rel="noopener" className="bouton bouton-noir">
                  <LogoApple className="size-4" /> App Store
                </a>
              )}
              {p.store_links?.google_play && (
                <a href={p.store_links.google_play} target="_blank" rel="noopener" className="bouton bouton-noir">
                  <LogoPlay className="size-4" /> Google Play
                </a>
              )}
              {DEMO_LIEE[p.slug] && (
                <Link href={DEMO_LIEE[p.slug].href} className="bouton bouton-noir">
                  {DEMO_LIEE[p.slug].label} <ArrowUpRight className="size-4" />
                </Link>
              )}
              <a href={lienWhatsapp(message)} target="_blank" rel="noopener" className={`bouton ${p.link_url || DEMO_LIEE[p.slug] ? "bouton-contour" : "bouton-bleu"}`}>
                {enPreparation ? "En discuter avec nous" : "Discuter d'un projet similaire"}
              </a>
            </div>
          </Apparition>
        </div>
      </header>

      {/* Visuel principal */}
      {!enPreparation && (trio.length >= 3 || p.cover_url) && (
        <section className="bg-white pb-8" aria-label={`Aperçu de ${p.title}`}>
          <div className="conteneur">
            <Apparition>
              {trio.length >= 3 ? (
                <div className="relative flex h-[440px] items-end justify-center gap-4 overflow-hidden rounded-[32px] px-6 md:h-[620px] md:gap-8" style={{ background: vitrine?.visuel.fond || "linear-gradient(160deg,#f5f5f7,#e8e8ed)" }}>
                  {trio.map((c, i) => (
                    <div key={c.src} className={`relative shrink-0 rounded-[2.6rem] bg-[#1a1a1d] p-[9px] shadow-2xl ${i === 1 ? "w-[230px] translate-y-10 md:w-[300px]" : "hidden w-[250px] translate-y-24 sm:block md:w-[270px]"}`}>
                      <div className="relative aspect-[945/2048] overflow-hidden rounded-[2.1rem] bg-black">
                        <Image src={c.src} alt={c.legende} fill sizes="300px" priority={i === 1} className="object-cover object-top" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : telephone ? (
                <div className="flex h-[480px] items-end justify-center overflow-hidden rounded-[32px] bg-doux">
                  <div className="relative w-[260px] translate-y-12 rounded-[2.6rem] bg-[#1a1a1d] p-[9px] shadow-2xl">
                    <div className="relative aspect-[945/2048] overflow-hidden rounded-[2.1rem] bg-black">
                      <Image src={p.cover_url} alt={`Aperçu de ${p.title}`} fill sizes="300px" priority className="object-cover object-top" />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-[32px] p-4 md:p-10" style={{ background: vitrine?.visuel.fond || "linear-gradient(160deg,#f5f5f7,#e8e8ed)" }}>
                  <FenetreNavigateur adresse={p.link_url ? new URL(p.link_url).host : `${p.slug}`} className="mx-auto aspect-[16/10] w-full max-w-5xl">
                    <Image src={p.cover_url} alt={`Aperçu de ${p.title}`} fill sizes="(min-width: 1024px) 1000px, 100vw" priority className="object-cover object-top" />
                  </FenetreNavigateur>
                </div>
              )}
            </Apparition>
          </div>
        </section>
      )}

      {/* Récit + fiche technique */}
      <section className="bg-white py-20 md:py-28">
        <div className="conteneur grid gap-14 md:grid-cols-[300px_1fr] md:gap-20">
          <aside>
            <dl className="md:sticky md:top-24">
              {lignes.filter(([, v]) => v).map(([k, v]) => (
                <div key={k} className="border-t border-ligne py-4">
                  <dt className="text-[13px] font-medium text-gris">{k}</dt>
                  <dd className="mt-1 text-[16px] font-medium">{v}</dd>
                </div>
              ))}
              {p.technologies?.length > 0 && (
                <div className="border-t border-ligne py-4">
                  <dt className="text-[13px] font-medium text-gris">{enPreparation ? "Technologies envisagées" : "Technologies"}</dt>
                  <dd className="mt-2 flex flex-wrap gap-1.5">
                    {p.technologies.map((t: string) => (
                      <span key={t} className="rounded-full bg-doux px-2.5 py-1 text-[13px] font-medium">{t}</span>
                    ))}
                  </dd>
                </div>
              )}
              {services.length > 0 && (
                <div className="border-t border-ligne py-4">
                  <dt className="text-[13px] font-medium text-gris">{services.length > 1 ? "Services correspondants" : "Service correspondant"}</dt>
                  {services.map((s) => (
                    <dd key={s.href} className="mt-1">
                      <Link href={s.href} className="lien-fleche text-[16px]">
                        {s.label} <ArrowUpRight className="size-4" />
                      </Link>
                    </dd>
                  ))}
                </div>
              )}
            </dl>
          </aside>
          <div className="max-w-2xl space-y-14">
            {recit.filter(([, t]) => t).map(([titre, texte]) => (
              <Apparition key={titre}>
                <h2 className="text-[28px] font-semibold tracking-[-0.03em]">{titre}</h2>
                <p className="mt-4 text-[19px] leading-[1.6] text-encre/75">{texte}</p>
              </Apparition>
            ))}
          </div>
        </div>
      </section>

      {/* Points forts */}
      {p.highlights?.length > 0 && (
        <section className="bg-doux py-24 md:py-32">
          <div className="conteneur">
            <Apparition>
              <h2 className="titre-section max-w-4xl">Les points clés de {p.title}.</h2>
            </Apparition>
            <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {p.highlights.map((h: any, i: number) => {
                const Icone = ICONES[h.icon] || Sparkles;
                return (
                  <Apparition as="li" key={h.title} delai={(i % 3) * 0.06} className="rounded-[24px] bg-white p-7">
                    <span className="grid size-11 place-items-center rounded-2xl bg-bleu-pale text-bleu">
                      <Icone className="size-5" />
                    </span>
                    <h3 className="mt-5 text-[20px] font-semibold tracking-[-0.02em]">{h.title}</h3>
                    <p className="mt-2 text-[16px] leading-relaxed text-gris">{h.text}</p>
                  </Apparition>
                );
              })}
            </ul>
          </div>
        </section>
      )}

      {/* Fonctionnalités */}
      {p.featureGroups?.length > 0 && (
        <section className="bg-white py-24 md:py-32">
          <div className="conteneur">
            <Apparition>
              <h2 className="titre-section">{etape?.featuresTitle || "Fonctionnalités"}</h2>
            </Apparition>
            <div className={`mt-14 grid gap-10 ${p.featureGroups.length >= 3 ? "lg:grid-cols-3" : "md:grid-cols-2"}`}>
              {p.featureGroups.map((g: any) => (
                <Apparition key={g.label}>
                  <h3 className="border-b border-ligne pb-4 text-[20px] font-semibold tracking-[-0.02em]">{g.label}</h3>
                  <ul className="mt-4 space-y-3">
                    {(g.items || []).map((it: string) => (
                      <li key={it} className="flex gap-3 text-[16px] leading-snug text-encre/80">
                        <span aria-hidden className={`mt-[7px] size-1.5 shrink-0 rounded-full ${enPreparation ? "bg-gris-clair" : "bg-bleu"}`} />
                        {it}
                      </li>
                    ))}
                  </ul>
                </Apparition>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Parcours utilisateur */}
      {!enPreparation && p.parcours?.length > 0 && (
        <section className="bg-white pb-24 md:pb-32">
          <div className="conteneur">
            <Apparition>
              <h2 className="titre-section">Le parcours utilisateur</h2>
            </Apparition>
            <ol className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {p.parcours.map((e: { titre: string; texte: string }, i: number) => (
                <Apparition as="li" key={e.titre} delai={i * 0.06} className="relative rounded-[24px] bg-doux p-7">
                  <span className="chiffres text-[15px] font-semibold text-bleu">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="mt-3 text-[20px] font-semibold tracking-[-0.02em]">{e.titre}</h3>
                  <p className="mt-2 text-[16px] leading-relaxed text-gris">{e.texte}</p>
                </Apparition>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* Galerie */}
      {!enPreparation && captures.length > 0 && (
        <section className="overflow-hidden bg-doux py-24 md:py-32">
          <div className="conteneur">
            <Apparition>
              <h2 className="titre-section">{telephone ? "L'application, écran par écran." : "En images."}</h2>
            </Apparition>
            <div className="mt-12">
              <Galerie images={captures} telephone={telephone} />
            </div>
          </div>
        </section>
      )}

      {/* Technique et principes */}
      {(p.techGroups?.length > 0 || p.principles?.length > 0 || p.role_sirius?.length > 0) && (
        <section className="bg-white py-24 md:py-32">
          <div className="conteneur grid gap-16 lg:grid-cols-2">
            {p.techGroups?.length > 0 && (
              <Apparition>
                <h2 className="titre-moyen">{enPreparation ? "Orientations techniques" : "Technologies utilisées"}</h2>
                <dl className="mt-8">
                  {p.techGroups.map((g: any) => (
                    <div key={g.label} className="grid grid-cols-[150px_1fr] gap-4 border-t border-ligne py-3.5">
                      <dt className="text-[14px] text-gris">{g.label}</dt>
                      <dd className="text-[15px] font-medium">{(g.items || []).join(" · ")}</dd>
                    </div>
                  ))}
                </dl>
              </Apparition>
            )}
            {p.role_sirius?.length > 0 && (
              <Apparition delai={0.08}>
                <h2 className="titre-moyen">Le rôle de Sirius</h2>
                <ul className="mt-8">
                  {p.role_sirius.map((r: string) => (
                    <li key={r} className="flex gap-3 border-t border-ligne py-3.5 text-[16px] font-medium">
                      <span aria-hidden className="mt-[8px] size-1.5 shrink-0 rounded-full bg-bleu" />
                      {r}
                    </li>
                  ))}
                </ul>
              </Apparition>
            )}
            {p.principles?.length > 0 && (
              <Apparition delai={0.08} className={p.role_sirius?.length > 0 ? "lg:col-span-2" : ""}>
                <h2 className="titre-moyen">Principes produit</h2>
                <ol className="mt-8 space-y-5">
                  {p.principles.map((pr: string, i: number) => (
                    <li key={pr} className="flex gap-4 text-[18px] leading-snug">
                      <span className="chiffres text-[15px] font-semibold text-bleu">{String(i + 1).padStart(2, "0")}</span>
                      {pr}
                    </li>
                  ))}
                </ol>
              </Apparition>
            )}
          </div>
        </section>
      )}

      {/* Aller plus loin : le produit, le service correspondant */}
      {!enPreparation && (p.link_url || services.length > 0) && (
        <section className="bg-doux py-16" aria-label="Aller plus loin">
          <div className={`conteneur grid gap-4 md:grid-cols-2 ${p.link_url && services.length > 1 ? "lg:grid-cols-3" : ""}`}>
            {p.link_url && (
              <a href={p.link_url} target="_blank" rel="noopener" className="group flex min-h-24 items-center justify-between gap-6 rounded-[24px] bg-white p-7 transition-shadow hover:shadow-[0_20px_40px_-24px_rgb(10_30_80/0.3)]">
                <span>
                  <span className="block text-[14px] text-gris">Le produit</span>
                  <span className="mt-1 block text-[20px] font-semibold tracking-[-0.02em]">{p.link_label || `Voir ${p.title} en ligne`}</span>
                </span>
                <ArrowUpRight className="size-5 shrink-0 text-bleu transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
            )}
            {services.map((s) => (
              <Link key={s.href} href={s.href} className="group flex min-h-24 items-center justify-between gap-6 rounded-[24px] bg-white p-7 transition-shadow hover:shadow-[0_20px_40px_-24px_rgb(10_30_80/0.3)]">
                <span>
                  <span className="block text-[14px] text-gris">Le service correspondant</span>
                  <span className="mt-1 block text-[20px] font-semibold tracking-[-0.02em]">{s.label}</span>
                </span>
                <ArrowUpRight className="size-5 shrink-0 text-bleu transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            ))}
          </div>
        </section>
      )}

      <ContactAccueil message={message} titre="Un projet de ce type ?" />
    </>
  );
}
