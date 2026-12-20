import { REPO } from "./version";

export type Update = { version: string; url: string };

/** Compara versões no formato 1.2.3, com ou sem "v". */
export function newer(latest: string, current: string): boolean {
  const n = (v: string) =>
    v
      .replace(/^v/i, "")
      .split("-")[0]
      .split(".")
      .map((x) => parseInt(x, 10) || 0);
  const a = n(latest),
    b = n(current);
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const d = (a[i] || 0) - (b[i] || 0);
    if (d) return d > 0;
  }
  return false;
}

const SKIPPED = "se-versao-dispensada";

/** Consulta o último release publicado. Sem rede ou com erro, retorna null. */
export async function checkUpdate(
  current: string,
  get: typeof fetch = fetch,
): Promise<Update | null> {
  try {
    const r = await get(`https://api.github.com/repos/${REPO}/releases/latest`, {
      headers: { Accept: "application/vnd.github+json" },
    });
    if (!r.ok) return null;
    const j = await r.json();
    const tag = String(j.tag_name || "");
    if (!tag || j.draft || j.prerelease || !newer(tag, current)) return null;
    if (localStorage.getItem(SKIPPED) === tag) return null;
    return {
      version: tag.replace(/^v/i, ""),
      url: String(j.html_url || `https://github.com/${REPO}/releases/latest`),
    };
  } catch {
    return null;
  }
}

export function dismissUpdate(version: string) {
  try {
    localStorage.setItem(SKIPPED, "v" + version);
  } catch {}
}

export async function openLink(url: string) {
  try {
    const { isTauri } = await import("@tauri-apps/api/core");
    if (isTauri()) {
      const { openUrl } = await import("@tauri-apps/plugin-opener");
      return await openUrl(url);
    }
  } catch {}
  window.open(url, "_blank", "noopener");
}
