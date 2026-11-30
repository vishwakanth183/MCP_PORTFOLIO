import snapshot from "@/data/portfolio.snapshot.json";
import { API_BASE_URL, type PortfolioData } from "@/lib/api";

// Mirrors server/portfolio_data.py: full years since the full-time start
// date, floored to one decimal so the figure never overstates experience.
function experienceYears(start: string, today = new Date()): number {
  const [y, m, d] = start.split("-").map(Number);
  const startUtc = Date.UTC(y, m - 1, d);
  const todayUtc = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  const days = Math.round((todayUtc - startUtc) / 86_400_000);
  return Math.floor((days / 365.25) * 10) / 10;
}

// The same shape GET /api/portfolio returns, built from the bundled copy of
// data/portfolio.json (synced by scripts/sync-portfolio.mjs).
function fromSnapshot(): PortfolioData {
  const data = structuredClone(snapshot) as unknown as PortfolioData & {
    profile: { career_start_date?: string };
  };
  const start = data.profile.career_start_date;
  if (start) {
    const years = experienceYears(start);
    data.profile.total_experience_years = years;
    data.profile.summary = data.profile.summary.replace("{years}", String(years));
  }
  return {
    profile: data.profile,
    skills: data.skills,
    system_design: data.system_design,
    experience: data.experience,
    projects: data.projects,
    target_roles: data.target_roles,
    certifications: data.certifications,
  };
}

// Prefer the live MCP resources, but never let a sleeping backend hold up
// the page: if it doesn't answer quickly, render the snapshot instead. The
// page is statically generated and revalidated in the background, so
// visitors always get cached HTML immediately either way.
export async function loadPortfolio(): Promise<PortfolioData> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/portfolio`, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(5000),
    });
    if (res.ok) return (await res.json()) as PortfolioData;
  } catch {
    // Backend asleep or unreachable — fall through to the snapshot.
  }
  return fromSnapshot();
}
