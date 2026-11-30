// Copies the repo's single source of truth (data/portfolio.json) into the
// frontend as a build-time snapshot, so the page can render instantly
// without waiting on the MCP backend (which may be cold-starting on Render).
//
// Runs before `next dev` / `next build`. If the source isn't reachable (e.g.
// a build environment that only sees the frontend/ folder), the committed
// snapshot is kept as-is and the page's background refresh from the live
// MCP API still picks up any newer data.
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = resolve(here, "../../data/portfolio.json");
const target = resolve(here, "../src/data/portfolio.snapshot.json");

if (existsSync(source)) {
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(source, target);
  console.log("[sync-portfolio] snapshot updated from data/portfolio.json");
} else {
  console.log("[sync-portfolio] data/portfolio.json not found; keeping committed snapshot");
}
