import { CirclePlus, HandHeart, Search, UserRound, type LucideIcon } from "lucide-react";
import { Link, NavLink, Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "../hooks/auth";
import { Logo } from "./logo";
import { buttonClass, cn, Spinner } from "./ui";

interface NavItem { to: string; label: string; icon: LucideIcon }

export function Layout() {
  const { user, profile } = useAuth();
  const items: NavItem[] = [
    { to: "/acoes", label: "Ações", icon: Search },
    ...(profile?.role === "organizador" ? [{ to: "/acoes/nova", label: "Criar ação", icon: CirclePlus }] : []),
    { to: "/apoie", label: "Apoiar", icon: HandHeart },
    { to: "/perfil", label: "Perfil", icon: UserRound },
  ];
  return (
    <div className="min-h-dvh pb-24 md:pb-0">
      <a href="#conteudo" className="sr-only z-50 rounded-xl bg-ink p-3 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3">Pular para o conteúdo</a>
      <header className="sticky top-0 z-30 border-b border-ink/8 bg-cream/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link to="/" aria-label="Mão Amiga, início"><Logo /></Link>
          {user ? (
            <nav aria-label="Principal" className="hidden gap-1 md:flex">
              {items.map(({ to, label, icon: Icon }) => (
                <NavLink key={to} to={to} end className={({ isActive }) => cn("flex min-h-11 items-center gap-2 rounded-2xl px-4 font-bold", isActive ? "bg-coral-100 text-coral-700" : "hover:bg-ink/5")}>
                  <Icon aria-hidden className="size-5" />{label}
                </NavLink>
              ))}
            </nav>
          ) : (
            <div className="flex gap-2">
              <Link to="/apoie" className={buttonClass("ghost", "hidden px-4 sm:inline-flex")}>Apoiar</Link>
              <Link to="/entrar" className={buttonClass("ghost", "px-4")}>Entrar</Link>
              <Link to="/cadastro" className={buttonClass("primary", "px-4")}>Criar conta</Link>
            </div>
          )}
        </div>
      </header>
      <main id="conteudo" className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10"><Outlet /></main>
      {user && (
        <nav aria-label="Principal" className="fixed inset-x-0 bottom-0 z-30 border-t border-ink/10 bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
          <ul className="flex">
            {items.map(({ to, label, icon: Icon }) => (
              <li key={to} className="flex-1">
                <NavLink to={to} end className={({ isActive }) => cn("flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-bold", isActive ? "text-coral-700" : "text-ink/60")}>
                  <Icon aria-hidden className="size-6" />{label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}

/** Rotas que exigem login (e, se pedido, perfil de organizador). Guarda o destino para voltar depois do login. */
export function RequireAuth({ organizer, children }: { organizer?: boolean; children: React.ReactNode }) {
  const { user, profile, ready } = useAuth();
  const location = useLocation();
  if (!ready) return <Spinner />;
  if (!user || !profile) return <Navigate to="/entrar" replace state={{ from: location.pathname }} />;
  if (organizer && profile.role !== "organizador") return <Navigate to="/perfil" replace />;
  return children;
}
