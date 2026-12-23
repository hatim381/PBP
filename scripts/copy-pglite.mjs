#!/usr/bin/env node
/**
 * Préversions sans DATABASE_URL : la base embarquée (PGLite) lit ses fichiers
 * à côté de son module, et le build ne les y copie pas. Sans eux, la fonction
 * serveur plante à chaque requête. En production (DATABASE_URL), rien à faire.
 */
import { cp, readdir, stat } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

if (process.env.DATABASE_URL?.trim()) process.exit(0);
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const from = join(root, "node_modules/@electric-sql/pglite/dist");
const to = join(root, ".vercel/output/functions/__server.func/_libs");
try {
  await stat(to);
} catch {
  console.log("[pglite] pas de sortie serveur, rien à copier");
  process.exit(0);
}
for (const f of await readdir(from)) {
  if (/\.(data|wasm)$/.test(f)) {
    await cp(join(from, f), join(to, f));
    console.log(`[pglite] ${f} copié`);
  }
}
