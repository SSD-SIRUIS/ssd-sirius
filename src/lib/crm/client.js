"use client";

import { useEffect, useState } from "react";
import { getSupabaseBrowser } from "@/lib/supabase";

/** Appelle une route /api/crm/* avec le jeton de session de l'admin. */
export async function crmApi(path, { method = "GET", body } = {}) {
  const supabase = getSupabaseBrowser();
  const { data } = await supabase.auth.getSession();
  const res = await fetch(path, {
    method,
    headers: {
      Authorization: `Bearer ${data.session?.access_token || ""}`,
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || `Erreur ${res.status}`);
  return json;
}

/** Associés (profils admin/editor) pour l'attribution des prospects. */
export function useTeam() {
  const [team, setTeam] = useState([]);
  useEffect(() => {
    const supabase = getSupabaseBrowser();
    if (!supabase) return;
    supabase
      .from("profiles")
      .select("user_id, display_name, email, role")
      .in("role", ["admin", "editor"])
      .then(({ data }) => setTeam(data || []));
  }, []);
  return team;
}

export function memberName(team, id) {
  if (!id) return "Non attribué";
  const m = team.find((t) => t.user_id === id);
  return m?.display_name || m?.email || "Associé";
}

/**
 * Relance une fonction de chargement à chaque changement des tables
 * indiquées (Supabase Realtime) : les deux associés voient la même chose.
 */
export function useRealtime(tables, onChange, key = "crm") {
  useEffect(() => {
    const supabase = getSupabaseBrowser();
    if (!supabase) return;
    let timer;
    const channel = supabase.channel(`${key}-${Math.random().toString(36).slice(2)}`);
    for (const table of tables) {
      channel.on("postgres_changes", { event: "*", schema: "public", table }, () => {
        clearTimeout(timer);
        timer = setTimeout(onChange, 250);
      });
    }
    channel.subscribe();
    return () => {
      clearTimeout(timer);
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onChange, key, tables.join(",")]);
}
