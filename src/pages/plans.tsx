import { ArrowLeft, Check, HeartHandshake, Users } from "lucide-react";
import { Link } from "react-router";
import { buttonClass } from "../components/ui";

const plans = [
  {
    name: "Gratuito",
    price: "R$ 0",
    limit: "Até 10 voluntários por ação",
    description: "Para começar a organizar e reunir a comunidade.",
    features: ["Publique suas ações", "Organize até 10 inscrições por ação", "Acompanhe sua equipe"],
    current: true,
  },
  {
    name: "Mobiliza",
    price: "R$ 19",
    limit: "Até 50 voluntários por ação",
    description: "Para ações que estão crescendo.",
    features: ["Tudo do Gratuito", "Mais espaço para sua equipe", "Ideal para ações de bairro"],
    current: false,
  },
  {
    name: "Comunidade",
    price: "R$ 49",
    limit: "Até 200 voluntários por ação",
    description: "Para coletivos e organizações com grande alcance.",
    features: ["Tudo do Mobiliza", "Mobilize grupos maiores", "Mais capacidade por ação"],
    current: false,
  },
];

export function Plans() {
  return (
    <div className="animate-rise space-y-8">
      <Link to="/perfil" className="inline-flex min-h-11 items-center gap-2 font-bold">
        <ArrowLeft aria-hidden className="size-5" />Voltar ao perfil
      </Link>
      <header className="max-w-3xl">
        <p className="font-extrabold uppercase tracking-wide text-coral-700">Planos para organizadores</p>
        <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-5xl">Leve sua ação mais longe</h1>
        <p className="mt-3 text-lg text-ink/75">Comece de graça. Se precisar reunir mais pessoas em uma ação, escolha um plano com mais vagas.</p>
      </header>

      <div role="note" className="rounded-2xl border border-sun-400 bg-sun-100 p-4 font-semibold text-sun-800">
        Valores e limites são demonstrativos, para apresentação do produto. Os planos ainda não podem ser contratados.
      </div>

      <section aria-label="Opções de plano" className="grid items-stretch gap-5 lg:grid-cols-3">
        {plans.map((plan) => (
          <article key={plan.name} className={`flex flex-col rounded-3xl bg-white p-6 ring-1 sm:p-7 ${plan.current ? "ring-coral-500" : "ring-ink/10"}`}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-2xl font-black">{plan.name}</h2>
                <p className="mt-1 text-ink/70">{plan.description}</p>
              </div>
              {plan.current && <span className="rounded-full bg-coral-100 px-3 py-1 text-sm font-extrabold text-coral-700">Atual</span>}
            </div>
            <p className="mt-6">
              <span className="text-4xl font-black">{plan.price}</span>
              {plan.price !== "R$ 0" && <span className="text-ink/65"> / mês</span>}
            </p>
            <p className="mt-2 flex items-center gap-2 rounded-2xl bg-cream p-3 font-extrabold">
              <Users aria-hidden className="size-5 shrink-0 text-coral-600" />{plan.limit}
            </p>
            <ul className="mt-5 flex-1 space-y-3">
              {plan.features.map((feature) => (
                <li key={feature} className="flex gap-2"><Check aria-hidden className="size-5 shrink-0 text-leaf-600" />{feature}</li>
              ))}
            </ul>
            <button type="button" disabled className={buttonClass(plan.current ? "secondary" : "primary", "mt-6 w-full")}>
              {plan.current ? "Plano atual (demonstração)" : "Assinatura em breve"}
            </button>
          </article>
        ))}
      </section>

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-leaf-100 p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <HeartHandshake aria-hidden className="size-8 shrink-0 text-leaf-800" />
          <p className="font-bold">Quer ajudar a manter a plataforma? O apoio financeiro é separado dos planos.</p>
        </div>
        <Link to="/apoie" className={buttonClass("secondary")}>Apoiar o Mão Amiga</Link>
      </section>
    </div>
  );
}
