import { Minus, Plus, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { Alert, Button, buttonClass, cn, Empty, Input, Select, Spinner, Textarea } from "../components/ui";
import { categories, categoryIds, taskKindIds, taskKinds } from "../config/catalog";
import { useAuth } from "../hooks/auth";
import { useLoad } from "../hooks/use-load";
import { today } from "../lib/format";
import { createAction, getAction, updateAction, type ActionInput } from "../services/actions";
import type { Action, Category, Task, TaskKind } from "../types";

type Row = Task & { id: string; taken: number };

const newId = () => `t${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
const row = (kind: TaskKind, needed = 2): Row => ({ id: newId(), kind, name: taskKinds[kind].label, needed, order: 0, taken: 0 });

/** Criar e editar usam a mesma tela. */
export function ActionForm() {
  const { id } = useParams();
  const { user } = useAuth();
  const { data, loading } = useLoad(() => (id ? getAction(id) : Promise.resolve(null)), [id]);
  if (id && loading) return <Spinner />;
  if (id && (!data || data.organizerId !== user?.uid)) return <Empty title="Você não pode editar esta ação" text="Só quem criou a ação consegue mudar os dados."><Link to="/acoes" className={buttonClass()}>Ver ações</Link></Empty>;
  return <Form key={id ?? "nova"} action={data ?? undefined} />;
}

function Form({ action }: { action?: Action }) {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({
    title: action?.title ?? "", description: action?.description ?? "", category: action?.category ?? ("quentinhas" as Category),
    date: action?.date ?? "", start: action?.start ?? "", end: action?.end ?? "", place: action?.place ?? "", city: action?.city ?? profile?.city ?? "",
  });
  const [rows, setRows] = useState<Row[]>(() => action
    ? Object.entries(action.tasks).sort(([, a], [, b]) => a.order - b.order).map(([id, t]) => ({ ...t, id, taken: action.taken[id] ?? 0 }))
    : [row("cozinhar"), row("moto")]);
  const [tried, setTried] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (key: keyof typeof values) => ({ value: values[key], onChange: (e: { target: { value: string } }) => setValues({ ...values, [key]: e.target.value }) });
  const editRow = (id: string, patch: Partial<Row>) => setRows(rows.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  const unused = taskKindIds.filter((k) => !rows.some((r) => r.kind === k));

  const errors = {
    title: values.title.trim().length < 5 ? "Dê um título com pelo menos 5 letras." : "",
    description: values.description.trim().length < 20 ? "Conte em pelo menos uma frase o que vai acontecer." : "",
    date: !values.date ? "Escolha a data." : !action && values.date < today() ? "A data já passou." : "",
    start: values.start ? "" : "Informe o início.",
    end: !values.end ? "Informe o fim." : values.start && values.end <= values.start ? "O fim precisa ser depois do início." : "",
    place: values.place.trim().length < 5 ? "Informe o ponto de encontro." : "",
    city: values.city.trim().length < 2 ? "Informe a cidade." : "",
    tasks: !rows.length ? "Inclua pelo menos uma função." : rows.some((r) => r.name.trim().length < 2) ? "Dê um nome a cada função." : "",
  };
  const show = (key: keyof typeof errors) => (tried ? errors[key] : "");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setTried(true); setError("");
    if (!profile || Object.values(errors).some(Boolean)) {
      requestAnimationFrame(() => document.querySelector<HTMLElement>("[aria-invalid=true]")?.focus());
      return;
    }
    const input: ActionInput = {
      title: values.title.trim(), description: values.description.trim(), category: values.category, date: values.date,
      start: values.start, end: values.end, place: values.place.trim(), city: values.city.trim(),
      tasks: Object.fromEntries(rows.map((r, i) => [r.id, { kind: r.kind, name: r.name.trim(), needed: r.needed, order: i }])),
    };
    setBusy(true);
    try {
      const id = action ? (await updateAction(action.id, input), action.id) : await createAction(input, profile);
      navigate(`/acoes/${id}`);
    } catch (err) { console.error(err); setError("Não foi possível salvar. Confira os dados e tente de novo."); setBusy(false); }
  };

  return (
    <div className="mx-auto max-w-3xl animate-rise">
      <h1 className="text-3xl font-black tracking-tight sm:text-4xl">{action ? "Editar ação" : "Criar uma ação"}</h1>
      <p className="mt-2 text-lg text-ink/70">{action ? "Quem já se inscreveu continua na equipe." : "Divida o trabalho em funções: assim cada pessoa sabe onde pode ajudar."}</p>
      <form noValidate onSubmit={submit} className="mt-8 space-y-8">
        <section className="space-y-5 rounded-3xl bg-white p-5 ring-1 ring-ink/5 sm:p-7">
          <fieldset>
            <legend className="mb-2 font-bold">Tipo de ação</legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {categoryIds.map((c) => { const Icon = categories[c].icon; return (
                <label key={c} className={cn("flex min-h-14 cursor-pointer items-center gap-2 rounded-2xl border-2 px-3 font-bold has-focus-visible:outline-3 has-focus-visible:outline-coral-600", values.category === c ? "border-coral-600 bg-coral-50" : "border-ink/10 hover:border-ink/30")}>
                  <input type="radio" name="categoria" className="sr-only" checked={values.category === c} onChange={() => setValues({ ...values, category: c })} />
                  <Icon aria-hidden className="size-5 shrink-0 text-coral-600" />{categories[c].label}
                </label>
              ); })}
            </div>
          </fieldset>
          <Input label="Título" placeholder="Ex.: 150 quentinhas para a Praça da Sé" maxLength={90} error={show("title")} {...set("title")} />
          <Textarea label="Descrição" hint="O que vai acontecer, para quem e o que levar." rows={5} maxLength={1500} error={show("description")} {...set("description")} />
        </section>

        <section className="space-y-5 rounded-3xl bg-white p-5 ring-1 ring-ink/5 sm:p-7">
          <h2 className="text-xl font-black">Quando e onde</h2>
          <div className="grid gap-5 sm:grid-cols-3">
            <Input label="Data" type="date" min={action ? undefined : today()} error={show("date")} {...set("date")} />
            <Input label="Início" type="time" error={show("start")} {...set("start")} />
            <Input label="Fim" type="time" error={show("end")} {...set("end")} />
          </div>
          <div className="grid gap-5 sm:grid-cols-[2fr_1fr]">
            <Input label="Ponto de encontro" hint="Visível para todos. Se for sua casa, informe só a rua e combine o resto pelo WhatsApp." maxLength={160} error={show("place")} {...set("place")} />
            <Input label="Cidade" maxLength={60} error={show("city")} {...set("city")} />
          </div>
        </section>

        <section className="space-y-4 rounded-3xl bg-white p-5 ring-1 ring-ink/5 sm:p-7">
          <div>
            <h2 className="text-xl font-black">Funções e vagas</h2>
            <p className="mt-1 text-ink/70">De quem você precisa e quantas pessoas em cada função.</p>
          </div>
          <ul className="space-y-3">
            {rows.map((r) => (
              <li key={r.id} className="grid gap-3 rounded-2xl bg-cream p-4 sm:grid-cols-[1fr_1.3fr_auto_auto] sm:items-end">
                <Select label="Função" value={r.kind} onChange={(e) => { const kind = e.target.value as TaskKind; editRow(r.id, { kind, name: r.name === taskKinds[r.kind].label ? taskKinds[kind].label : r.name }); }}>
                  {taskKindIds.map((k) => <option key={k} value={k}>{taskKinds[k].label}</option>)}
                </Select>
                <Input label="Nome que aparece" maxLength={40} value={r.name} onChange={(e) => editRow(r.id, { name: e.target.value })} />
                <div>
                  <span id={`${r.id}-q`} className="mb-1.5 block font-bold">Pessoas</span>
                  <div role="group" aria-labelledby={`${r.id}-q`} className="flex items-center gap-1">
                    <button type="button" aria-label={`Menos uma pessoa em ${r.name}`} disabled={r.needed <= Math.max(1, r.taken)} onClick={() => editRow(r.id, { needed: r.needed - 1 })} className="grid size-12 place-items-center rounded-2xl border border-ink/15 bg-white disabled:opacity-40"><Minus aria-hidden className="size-5" /></button>
                    <output aria-live="polite" className="w-10 text-center text-xl font-black">{r.needed}</output>
                    <button type="button" aria-label={`Mais uma pessoa em ${r.name}`} disabled={r.needed >= 50} onClick={() => editRow(r.id, { needed: r.needed + 1 })} className="grid size-12 place-items-center rounded-2xl border border-ink/15 bg-white disabled:opacity-40"><Plus aria-hidden className="size-5" /></button>
                  </div>
                </div>
                <button type="button" aria-label={`Remover ${r.name}`} disabled={r.taken > 0} title={r.taken ? "Já tem gente inscrita nesta função" : undefined} onClick={() => setRows(rows.filter((x) => x.id !== r.id))}
                  className="grid size-12 place-items-center rounded-2xl text-red-700 hover:bg-red-50 disabled:opacity-30"><Trash2 aria-hidden className="size-5" /></button>
                {r.taken > 0 && <p className="text-sm font-semibold text-ink/65 sm:col-span-4">{r.taken} já inscrita(s): dá para aumentar as vagas, mas não remover a função.</p>}
              </li>
            ))}
          </ul>
          {show("tasks") && <p role="alert" className="font-semibold text-red-700">{errors.tasks}</p>}
          {rows.length < 8 && unused.length > 0 && <Button variant="secondary" onClick={() => setRows([...rows, row(unused[0], 1)])}><Plus aria-hidden className="size-5" />Adicionar função</Button>}
        </section>

        {error && <Alert>{error}</Alert>}
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Link to={action ? `/acoes/${action.id}` : "/acoes"} className={buttonClass("secondary")}>Cancelar</Link>
          <Button type="submit" loading={busy}>{action ? "Salvar alterações" : "Publicar ação"}</Button>
        </div>
      </form>
    </div>
  );
}
