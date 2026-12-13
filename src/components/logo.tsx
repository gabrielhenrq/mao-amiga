import { cn } from "./ui";

/** Coração formado por duas mãos que se encontram. */
export function Logo({ className, mark }: { className?: string; mark?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2 text-xl font-black tracking-tight", className)}>
      <img src="/logo-mao-amiga.png" alt="" aria-hidden className="h-9 w-auto shrink-0" />
      {!mark && <span>Mão Amiga</span>}
    </span>
  );
}
