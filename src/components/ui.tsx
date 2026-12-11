import { AlertCircle, Loader2 } from "lucide-react";
import { useEffect, useId, useRef, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";

export const cn = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(" ");

const variants = {
  primary: "bg-coral-600 text-white shadow-sm hover:bg-coral-700",
  secondary: "border border-ink/15 bg-white text-ink hover:border-ink/40",
  ghost: "text-ink hover:bg-ink/5",
  danger: "bg-red-700 text-white hover:bg-red-800",
};

export const buttonClass = (variant: keyof typeof variants = "primary", className?: string) =>
  cn("inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl px-5 font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-50", variants[variant], className);

export function Button({ variant, loading, className, children, disabled, type = "button", ...props }: { variant?: keyof typeof variants; loading?: boolean } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type={type} className={buttonClass(variant, className)} disabled={disabled || loading} {...props}>
      {loading && <Loader2 aria-hidden className="size-5 animate-spin" />}{children}
    </button>
  );
}

interface FieldProps { label: string; hint?: string; error?: string }

function Field({ id, label, hint, error, children }: FieldProps & { id: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-bold">{label}</label>
      {children}
      {(error || hint) && <p id={`${id}-note`} className={cn("text-sm", error ? "font-semibold text-red-700" : "text-ink/65")}>{error ?? hint}</p>}
    </div>
  );
}

const control = (error?: string) => cn("min-h-12 w-full rounded-2xl border bg-white px-4 text-base placeholder:text-ink/40", error ? "border-red-700" : "border-ink/15 hover:border-ink/35");
const describe = (id: string, { hint, error }: FieldProps) => ({ id, "aria-invalid": !!error, "aria-describedby": hint || error ? `${id}-note` : undefined });

export function Input({ label, hint, error, ...props }: FieldProps & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return <Field id={id} label={label} hint={hint} error={error}><input {...describe(id, { label, hint, error })} className={control(error)} {...props} /></Field>;
}

export function Textarea({ label, hint, error, ...props }: FieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId();
  return <Field id={id} label={label} hint={hint} error={error}><textarea {...describe(id, { label, hint, error })} className={cn(control(error), "py-3")} {...props} /></Field>;
}

export function Select({ label, hint, error, children, ...props }: FieldProps & SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId();
  return <Field id={id} label={label} hint={hint} error={error}><select {...describe(id, { label, hint, error })} className={control(error)} {...props}>{children}</select></Field>;
}

export function Alert({ children }: { children: ReactNode }) {
  return <p role="alert" className="flex gap-2 rounded-2xl bg-red-50 p-4 font-semibold text-red-800"><AlertCircle aria-hidden className="mt-0.5 size-5 shrink-0" />{children}</p>;
}

export function Spinner({ label = "Carregando" }: { label?: string }) {
  return <div role="status" className="grid place-items-center py-20 text-coral-600"><Loader2 aria-hidden className="size-9 animate-spin" /><span className="sr-only">{label}</span></div>;
}

export function Empty({ title, text, children }: { title: string; text: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-3xl border-2 border-dashed border-ink/15 px-6 py-12 text-center">
      <h3 className="text-xl font-extrabold">{title}</h3>
      <p className="max-w-md text-ink/70">{text}</p>
      {children}
    </div>
  );
}

/** Barra de vagas: preenchidas de quantas. */
export function Meter({ taken, needed, className }: { taken: number; needed: number; className?: string }) {
  const full = taken >= needed;
  return (
    <div className={cn("h-2.5 overflow-hidden rounded-full bg-ink/10", className)} role="img" aria-label={`${taken} de ${needed} vagas preenchidas`}>
      <div className={cn("h-full rounded-full transition-all", full ? "bg-leaf-600" : "bg-coral-500")} style={{ width: `${Math.min(100, (taken / Math.max(needed, 1)) * 100)}%` }} />
    </div>
  );
}

/** Confirmação com <dialog> nativo: foco preso e Esc fecham sem código extra. */
export function Confirm({ open, title, text, confirm, danger, loading, onConfirm, onClose }: {
  open: boolean; title: string; text: string; confirm: string; danger?: boolean; loading?: boolean; onConfirm(): void; onClose(): void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current; if (open && !d?.open) d?.showModal(); if (!open && d?.open) d.close(); }, [open]);
  return (
    <dialog ref={ref} onClose={onClose} className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-3xl bg-white p-6 text-ink shadow-2xl backdrop:bg-ink/50">
      <h2 className="text-xl font-extrabold">{title}</h2>
      <p className="mt-2 text-ink/75">{text}</p>
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <Button variant="secondary" onClick={onClose}>Voltar</Button>
        <Button variant={danger ? "danger" : "primary"} loading={loading} onClick={onConfirm}>{confirm}</Button>
      </div>
    </dialog>
  );
}
