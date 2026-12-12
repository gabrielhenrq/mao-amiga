import { ArrowRight, HandHeart, Megaphone, Users } from "lucide-react";
import { Link } from "react-router";
import { ActionCard } from "../components/action-card";
import { buttonClass, Spinner } from "../components/ui";
import { taskKindIds, taskKinds } from "../config/catalog";
import { useAuth } from "../hooks/auth";
import { useLoad } from "../hooks/use-load";
import { listUpcoming } from "../services/actions";

const steps = [
  { icon: Megaphone, title: "Alguém organiza", text: "Uma cozinheira, um coletivo ou uma instituição cria a ação e diz o que precisa: quem cozinhe, quem entregue, quem embale." },
  { icon: HandHeart, title: "Você escolhe como ajudar", text: "Veja as ações perto de você e se inscreva na função que combina com o que você sabe e com o que você tem." },
  { icon: Users, title: "Todo mundo se encontra", text: "Quem organiza vê a equipe completa e combina os detalhes pelo WhatsApp." },
];

export function Home() {
  const { user, profile } = useAuth();
  const { data, loading } = useLoad(listUpcoming, []);
  return (
    <div className="space-y-16 sm:space-y-24">
      <section className="grid items-center gap-10 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <p className="inline-flex rounded-full bg-sun-100 px-4 py-1.5 font-bold text-sun-800">Solidariedade que se organiza</p>
          <h1 className="mt-5 text-4xl leading-[1.05] font-black tracking-tight text-balance sm:text-6xl">Quem quer ajudar encontra quem está ajudando.</h1>
          <p className="mt-5 max-w-xl text-lg text-ink/75 sm:text-xl">A cozinheira que faz quentinhas encontra o motoboy que entrega. O coletivo que arrecada roupas encontra quem separa. Cada pessoa ajuda com o que sabe fazer.</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link to="/acoes" className={buttonClass("primary", "px-7 text-lg")}>Ver ações perto de mim<ArrowRight aria-hidden className="size-5" /></Link>
            {!user && <Link to="/cadastro?perfil=organizador" className={buttonClass("secondary", "px-7 text-lg")}>Organizo uma ação</Link>}
            {profile?.role === "organizador" && <Link to="/acoes/nova" className={buttonClass("secondary", "px-7 text-lg")}>Criar uma ação</Link>}
          </div>
        </div>
        <Hero />
      </section>

      <section aria-labelledby="como">
        <h2 id="como" className="text-3xl font-black tracking-tight">Como funciona</h2>
        <ol className="mt-6 grid gap-5 md:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.title} className="rounded-3xl bg-white p-6 ring-1 ring-ink/5">
              <span className="flex items-center gap-3"><span className="grid size-11 place-items-center rounded-2xl bg-coral-100 text-coral-700"><s.icon aria-hidden className="size-6" /></span><span className="text-sm font-black text-ink/40">{i + 1}</span></span>
              <h3 className="mt-4 text-xl font-extrabold">{s.title}</h3>
              <p className="mt-2 text-ink/75">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="proximas">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="proximas" className="text-3xl font-black tracking-tight">Próximas ações</h2>
          <Link to="/acoes" className="font-bold text-coral-700 underline-offset-4 hover:underline">Ver todas</Link>
        </div>
        {loading ? <Spinner /> : data?.length ? (
          <ul className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{data.slice(0, 3).map((a) => <ActionCard key={a.id} action={a} />)}</ul>
        ) : <p className="mt-6 text-ink/70">Nenhuma ação marcada agora. Que tal criar a primeira?</p>}
      </section>

      <section className="flex flex-col items-start justify-between gap-5 rounded-3xl bg-leaf-100 p-6 sm:flex-row sm:items-center sm:p-8">
        <div className="flex gap-4">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-white text-leaf-800"><HandHeart aria-hidden className="size-7" /></span>
          <div>
            <h2 className="text-2xl font-black">Ajude o Mão Amiga a continuar conectando pessoas</h2>
            <p className="mt-1 max-w-2xl text-ink/75">Sua contribuição financeira apoia a manutenção da plataforma e as próximas melhorias.</p>
          </div>
        </div>
        <Link to="/apoie" className={buttonClass("primary", "shrink-0")}>Apoiar a plataforma<ArrowRight aria-hidden className="size-5" /></Link>
      </section>
    </div>
  );
}

/** Funções girando em volta do coração: o trabalho dividido entre muitas mãos. */
function Hero() {
  const kinds = taskKindIds.slice(0, 6);
  return (
    <div aria-hidden className="relative mx-auto aspect-square w-full max-w-72 sm:max-w-md">
      <div className="absolute inset-[12%] rounded-full bg-coral-100" />
      <div className="absolute inset-[30%] grid place-items-center rounded-full bg-coral-600 shadow-xl">
        <svg viewBox="0 0 64 64" className="w-1/2"><path d="M32 52S10 39 10 24a11 11 0 0 1 22-4 11 11 0 0 1 22 4c0 15-22 28-22 28Z" fill="#fff8f0" /><path d="M20 34c5 0 7 2.5 12 2.5S39 34 44 34" fill="none" stroke="var(--color-coral-600)" strokeWidth="4.5" strokeLinecap="round" /></svg>
      </div>
      {kinds.map((k, i) => {
        const angle = (i / kinds.length) * Math.PI * 2 - Math.PI / 2;
        const Icon = taskKinds[k].icon;
        return (
          <span key={k} className="absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-full bg-white p-2 text-sm font-bold whitespace-nowrap shadow-md sm:pr-4"
            style={{ left: `${50 + Math.cos(angle) * 40}%`, top: `${50 + Math.sin(angle) * 40}%` }}>
            <span className="grid size-8 place-items-center rounded-full bg-sun-100 text-sun-800"><Icon className="size-4" /></span><span className="hidden sm:inline">{taskKinds[k].label}</span>
          </span>
        );
      })}
    </div>
  );
}
