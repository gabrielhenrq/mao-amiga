import { CalendarDays, MapPin } from "lucide-react";
import { Link } from "react-router";
import { categories, taskKinds } from "../config/catalog";
import { formatDate, formatTime, plural } from "../lib/format";
import { seats } from "../services/actions";
import type { Action } from "../types";
import { cn, Meter } from "./ui";

export function ActionCard({ action, note }: { action: Action; note?: React.ReactNode }) {
  const category = categories[action.category];
  const { tasks, needed, taken, free } = seats(action);
  const open = tasks.filter((t) => t.free > 0);
  return (
    <li className="group relative flex animate-rise flex-col rounded-3xl bg-white p-5 shadow-sm ring-1 ring-ink/5 transition-shadow hover:shadow-lg sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <span className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-bold", category.tone)}><category.icon aria-hidden className="size-4" />{category.label}</span>
        {action.status === "cancelada" && <span className="rounded-full bg-ink/10 px-3 py-1 text-sm font-bold">Cancelada</span>}
      </div>
      <h3 className="mt-3 text-xl leading-snug font-extrabold">
        <Link to={`/acoes/${action.id}`} className="after:absolute after:inset-0 after:rounded-3xl group-hover:underline">{action.title}</Link>
      </h3>
      <p className="mt-1 text-ink/70">por {action.organizerName}</p>
      <div className="mt-4 space-y-1.5 text-ink/80">
        <p className="flex items-center gap-2"><CalendarDays aria-hidden className="size-5 shrink-0 text-coral-600" />{formatDate(action.date)}, {formatTime(action.start)} às {formatTime(action.end)}</p>
        <p className="flex items-center gap-2"><MapPin aria-hidden className="size-5 shrink-0 text-coral-600" /><span className="truncate">{action.city}</span></p>
      </div>
      {open.length > 0 && action.status === "aberta" && (
        <ul aria-label="Funções com vaga" className="mt-4 flex flex-wrap gap-2">
          {open.slice(0, 3).map((t) => { const Icon = taskKinds[t.kind].icon; return <li key={t.id} className="inline-flex items-center gap-1.5 rounded-full bg-cream px-3 py-1 text-sm font-semibold"><Icon aria-hidden className="size-4 text-coral-600" />{t.name}</li>; })}
          {open.length > 3 && <li className="px-1 py-1 text-sm font-semibold text-ink/60">+{open.length - 3}</li>}
        </ul>
      )}
      <div className="mt-auto pt-5">
        <Meter taken={taken} needed={needed} />
        <p className="mt-2 text-sm font-bold">{note ?? (free > 0 ? `Faltam ${plural(free, "pessoa", "pessoas")} de ${needed}` : "Equipe completa")}</p>
      </div>
    </li>
  );
}
