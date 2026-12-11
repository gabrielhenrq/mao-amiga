import { ArrowLeft, CalendarDays, CheckCircle2, Clock, MapPin, Pencil, Users } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, useParams } from "react-router";
import { Alert, Button, buttonClass, cn, Confirm, Empty, Input, Meter, Spinner, Textarea } from "../components/ui";
import { categories, taskKinds } from "../config/catalog";
import { useAuth } from "../hooks/auth";
import { useLoad } from "../hooks/use-load";
import { formatDate, formatTime, isPast, isPhone, plural } from "../lib/format";
import { getAction, seats } from "../services/actions";
import { enroll, FullError, getMyEnrollment, removeEnrollment } from "../services/enrollments";
import type { Action, Enrollment } from "../types";

export function ActionDetail() {
  const { id = "" } = useParams();
  const { user } = useAuth();
  const { data, loading, reload } = useLoad(async () => {
    const action = await getAction(id);
    const mine = action && user ? await getMyEnrollment(id, user.uid) : null;
    return { action, mine };
  }, [id, user?.uid]);

  if (loading && !data) return <Spinner />;
  if (!data?.action) return <Empty title="Ação não encontrada" text="Ela pode ter sido removida."><Link to="/acoes" className={buttonClass()}>Ver ações</Link></Empty>;
  const { action, mine } = data;
  const category = categories[action.category];
  const { tasks, needed, taken, free } = seats(action);

  return (
    <article className="animate-rise space-y-8">
      <Link to="/acoes" className="inline-flex min-h-11 items-center gap-2 font-bold"><ArrowLeft aria-hidden className="size-5" />Todas as ações</Link>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="space-y-8">
          <header>
            <span className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-bold", category.tone)}><category.icon aria-hidden className="size-4" />{category.label}</span>
            <h1 className="mt-4 text-3xl leading-tight font-black tracking-tight text-balance sm:text-5xl">{action.title}</h1>
            <p className="mt-3 text-lg text-ink/70">Organizada por <strong className="text-ink">{action.organizerName}</strong>{action.organizerKind === "instituicao" ? ", instituição" : ""}</p>
          </header>
          <dl className="grid gap-4 rounded-3xl bg-white p-5 ring-1 ring-ink/5 sm:grid-cols-3 sm:p-6">
            {([[CalendarDays, "Quando", formatDate(action.date)], [Clock, "Horário", `${formatTime(action.start)} às ${formatTime(action.end)}`], [MapPin, "Onde", `${action.place}, ${action.city}`]] as const).map(([Icon, term, value]) => (
              <div key={term} className="flex gap-3"><Icon aria-hidden className="mt-0.5 size-6 shrink-0 text-coral-600" /><div><dt className="text-sm text-ink/60">{term}</dt><dd className="font-bold">{value}</dd></div></div>
            ))}
          </dl>
          <section>
            <h2 className="text-2xl font-black">Sobre a ação</h2>
            <p className="mt-3 max-w-prose text-lg whitespace-pre-line text-ink/85">{action.description}</p>
          </section>
          <section>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-2xl font-black">Quem precisamos</h2>
              <p className="font-bold text-ink/70">{taken} de {needed} pessoas</p>
            </div>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {tasks.map((t) => { const Icon = taskKinds[t.kind].icon; return (
                <li key={t.id} className="rounded-2xl bg-white p-4 ring-1 ring-ink/5">
                  <p className="flex items-center gap-2 font-extrabold"><Icon aria-hidden className="size-5 text-coral-600" />{t.name}</p>
                  <Meter taken={t.taken} needed={t.needed} className="mt-3" />
                  <p className="mt-2 text-sm font-semibold text-ink/70">{t.taken} de {t.needed}{t.free ? `, faltam ${t.free}` : ", completo"}</p>
                </li>
              ); })}
            </ul>
          </section>
        </div>
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <Panel action={action} mine={mine} free={free} onChange={reload} />
        </aside>
      </div>
    </article>
  );
}

function Panel({ action, mine, free, onChange }: { action: Action; mine: Enrollment | null; free: number; onChange(): Promise<void> }) {
  const { user, profile } = useAuth();
  const box = (children: React.ReactNode) => <div className="space-y-4 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-ink/5">{children}</div>;

  if (user && action.organizerId === user.uid) return box(<>
    <h2 className="text-xl font-black">Esta ação é sua</h2>
    {action.status === "cancelada" && <p className="font-bold text-red-800">Cancelada. Ninguém novo consegue se inscrever.</p>}
    <Link to={`/acoes/${action.id}/inscritos`} className={buttonClass("primary", "w-full")}><Users aria-hidden className="size-5" />Ver inscritos</Link>
    <Link to={`/acoes/${action.id}/editar`} className={buttonClass("secondary", "w-full")}><Pencil aria-hidden className="size-5" />Editar ação</Link>
  </>);
  if (mine) return box(<Enrolled action={action} mine={mine} onChange={onChange} />);
  if (action.status === "cancelada") return box(<p className="text-lg font-bold">Esta ação foi cancelada por quem organizava.</p>);
  if (isPast(action.date)) return box(<p className="text-lg font-bold">Esta ação já aconteceu. Obrigado a quem participou.</p>);
  if (!free) return box(<><p className="text-lg font-bold">Todas as vagas foram preenchidas.</p><Link to="/acoes" className={buttonClass("secondary", "w-full")}>Ver outras ações</Link></>);
  if (!user || !profile) return box(<>
    <h2 className="text-xl font-black">Quer ajudar?</h2>
    <p className="text-ink/75">Crie uma conta ou entre para escolher sua função.</p>
    <Link to="/cadastro" state={{ from: `/acoes/${action.id}` }} className={buttonClass("primary", "w-full")}>Criar conta</Link>
    <Link to="/entrar" state={{ from: `/acoes/${action.id}` }} className={buttonClass("secondary", "w-full")}>Já tenho conta</Link>
  </>);
  return box(<EnrollForm action={action} onDone={onChange} />);
}

function EnrollForm({ action, onDone }: { action: Action; onDone(): Promise<void> }) {
  const { user, profile } = useAuth();
  const open = seats(action).tasks.filter((t) => t.free > 0);
  const [taskId, setTaskId] = useState(open.length === 1 ? open[0].id : "");
  const [phone, setPhone] = useState(profile?.phone ?? "");
  const [note, setNote] = useState("");
  const [tried, setTried] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const errors = { task: taskId ? "" : "Escolha uma função.", phone: isPhone(phone) ? "" : "Informe um celular com DDD." };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setTried(true); setError("");
    if (!user || !profile || errors.task || errors.phone) return;
    setBusy(true);
    try { await enroll(action, user.uid, { taskId, name: profile.name, phone, note }); await onDone(); }
    catch (err) { setError(err instanceof FullError ? err.message : "Não foi possível concluir a inscrição. Tente de novo."); await onDone(); }
    finally { setBusy(false); }
  };

  return (
    <form noValidate onSubmit={submit} className="space-y-5">
      <h2 className="text-xl font-black">Quero ajudar</h2>
      <fieldset>
        <legend className="mb-2 font-bold">Com o quê?</legend>
        <div className="space-y-2">
          {open.map((t) => { const Icon = taskKinds[t.kind].icon; return (
            <label key={t.id} className={cn("flex min-h-14 cursor-pointer items-center gap-3 rounded-2xl border-2 px-4 py-3 has-focus-visible:outline-3 has-focus-visible:outline-coral-600", taskId === t.id ? "border-coral-600 bg-coral-50" : "border-ink/10 hover:border-ink/30")}>
              <input type="radio" name="funcao" className="sr-only" checked={taskId === t.id} onChange={() => setTaskId(t.id)} />
              <Icon aria-hidden className="size-6 shrink-0 text-coral-600" />
              <span className="flex-1"><span className="block font-extrabold">{t.name}</span><span className="text-sm text-ink/65">{plural(t.free, "vaga", "vagas")}</span></span>
              {taskId === t.id && <CheckCircle2 aria-hidden className="size-6 text-coral-600" />}
            </label>
          ); })}
        </div>
        {tried && errors.task && <p role="alert" className="mt-2 text-sm font-semibold text-red-700">{errors.task}</p>}
      </fieldset>
      <Input label="Celular (WhatsApp)" type="tel" inputMode="tel" value={phone} error={tried ? errors.phone : ""} onChange={(e) => setPhone(e.target.value)} />
      <Textarea label="Recado para quem organiza" hint="Opcional. Ex.: tenho moto própria e posso das 11h às 13h." rows={3} maxLength={280} value={note} onChange={(e) => setNote(e.target.value)} />
      {error && <Alert>{error}</Alert>}
      <Button type="submit" loading={busy} className="w-full">Confirmar inscrição</Button>
      <p className="text-sm text-ink/65">Seu nome e celular ficam visíveis só para quem organiza esta ação.</p>
    </form>
  );
}

function Enrolled({ action, mine, onChange }: { action: Action; mine: Enrollment; onChange(): Promise<void> }) {
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const task = action.tasks[mine.taskId];
  const leave = async () => { setBusy(true); try { await removeEnrollment(mine); await onChange(); } finally { setBusy(false); setAsking(false); } };
  return (
    <>
      <p role="status" className="flex items-center gap-2 text-xl font-black text-leaf-800"><CheckCircle2 aria-hidden className="size-7" />Você está na equipe</p>
      <p className="text-lg">Função: <strong>{task?.name ?? "removida pelo organizador"}</strong></p>
      {action.status === "cancelada"
        ? <p className="font-bold text-red-800">Mas atenção: quem organizava cancelou esta ação.</p>
        : <p className="text-ink/75">{action.organizerName} vai falar com você pelo WhatsApp para combinar os detalhes.</p>}
      {!isPast(action.date) && <Button variant="secondary" className="w-full" onClick={() => setAsking(true)}>Não vou poder ir</Button>}
      <Confirm open={asking} title="Sair desta ação?" text="Sua vaga fica livre para outra pessoa. Se puder, avise quem organiza." confirm="Sair da ação" danger loading={busy} onConfirm={leave} onClose={() => setAsking(false)} />
    </>
  );
}
