import { ArrowLeft, Heart, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { Button, Input } from "../components/ui";

const amounts = [10, 25, 50, 100];

export function Support() {
  const [amount, setAmount] = useState<number | null>(25);
  const [customAmount, setCustomAmount] = useState("");
  const [frequency, setFrequency] = useState<"unica" | "mensal">("unica");
  const [method, setMethod] = useState<"pix" | "cartao">("pix");
  const selectedAmount = amount === null ? Number(customAmount) : amount;

  return (
    <div className="animate-rise mx-auto max-w-3xl space-y-8">
      <Link to="/" className="inline-flex min-h-11 items-center gap-2 font-bold">
        <ArrowLeft aria-hidden className="size-5" />Voltar ao início
      </Link>

      <header className="rounded-3xl bg-leaf-100 p-6 sm:p-9">
        <span className="grid size-14 place-items-center rounded-2xl bg-white text-leaf-800"><Heart aria-hidden className="size-8" /></span>
        <h1 className="mt-5 text-3xl font-black tracking-tight sm:text-5xl">Apoie o Mão Amiga</h1>
        <p className="mt-3 max-w-2xl text-lg text-ink/75">Sua contribuição ajuda a manter a plataforma no ar e a aproximar mais pessoas de ações solidárias.</p>
      </header>

      <section className="space-y-6 rounded-3xl bg-white p-5 ring-1 ring-ink/5 sm:p-8" aria-labelledby="valor-apoio">
        <div>
          <h2 id="valor-apoio" className="text-2xl font-black">Escolha um valor</h2>
          <p className="mt-1 text-ink/70">Todo apoio é voluntário e destinado à manutenção da plataforma.</p>
        </div>

        <fieldset>
          <legend className="mb-3 font-extrabold">Valor da contribuição</legend>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {amounts.map((value) => (
              <button key={value} type="button" aria-pressed={amount === value} onClick={() => { setAmount(value); setCustomAmount(""); }}
                className={`min-h-12 rounded-2xl border-2 font-extrabold ${amount === value ? "border-coral-600 bg-coral-50 text-coral-700" : "border-ink/10 hover:border-ink/30"}`}>
                R$ {value}
              </button>
            ))}
          </div>
        </fieldset>

        <Input label="Outro valor (R$)" type="number" min="1" step="1" placeholder="Digite o valor" value={customAmount}
          onChange={(event) => { setCustomAmount(event.target.value); setAmount(null); }} />

        <fieldset>
          <legend className="mb-3 font-extrabold">Frequência</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {([{ value: "unica", label: "Uma vez" }, { value: "mensal", label: "Todo mês" }] as const).map((option) => (
              <button key={option.value} type="button" aria-pressed={frequency === option.value} onClick={() => setFrequency(option.value)}
                className={`min-h-12 rounded-2xl border-2 px-4 text-left font-bold ${frequency === option.value ? "border-coral-600 bg-coral-50" : "border-ink/10 hover:border-ink/30"}`}>
                {option.label}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="mb-3 font-extrabold">Forma de pagamento</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {([{ value: "pix", label: "Pix" }, { value: "cartao", label: "Cartão" }] as const).map((option) => (
              <button key={option.value} type="button" aria-pressed={method === option.value} onClick={() => setMethod(option.value)}
                className={`min-h-12 rounded-2xl border-2 px-4 text-left font-bold ${method === option.value ? "border-coral-600 bg-coral-50" : "border-ink/10 hover:border-ink/30"}`}>
                {option.label}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="rounded-2xl bg-cream p-4">
          <p className="font-extrabold">Resumo do apoio</p>
          <p className="mt-1 text-ink/75">
            {Number.isFinite(selectedAmount) && selectedAmount > 0 ? `R$ ${selectedAmount.toFixed(2).replace(".", ",")}` : "Escolha um valor"}
            {frequency === "mensal" ? " por mês" : " · contribuição única"} · {method === "pix" ? "Pix" : "Cartão"}
          </p>
        </div>

        <Button type="button" disabled className="w-full"><Heart aria-hidden className="size-5" />Contribuição em breve</Button>
        <p role="note" className="flex items-start gap-2 text-sm text-ink/65">
          <ShieldCheck aria-hidden className="mt-0.5 size-5 shrink-0" />
          Esta é uma tela demonstrativa. Pagamentos ainda não estão habilitados e nenhum valor será cobrado.
        </p>
      </section>

      <p className="text-center text-sm text-ink/65">O apoio nesta tela é para a plataforma Mão Amiga, não para uma ação específica.</p>
    </div>
  );
}
