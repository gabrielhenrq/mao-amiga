/** Data de hoje no fuso de quem usa, no formato salvo nas ações. */
export function today(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

const parse = (date: string) => { const [y, m, d] = date.split("-").map(Number); return new Date(y, m - 1, d); };
const long = new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long" });
const short = new Intl.DateTimeFormat("pt-BR", { weekday: "short", day: "numeric", month: "short" });

export function formatDate(date: string, size: "long" | "short" = "long"): string {
  const t = today();
  if (date === t) return "Hoje";
  const tomorrow = parse(t); tomorrow.setDate(tomorrow.getDate() + 1);
  if (parse(date).getTime() === tomorrow.getTime()) return "Amanhã";
  const text = (size === "long" ? long : short).format(parse(date)).replace(".", "");
  return text[0].toUpperCase() + text.slice(1);
}

/** "09:00" vira "9h"; "06:30", "6h30". */
export function formatTime(time: string): string {
  const [h, m] = time.split(":");
  return `${Number(h)}h${m === "00" ? "" : m}`;
}

export const isPast = (date: string) => date < today();

/** Só dígitos, para guardar e para montar o link do WhatsApp. */
export const digits = (phone: string) => phone.replace(/\D/g, "");

export const isPhone = (phone: string) => /^\d{10,11}$/.test(digits(phone));

export function formatPhone(phone: string): string {
  const d = digits(phone);
  return d.length === 11 ? `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}` : d.length === 10 ? `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}` : phone;
}

export const whatsapp = (phone: string, text: string) => `https://wa.me/55${digits(phone)}?text=${encodeURIComponent(text)}`;

export const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
