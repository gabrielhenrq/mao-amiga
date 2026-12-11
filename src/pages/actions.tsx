import { Search } from "lucide-react";
import { useState } from "react";
import { ActionCard } from "../components/action-card";
import { Alert, Button, cn, Empty, Spinner } from "../components/ui";
import { categories, categoryIds, taskKindIds, taskKinds } from "../config/catalog";
import { useAuth } from "../hooks/auth";
import { useLoad } from "../hooks/use-load";
import { listUpcoming, seats } from "../services/actions";
import type { Category, TaskKind } from "../types";

const normalize = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

const chip = (active: boolean) => cn("inline-flex min-h-11 items-center gap-2 rounded-full border px-4 font-bold transition-colors", active ? "border-ink bg-ink text-white" : "border-ink/15 bg-white hover:border-ink/40");

export function Actions() {
  const { profile } = useAuth();
  const { data, loading, error, reload } = useLoad(listUpcoming, []);
  const [category, setCategory] = useState<Category | "">("");
  const [kind, setKind] = useState<TaskKind | "">("");
  const [place, setPlace] = useState("");

  const term = normalize(place.trim());
  const shown = (data ?? []).filter((a) =>
    (!category || a.category === category)
    && (!kind || seats(a).tasks.some((t) => t.kind === kind && t.free > 0))
    && (!term || normalize(`${a.city} ${a.place} ${a.title}`).includes(term)));
  const clear = () => { setCategory(""); setKind(""); setPlace(""); };

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-black tracking-tight sm:text-4xl">Ações abertas</h1>
        <p className="mt-2 text-lg text-ink/70">Escolha uma ação e a função em que você quer ajudar.</p>
      </header>

      <section aria-label="Filtros" className="space-y-5 rounded-3xl bg-white p-5 ring-1 ring-ink/5 sm:p-6">
        <div className="relative">
          <label htmlFor="busca" className="sr-only">Cidade, bairro ou nome da ação</label>
          <Search aria-hidden className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-ink/40" />
          <input id="busca" type="search" value={place} onChange={(e) => setPlace(e.target.value)} placeholder={`Cidade, bairro ou nome da ação${profile ? `. Ex.: ${profile.city}` : ""}`}
            className="min-h-12 w-full rounded-2xl border border-ink/15 bg-cream pr-4 pl-12 placeholder:text-ink/45" />
        </div>
        <div>
          <h2 className="mb-2 font-extrabold">Posso ajudar com</h2>
          <div role="group" aria-label="Posso ajudar com" className="flex flex-wrap gap-2">
            {taskKindIds.map((k) => { const Icon = taskKinds[k].icon; return <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(kind === k ? "" : k)} className={chip(kind === k)}><Icon aria-hidden className="size-4" />{taskKinds[k].label}</button>; })}
          </div>
        </div>
        <div>
          <h2 className="mb-2 font-extrabold">Tipo de ação</h2>
          <div role="group" aria-label="Tipo de ação" className="flex flex-wrap gap-2">
            {categoryIds.map((c) => { const Icon = categories[c].icon; return <button key={c} type="button" aria-pressed={category === c} onClick={() => setCategory(category === c ? "" : c)} className={chip(category === c)}><Icon aria-hidden className="size-4" />{categories[c].label}</button>; })}
          </div>
        </div>
      </section>

      {loading ? <Spinner /> : error ? (
        <div className="space-y-4"><Alert>Não foi possível carregar as ações.</Alert><Button variant="secondary" onClick={reload}>Tentar de novo</Button></div>
      ) : (
        <section aria-label="Resultados">
          <p role="status" className="mb-4 font-bold">{shown.length === 1 ? "1 ação" : `${shown.length} ações`}</p>
          {shown.length ? <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{shown.map((a) => <ActionCard key={a.id} action={a} />)}</ul> : (
            <Empty title="Nenhuma ação com esses filtros" text={kind ? `Não há vaga aberta para “${taskKinds[kind].label}” agora. Tente outra função ou volte mais tarde.` : "Tente outra cidade ou tire um filtro."}>
              <Button variant="secondary" onClick={clear}>Limpar filtros</Button>
            </Empty>
          )}
        </section>
      )}
    </div>
  );
}
