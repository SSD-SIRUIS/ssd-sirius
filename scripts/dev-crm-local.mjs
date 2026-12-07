// ------------------------------------------------------------------
// Lance un `next dev` branché sur le Supabase LOCAL, pour développer le CRM
// sans toucher à la base de l'entreprise ni au serveur de dev habituel.
//
//   node scripts/dev-crm-local.mjs        -> http://localhost:3100
//
// Variables lues dans .env.crm.local (ignoré par git), dossier de build
// séparé (.next-crm) : peut tourner en même temps que `npm run dev`.
// ------------------------------------------------------------------
import { readFileSync } from "node:fs";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";

const vars = Object.fromEntries(
  readFileSync(new URL("../.env.crm.local", import.meta.url), "utf8")
    .split(/\r?\n/)
    .filter((l) => l && !l.startsWith("#") && l.includes("="))
    .map((l) => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim().replace(/^"|"$/g, "")])
);

const nextBin = createRequire(import.meta.url).resolve("next/dist/bin/next");
const child = spawn(process.execPath, [nextBin, "dev", "-p", process.env.PORT || "3100"], {
  stdio: "inherit",
  env: { ...process.env, ...vars, NEXT_DIST_DIR: ".next-crm" },
});
child.on("exit", (code) => process.exit(code ?? 0));
