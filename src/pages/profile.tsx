import { LogOut, MapPin, Megaphone, Pencil, Phone } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link } from "react-router";
import { ActionCard } from "../components/action-card";
import { Alert, Button, buttonClass, Empty, Input, Spinner } from "../components/ui";
import { useAuth } from "../hooks/auth";
import { useLoad } from "../hooks/use-load";
import { formatPhone, isPast, isPhone, plural } from "../lib/format";
import { getAction, listByOrganizer, seats } from "../services/actions";
import { listForVolunteer } from "../services/enrollments";
import { logout, saveProfile } from "../services/users";
import type { Action, UserProfile } from "../types";

export function Profile() {
  const { profile } = useAuth();
  if (!profile) return null;
  return (
    <div className="animate-rise space-y-10">
      <Card profile={profile} />
      {profile.role === "organizador" && <OrganizerPlan />}
      {profile.role === "organizador" && <MyActions uid={profile.id} />}
      <Participations uid={profile.id} />
    </div>
  );
}

function OrganizerPlan() {
  return (
    <section aria-labelledby="plano-atual" className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-sun-100 p-5 sm:p-6">
      <div>
        <p className="text-sm font-extrabold uppercase tracking-wide text-sun-800">Plano demonstrativo</p>
        <h2 id="plano-atual" className="mt-1 text-xl font-black">Gratuito · até 10 voluntários por ação</h2>
        <p className="mt-1 text-ink/75">Precisa mobilizar mais pessoas? Compare as opções para organizadores.</p>
      </div>
      <Link to="/planos" className={buttonClass("secondary")}>Ver planos</Link>
    </section>
  );
}

function Card({ profile }: { profile: UserProfile }) {
  const { refresh } = useAuth();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: profile.name, phone: formatPhone(profile.phone), city: profile.city });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const role = profile.role === "organizador" ? (profile.kind === "instituicao" ? "Instituição organizadora" : "Organiza ações") : "Voluntária ou voluntário";

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (form.name.trim().length < 2 || !isPhone(form.phone) || form.city.trim().length < 2) { setError("Confira nome, celular com DDD e cidade."); return; }
    setBusy(true); setError("");
    try { await saveProfile(profile.id, { name: form.name.trim(), phone: form.phone, city: form.city.trim() }); await refresh(); setEditing(false); }
    catch { setError("Não foi possível salvar."); }
    finally { setBusy(false); }
  };
  const becomeOrganizer = async () => { setBusy(true); try { await saveProfile(profile.id, { role: "organizador" }); await refresh(); } finally { setBusy(false); } };

  return (
    <section className="rounded-3xl bg-white p-6 ring-1 ring-ink/5 sm:p-8">
      {editing ? (
        <form onSubmit={save} className="space-y-5">
          <h1 className="text-2xl font-black">Editar perfil</h1>
          <Input label="Nome" maxLength={80} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <div className="grid gap-5 sm:grid-cols-2">
            <Input label="Celular (WhatsApp)" type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <Input label="Cidade" maxLength={60} value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
          </div>
          {error && <Alert>{error}</Alert>}
          <div className="flex gap-3"><Button type="submit" loading={busy}>Salvar</Button><Button variant="secondary" onClick={() => setEditing(false)}>Cancelar</Button></div>
        </form>
      ) : (
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div className="flex items-center gap-4">
            <span aria-hidden className="grid size-16 shrink-0 place-items-center rounded-full bg-coral-600 text-2xl font-black text-white">{profile.name.trim()[0]?.toUpperCase()}</span>
            <div>
              <h1 className="text-2xl font-black sm:text-3xl">{profile.name}</h1>
              <p className="font-bold text-coral-700">{role}</p>
              <p className="mt-1 flex flex-wrap gap-x-4 text-ink/70"><span className="flex items-center gap-1"><MapPin aria-hidden className="size-4" />{profile.city}</span><span className="flex items-center gap-1"><Phone aria-hidden className="size-4" />{formatPhone(profile.phone)}</span></p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => setEditing(true)}><Pencil aria-hidden className="size-5" />Editar</Button>
            <Button variant="ghost" onClick={logout}><LogOut aria-hidden className="size-5" />Sair</Button>
          </div>
          {profile.role === "voluntario" && (
            <div className="flex w-full flex-wrap items-center justify-between gap-3 rounded-2xl bg-sun-100 p-4">
              <p className="font-semibold text-sun-800">Também quer organizar uma ação, como uma distribuição de quentinhas?</p>
              <Button variant="secondary" loading={busy} onClick={becomeOrganizer}><Megaphone aria-hidden className="size-5" />Quero organizar</Button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

function MyActions({ uid }: { uid: string }) {
  const { data, loading } = useLoad(() => listByOrganizer(uid), [uid]);
  return (
    <section aria-labelledby="minhas">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <h2 id="minhas" className="text-2xl font-black">Ações que organizo</h2>
        <Link to="/acoes/nova" className={buttonClass("primary")}>Criar ação</Link>
      </div>
      {loading ? <Spinner /> : data?.length ? (
        <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {data.map((a) => { const s = seats(a); return <ActionCard key={a.id} action={a} note={isPast(a.date) ? "Já aconteceu" : `${s.taken} de ${s.needed} inscritos`} />; })}
        </ul>
      ) : <Empty title="Nenhuma ação criada" text="Crie a primeira e divida o trabalho em funções." />}
    </section>
  );
}

function Participations({ uid }: { uid: string }) {
  const { data, loading } = useLoad(async () => {
    const list = await listForVolunteer(uid);
    const actions = await Promise.all(list.map((e) => getAction(e.actionId)));
    return list.flatMap((e, i) => (actions[i] ? [{ enrollment: e, action: actions[i] as Action }] : [])).sort((a, b) => a.action.date.localeCompare(b.action.date));
  }, [uid]);
  const upcoming = data?.filter((p) => !isPast(p.action.date)) ?? [];
  const done = data?.filter((p) => isPast(p.action.date)) ?? [];
  const cards = (list: typeof upcoming) => (
    <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {list.map(({ enrollment, action }) => <ActionCard key={action.id} action={action} note={`Sua função: ${action.tasks[enrollment.taskId]?.name ?? "apoio"}`} />)}
    </ul>
  );
  return (
    <section aria-labelledby="participo" className="space-y-8">
      <div>
        <h2 id="participo" className="mb-4 text-2xl font-black">Minhas participações</h2>
        {loading ? <Spinner /> : upcoming.length ? cards(upcoming) : (
          <Empty title="Nenhuma participação marcada" text="Escolha uma ação e a função em que você quer ajudar."><Link to="/acoes" className={buttonClass()}>Ver ações</Link></Empty>
        )}
      </div>
      {done.length > 0 && <div><h3 className="mb-4 text-xl font-black">Já participei ({plural(done.length, "ação", "ações")})</h3>{cards(done)}</div>}
    </section>
  );
}
