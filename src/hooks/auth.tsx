import { onAuthStateChanged, type User } from "firebase/auth";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { auth } from "../lib/firebase";
import { getProfile } from "../services/users";
import type { UserProfile } from "../types";

interface AuthValue {
  user: User | null;
  profile: UserProfile | null;
  ready: boolean;
  refresh(): Promise<void>;
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [ready, setReady] = useState(false);

  const load = useCallback(async (next: User | null) => {
    // Logo após o cadastro, o perfil pode ainda não ter sido gravado: tenta de novo algumas vezes.
    let found: UserProfile | null = null;
    for (let i = 0; next && !found && i < 5; i++) {
      found = await getProfile(next.uid).catch(() => null);
      if (!found) await new Promise((r) => setTimeout(r, 300));
    }
    setUser(next);
    setProfile(found);
    setReady(true);
  }, []);

  useEffect(() => onAuthStateChanged(auth, load), [load]);

  const refresh = useCallback(() => load(auth.currentUser), [load]);
  return <AuthContext.Provider value={{ user, profile, ready, refresh }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth precisa estar dentro de AuthProvider");
  return value;
}
