"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Icon from "@/components/Icon";
import { getSupabaseBrowser } from "@/lib/supabase";

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [crm, setCrm] = useState(null);

  useEffect(() => {
    const supabase = getSupabaseBrowser();
    if (!supabase) return;
    (async () => {
      const [projects, published, leadsNew, leadsTotal] = await Promise.all([
        supabase.from("projects").select("id", { count: "exact", head: true }),
        supabase.from("projects").select("id", { count: "exact", head: true }).eq("status", "published"),
        supabase.from("leads").select("id", { count: "exact", head: true }).eq("status", "new"),
        supabase.from("leads").select("id", { count: "exact", head: true }),
      ]);
      setStats({
        projects: projects.count ?? 0,
        published: published.count ?? 0,
        leadsNew: leadsNew.count ?? 0,
        leadsTotal: leadsTotal.count ?? 0,
      });

      // Indicateurs commerciaux (CRM)
      const monthAgo = new Date(Date.now() - 30 * 86400000).toISOString();
      const [emails, repondu, whatsapp, envoyes, recus] = await Promise.all([
        supabase.from("prospects").select("id", { count: "exact", head: true }).eq("channel", "email"),
        supabase.from("prospects").select("id", { count: "exact", head: true }).eq("channel", "email").eq("stage", "en_discussion"),
        supabase.from("prospects").select("id", { count: "exact", head: true }).eq("channel", "whatsapp").is("last_contacted_at", null).not("stage", "in", "(rdv,gagne,perdu)"),
        supabase.from("activities").select("prospect_id").eq("type", "email_out").gte("occurred_at", monthAgo),
        supabase.from("activities").select("prospect_id, meta").eq("type", "email_in").gte("occurred_at", monthAgo),
      ]);
      const contactes = new Set((envoyes.data || []).map((a) => a.prospect_id));
      const repondus = new Set(
        (recus.data || []).filter((a) => !a.meta?.auto_reply && contactes.has(a.prospect_id)).map((a) => a.prospect_id)
      );
      setCrm({
        emails: emails.count ?? 0,
        repondu: repondu.count ?? 0,
        whatsapp: whatsapp.count ?? 0,
        taux: contactes.size ? `${Math.round((repondus.size / contactes.size) * 100)} %` : "—",
      });
    })();
  }, []);

  const cards = [
    { label: "Réalisations", value: stats?.projects, href: "/admin/projects", icon: "FolderKanban" },
    { label: "Publiées", value: stats?.published, href: "/admin/projects", icon: "Check" },
    { label: "Demandes non traitées", value: stats?.leadsNew, href: "/admin/leads", icon: "Inbox" },
    { label: "Demandes (total)", value: stats?.leadsTotal, href: "/admin/leads", icon: "Users" },
  ];

  const crmCards = [
    { label: "Prospects e-mail", value: crm?.emails, href: "/admin/crm", icon: "Mail" },
    { label: "Réponses à traiter", value: crm?.repondu, href: "/admin/crm", icon: "Inbox" },
    { label: "WhatsApp à contacter", value: crm?.whatsapp, href: "/admin/crm/whatsapp", icon: "MessageCircle" },
    { label: "Taux de réponse (30 j)", value: crm?.taux, href: "/admin/crm", icon: "BarChart3" },
  ];

  return (
    <>
      <div className="admin-topbar">
        <h1 className="h3">Tableau de bord</h1>
        <Link href="/admin/projects" className="btn btn--primary btn--sm">
          <Icon name="Plus" /> Nouvelle réalisation
        </Link>
      </div>

      <h2 className="stats__label" style={{ marginBottom: 12 }}>Commercial</h2>
      <div className="grid grid-4" style={{ marginBottom: 28 }}>
        {crmCards.map((c) => (
          <Link key={c.label} href={c.href} className="card">
            <span className="icon-orbit">
              <Icon name={c.icon} />
            </span>
            <span className="stats__value">{c.value ?? "—"}</span>
            <span className="stats__label">{c.label}</span>
          </Link>
        ))}
      </div>

      <h2 className="stats__label" style={{ marginBottom: 12 }}>Site</h2>
      <div className="grid grid-4">
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className="card">
            <span className="icon-orbit">
              <Icon name={c.icon} />
            </span>
            <span className="stats__value">{c.value ?? "—"}</span>
            <span className="stats__label">{c.label}</span>
          </Link>
        ))}
      </div>

      <p className="muted" style={{ marginTop: 28, fontSize: "0.88rem" }}>
        Gérez ici les réalisations affichées sur le site, les demandes reçues via le formulaire de
        contact et les coordonnées publiques.
      </p>
    </>
  );
}
