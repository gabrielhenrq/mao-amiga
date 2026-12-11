import { initializeApp } from "firebase/app";
import { connectAuthEmulator, getAuth } from "firebase/auth";
import { connectFirestoreEmulator, getFirestore } from "firebase/firestore";

const env = import.meta.env;
const real = !!env.VITE_FIREBASE_PROJECT_ID;

/** Sem .env, usa o projeto de demonstração nos emuladores locais (pnpm emulators). */
const app = initializeApp(real
  ? { apiKey: env.VITE_FIREBASE_API_KEY, authDomain: env.VITE_FIREBASE_AUTH_DOMAIN, projectId: env.VITE_FIREBASE_PROJECT_ID, appId: env.VITE_FIREBASE_APP_ID }
  : { apiKey: "demo-key", projectId: "demo-mao-amiga" });

export const auth = getAuth(app);
export const db = getFirestore(app);

if (!real) {
  const host = location.hostname;
  connectAuthEmulator(auth, `http://${host}:9099`, { disableWarnings: true });
  connectFirestoreEmulator(db, host, 8080);
}
