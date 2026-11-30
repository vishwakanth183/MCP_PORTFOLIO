import CodingAvatar from "@/components/CodingAvatar";
import SlowLoadNotice from "@/components/SlowLoadNotice";

// Placeholders rendered instantly while the MCP-backed portfolio data
// streams in. Shapes roughly match the real sections so the swap doesn't
// shove the layout around.

function Bar({ className = "" }: { className?: string }) {
  return <div className={`skeleton rounded-full ${className}`} />;
}

export function HeroSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading portfolio"
      className="relative flex w-full flex-col items-center gap-6"
    >
      {/* The avatar is a static asset, so show the real one right away. */}
      <div className="avatar-float">
        <CodingAvatar className="avatar-ring h-36 w-36 sm:h-40 sm:w-40" />
      </div>
      <p className="text-sm text-[var(--muted)]">Hello! I&apos;m</p>
      <Bar className="h-10 w-72 sm:h-12 sm:w-96" />
      <Bar className="h-5 w-64" />
      <div className="flex w-full max-w-xl flex-col items-center gap-2.5">
        <Bar className="h-3.5 w-full" />
        <Bar className="h-3.5 w-11/12" />
        <Bar className="h-3.5 w-4/5" />
      </div>
      <div className="mt-2 flex gap-3">
        <a
          href="#chat"
          className="btn-primary rounded-full px-5 py-2.5 text-sm font-semibold shadow-lg shadow-emerald-600/25"
        >
          Ask my AI assistant
        </a>
        <Bar className="h-10 w-24" />
      </div>
      <SlowLoadNotice />
    </div>
  );
}

function CardSkeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div className="card flex flex-col gap-3 rounded-2xl p-6">
      <div className="flex items-center justify-between gap-4">
        <Bar className="h-4 w-40" />
        <Bar className="h-3 w-24" />
      </div>
      {Array.from({ length: lines }, (_, i) => (
        <Bar key={i} className={`h-3 ${i === lines - 1 ? "w-2/3" : "w-full"}`} />
      ))}
      <div className="flex gap-1.5 pt-1">
        <Bar className="h-6 w-16" />
        <Bar className="h-6 w-14" />
        <Bar className="h-6 w-20" />
      </div>
    </div>
  );
}

export function SectionsSkeleton() {
  return (
    <div aria-hidden="true" className="flex flex-col gap-8 py-16">
      <div className="flex flex-col gap-2">
        <Bar className="h-3 w-24" />
        <Bar className="h-7 w-56" />
      </div>
      <CardSkeleton lines={4} />
      <CardSkeleton />
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <CardSkeleton lines={2} />
        <CardSkeleton lines={2} />
      </div>
    </div>
  );
}
