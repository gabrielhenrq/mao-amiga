import { ArrowLeft, MessageCircle, Pencil, UserMinus } from "lucide-react";
import { useState } from "react";
import { Link, useParams } from "react-router";
import { Alert, Button, buttonClass, Confirm, Empty, Meter, Spinner } from "../components/ui";
import { taskKinds } from "../config/catalog";
import { useAuth } from "../hooks/auth";
import { useLoad } from "../hooks/use-load";
import { formatDate, formatPhone, formatTime, isPast, whatsapp } from "../lib/format";
import { getAction, seats, setStatus } from "../services/actions";
import { listForAction, removeEnrollment } from "../services/enrollments";
import type { Enrollment } from "../types";

export function ManageAction() {
  const { id = "" } = useParams();
  const { user } = useAuth();
  const uid = user?.uid ?? "";
  const { data, loading, error, reload } = useLoad(async () => {
    const action = await getAction(id);
    if (!action || action.organizerId !== uid) return { action: null, people: [] };
    return { action, people: await listForAction(id, uid) };
  }, [id, uid]);
  const [removing, setRemoving] = useState<Enrollment | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [busy, setBusy] = useState(false);

  if (loading && !data) return <Spinner />;
  if (error) return <Alert>Não foi possível carregar os inscritos.</Alert>;
  if (!data?.action) return <Empty title="Você não organiza esta ação" text="Só quem criou a ação vê a lista de inscritos."><Link to="/perfil" className={buttonClass()}>Minhas ações</Link></Empty>;
  const { action, people } = data;
  const { tasks, needed, taken } = seats(action);
  const message = (p: Enrollment) => `Oi, ${p.name.split(" ")[0]}! Aqui é ${action.organizerName}, da ação "${action.title}" (${formatDate(action.date).toLowerCase()}, ${formatTime(action.start)}). Obrigado por se inscrever!`;

  const remove = async () => { if (!removing) return; setBusy(true); try { await removeEnrollment(removing); await reload(); } finally { setBusy(false); setRemoving(null); } };
  const toggle = async () => { setBusy(true); try { await setStatus(action.id, action.status === "aberta" ? "cancelada" : "aberta"); await reload(); } finally { setBusy(false); setCancelling(false); } };

  return (
    <div className="animate-rise space-y-8">
      <Link to={`/acoes/${action.id}`} className="inline-flex min-h-11 items-center gap-2 font-bold"><ArrowLeft aria-hidden className="size-5" />Ver a ação</Link>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-bold text-coral-700">{formatDate(action.date)}, {formatTime(action.start)} às {formatTime(action.end)}</p>
          <h1 className="mt-1 text-3xl font-black tracking-tight sm:text-4xl">{action.title}</h1>
          <p className="mt-2 text-lg text-ink/70">{taken} de {needed} pessoas inscritas{action.status === "cancelada" && ". Ação cancelada"}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to={`/acoes/${action.id}/editar`} className={buttonClass("secondary")}><Pencil aria-hidden className="size-5" />Editar</Link>
          {!isPast(action.date) && <Button variant={action.status === "aberta" ? "ghost" : "primary"} onClick={() => setCancelling(true)}>{action.status === "aberta" ? "Cancelar ação" : "Reabrir ação"}</Button>}
        </div>
      </header>

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-sun-100 p-5">
        <div>
          <p className="font-black text-sun-800">Plano gratuito demonstrativo</p>
          <p className="mt-1 text-ink/80">Até 10 voluntários por ação. Planos pagos permitem mobilizar grupos maiores.</p>
        </div>
        <Link to="/planos" className={buttonClass("secondary")}>Conhecer planos</Link>
      </section>

      {tasks.map((t) => {
        const group = people.filter((p) => p.taskId === t.id);
        const Icon = taskKinds[t.kind].icon;
        return (
          <section key={t.id} aria-labelledby={`f-${t.id}`} className="rounded-3xl bg-white p-5 ring-1 ring-ink/5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id={`f-${t.id}`} className="flex items-center gap-2 text-xl font-black"><Icon aria-hidden className="size-6 text-coral-600" />{t.name}</h2>
              <p className="font-bold">{t.taken} de {t.needed}</p>
            </div>
            <Meter taken={t.taken} needed={t.needed} className="mt-3" />
            {group.length ? (
              <ul className="mt-4 divide-y divide-ink/8">
                {group.map((p) => (
                  <li key={p.id} className="flex flex-wrap items-center gap-3 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="font-extrabold">{p.name}</p>
                      <p className="text-ink/70">{formatPhone(p.phone)}</p>
                      {p.note && <p className="mt-1 rounded-xl bg-cream px-3 py-2 text-sm">“{p.note}”</p>}
                    </div>
                    <a href={whatsapp(p.phone, message(p))} target="_blank" rel="noreferrer" className={buttonClass("secondary", "min-h-11 px-4")}><MessageCircle aria-hidden className="size-5 text-leaf-600" />WhatsApp<span className="sr-only"> de {p.name}</span></a>
                    <Button variant="ghost" className="min-h-11 px-3 text-red-700" aria-label={`Remover ${p.name}`} onClick={() => setRemoving(p)}><UserMinus aria-hidden className="size-5" /></Button>
                  </li>
                ))}
              </ul>
            ) : <p className="mt-4 text-ink/60">Ninguém ainda.</p>}
          </section>
        );
      })}

      <Confirm open={!!removing} title={`Remover ${removing?.name ?? ""}?`} text="A vaga volta a ficar aberta. Se puder, avise a pessoa pelo WhatsApp antes." confirm="Remover" danger loading={busy} onConfirm={remove} onClose={() => setRemoving(null)} />
      <Confirm open={cancelling} title={action.status === "aberta" ? "Cancelar a ação?" : "Reabrir a ação?"}
        text={action.status === "aberta" ? "Ela some da lista e ninguém novo consegue se inscrever. Quem já se inscreveu vê o aviso no perfil; avise também pelo WhatsApp." : "Ela volta para a lista de ações abertas."}
        confirm={action.status === "aberta" ? "Cancelar ação" : "Reabrir"} danger={action.status === "aberta"} loading={busy} onConfirm={toggle} onClose={() => setCancelling(false)} />
    </div>
  );
}
