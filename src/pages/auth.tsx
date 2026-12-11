import { HandHeart, Megaphone } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from "react-router";
import { Logo } from "../components/logo";
import { Alert, Button, cn, Input } from "../components/ui";
import { useAuth } from "../hooks/auth";
import { isPhone } from "../lib/format";
import { authError, login, signup } from "../services/users";
import type { Kind, Role } from "../types";

function AuthCard({ title, text, children }: { title: string; text: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-lg animate-rise rounded-3xl bg-white p-6 shadow-sm ring-1 ring-ink/5 sm:p-10">
      <Logo mark />
      <h1 className="mt-5 text-3xl font-black tracking-tight">{title}</h1>
      <p className="mt-2 text-ink/70">{text}</p>
      <div className="mt-7">{children}</div>
    </div>
  );
}

/** Para onde voltar: a página que pediu login, ou a lista de ações. */
const useDestination = () => (useLocation().state as { from?: string } | null)?.from ?? "/acoes";

export function Login() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const to = useDestination();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  if (user && profile) return <Navigate to={to} replace />;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(""); setBusy(true);
    try { await login(form.email, form.password); navigate(to, { replace: true }); }
    catch (err) { setError(authError(err)); setBusy(false); }
  };
  return (
    <AuthCard title="Que bom ver você" text="Entre para se inscrever em ações ou cuidar das suas.">
      <form onSubmit={submit} className="space-y-5">
        <Input label="E-mail" type="email" autoComplete="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <Input label="Senha" type="password" autoComplete="current-password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        {error && <Alert>{error}</Alert>}
        <Button type="submit" loading={busy} className="w-full">Entrar</Button>
      </form>
      <p className="mt-6 text-center">Ainda não tem conta? <Link to="/cadastro" state={{ from: to }} className="font-bold text-coral-700 underline underline-offset-4">Criar conta</Link></p>
    </AuthCard>
  );
}

const roles: { id: Role; title: string; text: string; icon: typeof HandHeart }[] = [
  { id: "voluntario", title: "Quero ajudar", text: "Encontrar ações e me inscrever", icon: HandHeart },
  { id: "organizador", title: "Organizo ações", text: "Criar ações e montar a equipe", icon: Megaphone },
];

export function Signup() {
  const { user, profile, refresh } = useAuth();
  const navigate = useNavigate();
  const to = useDestination();
  const [params] = useSearchParams();
  const [role, setRole] = useState<Role>(params.get("perfil") === "organizador" ? "organizador" : "voluntario");
  const [kind, setKind] = useState<Kind>("pessoa");
  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "", city: "" });
  const [tried, setTried] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  if (user && profile && !busy) return <Navigate to={to} replace />;

  const institution = role === "organizador" && kind === "instituicao";
  const errors = {
    name: form.name.trim().length < 2 ? (institution ? "Informe o nome da instituição." : "Informe seu nome.") : "",
    email: /^\S+@\S+\.\S+$/.test(form.email.trim()) ? "" : "Informe um e-mail válido.",
    password: form.password.length >= 6 ? "" : "Use pelo menos 6 caracteres.",
    phone: isPhone(form.phone) ? "" : "Informe um celular com DDD.",
    city: form.city.trim().length >= 2 ? "" : "Informe sua cidade.",
  };
  const field = (key: keyof typeof form) => ({ value: form[key], error: tried ? errors[key] : "", onChange: (e: { target: { value: string } }) => setForm({ ...form, [key]: e.target.value }) });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setTried(true); setError("");
    if (Object.values(errors).some(Boolean)) return;
    setBusy(true);
    try {
      await signup({ ...form, role, kind: role === "organizador" ? kind : "pessoa" });
      await refresh();
      navigate(role === "organizador" && to === "/acoes" ? "/acoes/nova" : to, { replace: true });
    } catch (err) { setError(authError(err)); setBusy(false); }
  };

  return (
    <AuthCard title="Criar conta" text="Leva um minuto. Seu telefone só aparece para quem organiza as ações em que você entrar.">
      <form noValidate onSubmit={submit} className="space-y-5">
        <fieldset>
          <legend className="mb-2 font-bold">Como você quer participar?</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {roles.map((r) => (
              <label key={r.id} className={cn("flex cursor-pointer gap-3 rounded-2xl border-2 p-4 transition-colors has-focus-visible:outline-3 has-focus-visible:outline-coral-600", role === r.id ? "border-coral-600 bg-coral-50" : "border-ink/10 hover:border-ink/30")}>
                <input type="radio" name="perfil" className="sr-only" checked={role === r.id} onChange={() => setRole(r.id)} />
                <r.icon aria-hidden className="mt-0.5 size-6 shrink-0 text-coral-600" />
                <span><span className="block font-extrabold">{r.title}</span><span className="text-sm text-ink/70">{r.text}</span></span>
              </label>
            ))}
          </div>
        </fieldset>
        {role === "organizador" && (
          <fieldset>
            <legend className="mb-2 font-bold">Você organiza como</legend>
            <div className="flex flex-wrap gap-2">
              {([["pessoa", "Pessoa"], ["instituicao", "Instituição ou coletivo"]] as const).map(([id, label]) => (
                <label key={id} className={cn("inline-flex min-h-11 cursor-pointer items-center rounded-full border px-4 font-bold has-focus-visible:outline-3 has-focus-visible:outline-coral-600", kind === id ? "border-ink bg-ink text-white" : "border-ink/15")}>
                  <input type="radio" name="tipo" className="sr-only" checked={kind === id} onChange={() => setKind(id)} />{label}
                </label>
              ))}
            </div>
          </fieldset>
        )}
        <Input label={institution ? "Nome da instituição ou coletivo" : "Seu nome"} autoComplete={institution ? "organization" : "name"} maxLength={80} {...field("name")} />
        <Input label="E-mail" type="email" autoComplete="email" {...field("email")} />
        <Input label="Senha" type="password" autoComplete="new-password" hint="Pelo menos 6 caracteres." {...field("password")} />
        <div className="grid gap-5 sm:grid-cols-2">
          <Input label="Celular (WhatsApp)" type="tel" inputMode="tel" autoComplete="tel-national" placeholder="(11) 91234-5678" {...field("phone")} />
          <Input label="Cidade" autoComplete="address-level2" maxLength={60} {...field("city")} />
        </div>
        {error && <Alert>{error}</Alert>}
        <Button type="submit" loading={busy} className="w-full">Criar conta</Button>
      </form>
      <p className="mt-6 text-center">Já tem conta? <Link to="/entrar" state={{ from: to }} className="font-bold text-coral-700 underline underline-offset-4">Entrar</Link></p>
    </AuthCard>
  );
}
