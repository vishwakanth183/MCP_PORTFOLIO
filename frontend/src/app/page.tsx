import { cache, Suspense } from "react";
import CertificationsScroller from "@/components/CertificationsScroller";
import Chat from "@/components/Chat";
import CodingAvatar from "@/components/CodingAvatar";
import ContactForm from "@/components/ContactForm";
import Nav from "@/components/Nav";
import RoleRotator from "@/components/RoleRotator";
import ScrollReveal from "@/components/ScrollReveal";
import { HeroSkeleton, SectionsSkeleton } from "@/components/Skeletons";
import SkillsSection from "@/components/SkillsSection";
import {
  getPortfolio,
  type Experience,
  type Project,
  type PortfolioData,
} from "@/lib/api";
import { reveal } from "@/lib/reveal";

// Data stores dates as ISO (full "YYYY-MM-DD", partial "YYYY-MM", or just
// "YYYY") plus the literal string "Present". Render each with only as much
// precision as it actually carries — "March 9, 2026", "February 2024", or
// "2017" — rather than showing raw ISO strings in the UI.
function formatDate(value: string): string {
  const parts = value.split("-").map(Number);
  if (parts.length === 3 && parts.every((n) => !Number.isNaN(n))) {
    const [y, m, d] = parts;
    return new Date(y, m - 1, d).toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  }
  if (parts.length === 2 && parts.every((n) => !Number.isNaN(n))) {
    const [y, m] = parts;
    return new Date(y, m - 1, 1).toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    });
  }
  return value;
}

function formatRange(start: string, end: string) {
  if (!start && !end) return "";
  const formattedStart = start ? formatDate(start) : "?";
  const formattedEnd = end ? formatDate(end) : "Present";
  return `${formattedStart} – ${formattedEnd}`;
}

function SectionHeading({
  eyebrow,
  title,
}: {
  eyebrow: string;
  title: string;
}) {
  return (
    <div {...reveal()} className="flex flex-col gap-1">
      <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--accent-ink)]">
        <span className="h-px w-6 bg-gradient-to-r from-[var(--accent-from)] to-[var(--accent-to)]" />
        {eyebrow}
      </span>
      <h2 className="text-2xl font-bold sm:text-3xl">{title}</h2>
    </div>
  );
}

function Pill({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full border border-[var(--mint-strong)] bg-[var(--mint)] px-3 py-1 text-xs text-[var(--accent-ink)]">
      {children}
    </span>
  );
}



function ExperienceCard({ exp }: { exp: Experience }) {
  const positions = exp.positions ?? [];
  // A single position just re-states the company-level tenure with one
  // project — showing the aggregate summary/tech above AND the position's
  // own copy below is pure duplication. Only show the outer aggregate block
  // when there's more than one project to aggregate.
  const showAggregate = positions.length !== 1;

  return (
    <div {...reveal()} className="card card-hover flex flex-col gap-3 rounded-2xl p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <p className="font-semibold text-[var(--foreground)]">
            {positions.length > 0 ? exp.company : `${exp.role} · ${exp.company}`}
          </p>
          {exp.formerly && (
            <p className="text-xs text-[var(--muted)]">formerly {exp.formerly}</p>
          )}
        </div>
        <p className="text-xs text-[var(--muted)]">
          {formatRange(exp.start_date, exp.end_date)}
        </p>
      </div>

      {showAggregate && (
        <>
          {exp.summary && (
            <p className="text-sm text-[var(--muted)]">{exp.summary}</p>
          )}
          {exp.responsibilities.length > 0 && (
            <ul className="list-disc pl-5 text-sm text-[var(--muted)]">
              {exp.responsibilities.map((r, j) => (
                <li key={j}>{r}</li>
              ))}
            </ul>
          )}
          {exp.technologies.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {exp.technologies.map((t) => (
                <Pill key={t}>{t}</Pill>
              ))}
            </div>
          )}
        </>
      )}
      {exp.achievements.length > 0 && (
        <ul className="list-disc pl-5 text-sm font-medium text-[var(--accent-ink)] marker:text-[var(--accent-via)]">
          {exp.achievements.map((a, j) => (
            <li key={j}>{a}</li>
          ))}
        </ul>
      )}

      {positions.length > 0 && (
        <div
          className={
            showAggregate
              ? "mt-2 flex flex-col gap-4 border-l-2 border-[var(--mint-strong)] pl-5"
              : "flex flex-col gap-4"
          }
        >
          {positions.map((pos, i) => (
            <div key={i} className="flex flex-col gap-2">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-medium text-[var(--foreground)]">
                  {pos.project}
                  <span className="text-[var(--muted)]"> · {pos.role}</span>
                </p>
                <p className="text-xs text-[var(--muted)]">
                  {formatRange(pos.start_date, pos.end_date)}
                </p>
              </div>
              {pos.summary && (
                <p className="text-sm text-[var(--muted)]">{pos.summary}</p>
              )}
              {pos.responsibilities.length > 0 && (
                <ul className="list-disc pl-5 text-sm text-[var(--muted)]">
                  {pos.responsibilities.map((r, j) => (
                    <li key={j}>{r}</li>
                  ))}
                </ul>
              )}
              {pos.technologies.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {pos.technologies.map((t) => (
                    <Pill key={t}>{t}</Pill>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ProjectCard({
  project,
  variant = "professional",
  showCode = true,
  delay = 0,
}: {
  project: Project;
  variant?: "professional" | "personal";
  showCode?: boolean;
  delay?: number;
}) {
  const isPersonal = variant === "personal";
  const codeUrl = showCode ? project.links.github : "";

  return (
    <div
      {...reveal(delay)}
      className={
        isPersonal
          ? "card card-hover flex flex-col gap-2 rounded-2xl !border-[var(--mint-strong)] !bg-gradient-to-br from-[var(--mint)] to-white p-6"
          : "card card-hover flex flex-col gap-2 rounded-2xl p-6"
      }
    >
      <p className="font-semibold text-[var(--foreground)]">{project.name}</p>
      {project.company && project.company !== "Personal Project" && (
        <p className="text-xs font-medium text-[var(--accent-ink)]">{project.company}</p>
      )}
      <p className="text-sm text-[var(--muted)]">{project.description}</p>
      {isPersonal && project.features.length > 0 && (
        <ul className="list-disc pl-5 text-sm text-[var(--muted)]">
          {project.features.slice(0, 3).map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      )}
      {project.technologies.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {project.technologies.map((t) =>
            isPersonal ? (
              <span
                key={t}
                className="rounded-full border border-[var(--accent-via)]/30 bg-white px-3 py-1 text-xs text-[var(--accent-ink)]"
              >
                {t}
              </span>
            ) : (
              <Pill key={t}>{t}</Pill>
            )
          )}
        </div>
      )}
      {(project.links.live || codeUrl) && (
        <div className="mt-auto flex gap-4 pt-3 text-sm">
          {project.links.live && (
            <a
              href={project.links.live}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[var(--foreground)] underline underline-offset-4 hover:text-[var(--accent-ink)]"
            >
              Live ↗
            </a>
          )}
          {codeUrl && (
            <a
              href={codeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[var(--foreground)] underline underline-offset-4 hover:text-[var(--accent-ink)]"
            >
              Code ↗
            </a>
          )}
        </div>
      )}
    </div>
  );
}

// One fetch per request, shared by every streamed section below (React's
// cache dedupes it). A failure resolves to null instead of throwing so each
// section can degrade on its own rather than taking down the whole page.
const loadPortfolio = cache(async (): Promise<PortfolioData | null> => {
  try {
    return await getPortfolio();
  } catch {
    return null;
  }
});

async function HeroContent() {
  const data = await loadPortfolio();
  if (!data) {
    return (
      <div className="flex flex-col items-center gap-4">
        <div className="avatar-float">
          <CodingAvatar className="avatar-ring h-36 w-36 sm:h-40 sm:w-40" />
        </div>
        <p className="max-w-md text-sm text-red-600">
          Couldn&apos;t load the portfolio details right now. Please refresh in
          a moment.
        </p>
      </div>
    );
  }

  const { profile, experience, target_roles } = data;
  const latestRole = experience[0];

  return (
    <div className="hero-stagger relative flex flex-col items-center gap-6">
      <div className="avatar-float">
        <CodingAvatar className="avatar-ring h-36 w-36 sm:h-40 sm:w-40" />
      </div>

      <p className="text-sm text-[var(--muted)]">Hello! I&apos;m</p>
      <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
        <span className="gradient-text">{profile.name}</span>
      </h1>

      <p className="text-lg text-[var(--muted)] sm:text-xl">
        <RoleRotator roles={target_roles} />
      </p>

      <p className="max-w-xl text-sm leading-6 text-[var(--muted)] sm:text-base">
        {profile.summary}
      </p>

      {latestRole && (
        <p className="text-sm text-[var(--muted)]">
          Currently building at{" "}
          <span className="font-semibold text-[var(--foreground)]">
            {latestRole.company}
          </span>
        </p>
      )}

      <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
        <a
          href="#chat"
          className="btn-primary rounded-full px-5 py-2.5 text-sm font-semibold shadow-lg shadow-emerald-600/25 transition-transform hover:-translate-y-0.5 hover:scale-105"
        >
          Ask my AI assistant
        </a>
        {profile.github && (
          <a
            href={profile.github}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border border-[var(--border)] bg-white px-5 py-2.5 text-sm font-medium text-[var(--foreground)] transition-all hover:-translate-y-0.5 hover:border-[var(--accent-via)] hover:text-[var(--accent-ink)]"
          >
            GitHub
          </a>
        )}
        {profile.linkedin && (
          <a
            href={profile.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border border-[var(--border)] bg-white px-5 py-2.5 text-sm font-medium text-[var(--foreground)] transition-all hover:-translate-y-0.5 hover:border-[var(--accent-via)] hover:text-[var(--accent-ink)]"
          >
            LinkedIn
          </a>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-3 text-xs text-[var(--muted)]">
        {profile.location && <span>{profile.location}</span>}
        {profile.total_experience_years > 0 && (
          <>
            <span className="opacity-40">•</span>
            <span>{profile.total_experience_years}+ years experience</span>
          </>
        )}
      </div>
    </div>
  );
}

async function MainSections() {
  const data = await loadPortfolio();
  if (!data) return null;

  const { skills, system_design, experience, projects, certifications } = data;
  const professionalProjects = projects.filter(
    (p) => p.company !== "Personal Project"
  );
  const personalProjects = projects.filter(
    (p) => p.company === "Personal Project"
  );
  // Side-by-side cards look uneven when only some have a Code link (private
  // repos), so show Code only when every personal project has one.
  const showPersonalCode = personalProjects.every((p) => p.links.github);

  return (
    <>
      {/* Experience */}
      {experience.length > 0 && (
        <section id="experience" className="flex flex-col gap-8 py-16">
          <SectionHeading eyebrow="Career" title="Work Experience" />
          <div className="flex flex-col gap-5">
            {experience.map((exp, i) => (
              <ExperienceCard key={i} exp={exp} />
            ))}
          </div>
        </section>
      )}

      {/* Projects */}
      {professionalProjects.length > 0 && (
        <section id="projects" className="flex flex-col gap-8 py-16">
          <SectionHeading eyebrow="Professional Work" title="Projects" />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {professionalProjects.map((p, i) => (
              <ProjectCard key={i} project={p} delay={(i % 2) * 120} />
            ))}
          </div>
        </section>
      )}

      {/* Personal Projects */}
      {personalProjects.length > 0 && (
        <section id="personal-projects" className="flex flex-col gap-8 py-16">
          <SectionHeading eyebrow="Side builds" title="Personal Projects" />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {personalProjects.map((p, i) => (
              <ProjectCard
                key={i}
                project={p}
                variant="personal"
                showCode={showPersonalCode}
                delay={(i % 2) * 120}
              />
            ))}
          </div>
        </section>
      )}

      {/* Skills */}
      <section id="skills" className="flex flex-col gap-8 py-16">
        <SectionHeading eyebrow="Toolbox" title="Skills" />
        <SkillsSection
          skills={skills}
          systemDesign={system_design}
          experience={experience}
          projects={projects}
          certifications={certifications}
        />
      </section>

      {/* Certifications */}
      {certifications.length > 0 && (
        <section id="certifications" className="flex flex-col gap-8 py-16">
          <SectionHeading eyebrow="Credentials" title="Certifications" />
          <p {...reveal()} className="-mt-4 text-xs text-[var(--muted)]">
            Anthropic, Google Cloud and Microsoft credentials highlighted —
            tap any card to open its verification link.
          </p>
          <div {...reveal()}>
            <CertificationsScroller certifications={certifications} />
          </div>
        </section>
      )}
    </>
  );
}

async function ChatHeading() {
  const data = await loadPortfolio();
  return (
    <SectionHeading
      eyebrow="MCP-powered"
      title={data ? `Ask about ${data.profile.name}` : "Ask my AI assistant"}
    />
  );
}

async function FooterLinks() {
  const data = await loadPortfolio();
  if (!data) return null;
  const { profile, target_roles } = data;

  return (
    <>
      {target_roles.length > 0 && (
        <p className="text-sm text-[var(--muted)]">
          Open to roles as {target_roles.join(", ")}.
        </p>
      )}
      <div className="flex flex-wrap items-center justify-center gap-4 text-sm">
        {/* profile.website is this site itself, so it's left to the chat. */}
        {profile.linkedin && (
          <a
            href={profile.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--foreground)] underline underline-offset-4 hover:text-[var(--accent-ink)]"
          >
            LinkedIn
          </a>
        )}
        {profile.github && (
          <a
            href={profile.github}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--foreground)] underline underline-offset-4 hover:text-[var(--accent-ink)]"
          >
            GitHub
          </a>
        )}
      </div>
    </>
  );
}

async function FooterCopyright() {
  const data = await loadPortfolio();
  const year = new Date().getFullYear();
  return (
    <p className="mt-6 text-xs text-[var(--muted)]">
      © {year}
      {data ? ` ${data.profile.name}` : ""}. Built with Next.js, FastAPI and
      MCP.
    </p>
  );
}

// The page shell (nav, hero frame, chat, contact form) renders immediately;
// everything that needs MCP data streams in behind its own <Suspense>, so a
// slow backend (e.g. a free-tier cold start) shows skeletons, not a blank page.
export default function Home() {
  return (
    <div className="flex flex-1 flex-col bg-[var(--background)]">
      <Nav initials="VK" />

      {/* Hero */}
      <section
        id="home"
        className="relative flex w-full flex-col items-center gap-6 overflow-hidden px-6 pb-20 pt-20 text-center sm:pt-28"
      >
        <div className="glow-orb -left-20 top-10 h-72 w-72 bg-[var(--accent-via)] lg:left-[10%]" />
        <div className="glow-orb orb-alt -right-16 top-40 h-72 w-72 bg-[#a3e635] lg:right-[10%]" />

        <Suspense fallback={<HeroSkeleton />}>
          <HeroContent />
        </Suspense>
      </section>

      <div className="mx-auto grid w-full max-w-6xl gap-x-10 px-6 lg:grid-cols-[minmax(0,1fr)_400px]">
        <div className="flex min-w-0 flex-col">
          <Suspense fallback={<SectionsSkeleton />}>
            <MainSections />
          </Suspense>
        </div>

        {/* Chat — sticky alongside the content on large screens. Capped to
            the viewport height as a safety net for short viewports; the
            scrollbar is hidden here (wheel/trackpad still work) rather than
            styled, since this sticky container doesn't respect
            ::-webkit-scrollbar-button the way the main page scrollbar does.
            The visible, arrow-free scroll affordance is the chat message
            list itself (Chat.tsx), which is what actually grows over time —
            this outer cap should rarely engage at all with tighter padding.
            The chat itself is outside every Suspense boundary, so it's
            usable while the portfolio sections are still loading. */}
        <aside
          id="chat"
          className="thin-scrollbar min-w-0 overscroll-contain py-8 lg:sticky lg:top-24 lg:h-fit lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto lg:py-8"
        >
          <div className="flex flex-col gap-4">
            <Suspense
              fallback={
                <SectionHeading
                  eyebrow="MCP-powered"
                  title="Ask my AI assistant"
                />
              }
            >
              <ChatHeading />
            </Suspense>
            <div {...reveal()}>
              <Chat />
            </div>
          </div>
        </aside>
      </div>

      {/* Contact / Footer */}
      <footer
        id="contact"
        className="border-t border-[var(--border)] bg-gradient-to-b from-[var(--background-soft)] to-[var(--mint)] px-6 py-16 text-center"
      >
        <div {...reveal()} className="mx-auto flex max-w-2xl flex-col items-center gap-4">
          <h2 className="text-2xl font-bold">Let&apos;s connect</h2>
          <Suspense fallback={null}>
            <FooterLinks />
          </Suspense>

          <ContactForm />

          <Suspense fallback={null}>
            <FooterCopyright />
          </Suspense>
        </div>
      </footer>

      <ScrollReveal />
    </div>
  );
}
