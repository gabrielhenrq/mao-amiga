import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, updateProfile } from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";
import { auth, db } from "../lib/firebase";
import { digits } from "../lib/format";
import type { Kind, Role, UserProfile } from "../types";

export interface SignupData { name: string; email: string; password: string; role: Role; kind: Kind; phone: string; city: string }

export async function signup({ email, password, ...data }: SignupData): Promise<void> {
  const { user } = await createUserWithEmailAndPassword(auth, email.trim(), password);
  await updateProfile(user, { displayName: data.name.trim() });
  await setDoc(doc(db, "users", user.uid), { ...data, name: data.name.trim(), city: data.city.trim(), phone: digits(data.phone), createdAt: serverTimestamp() });
}

export const login = (email: string, password: string) => signInWithEmailAndPassword(auth, email.trim(), password);
export const logout = () => signOut(auth);

export async function getProfile(uid: string): Promise<UserProfile | null> {
  const snap = await getDoc(doc(db, "users", uid));
  return snap.exists() ? ({ id: snap.id, ...snap.data() } as UserProfile) : null;
}

export async function saveProfile(uid: string, patch: Partial<Pick<UserProfile, "name" | "phone" | "city" | "role" | "kind">>): Promise<void> {
  await updateDoc(doc(db, "users", uid), { ...patch, ...(patch.phone && { phone: digits(patch.phone) }) });
}

/** Mensagens do Firebase Auth em português. */
export function authError(error: unknown): string {
  const code = (error as { code?: string }).code ?? "";
  const messages: Record<string, string> = {
    "auth/invalid-credential": "E-mail ou senha incorretos.",
    "auth/wrong-password": "E-mail ou senha incorretos.",
    "auth/user-not-found": "E-mail ou senha incorretos.",
    "auth/email-already-in-use": "Já existe uma conta com este e-mail. Tente entrar.",
    "auth/invalid-email": "Este e-mail não parece válido.",
    "auth/weak-password": "Use uma senha com pelo menos 6 caracteres.",
    "auth/too-many-requests": "Muitas tentativas. Espere um pouco e tente de novo.",
    "auth/network-request-failed": "Sem conexão. Confira a internet e tente de novo.",
  };
  return messages[code] ?? "Algo deu errado. Tente de novo.";
}
