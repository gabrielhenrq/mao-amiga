import { cn } from "./ui";

/** Coração formado por duas mãos que se encontram. */
export function Logo({ className, mark }: { className?: string; mark?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2 text-xl font-black tracking-tight", className)}>
      <svg aria-hidden viewBox="0 0 64 64" className="size-9 shrink-0">
        <rect width="64" height="64" rx="18" fill="var(--color-coral-600)" />
        <path d="M32 50S14 39 14 26a9 9 0 0 1 18-3 9 9 0 0 1 18 3c0 13-18 24-18 24Z" fill="#fff8f0" />
        <path d="M22 34c4 0 6 2 10 2s6-2 10-2" fill="none" stroke="var(--color-coral-600)" strokeWidth="4" strokeLinecap="round" />
      </svg>
      {!mark && <span>Mão Amiga</span>}
    </span>
  );
}
