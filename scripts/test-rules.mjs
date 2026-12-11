// Testa as regras do Firestore nos emuladores: cada tentativa de burlar precisa falhar.
// Rode com os emuladores ligados e o banco limpo ou já semeado: pnpm test:rules
import { initializeApp } from "firebase/app";
import { connectAuthEmulator, createUserWithEmailAndPassword, getAuth } from "firebase/auth";
import { addDoc, collection, connectFirestoreEmulator, deleteDoc, doc, getDoc, getDocs, getFirestore, increment, query, serverTimestamp, setDoc, updateDoc, where, writeBatch } from "firebase/firestore";
import { setLogLevel } from "firebase/firestore";
setLogLevel("silent");

const run = Date.now().toString(36);
let n = 0;
async function client(name, profile) {
  const app = initializeApp({ apiKey: "demo-key", projectId: "demo-mao-amiga" }, `${name}-${run}-${n++}`);
  const auth = getAuth(app); const db = getFirestore(app);
  connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
  connectFirestoreEmulator(db, "127.0.0.1", 8080);
  if (!profile) return { db };
  const { user } = await createUserWithEmailAndPassword(auth, `${name}-${run}@teste.com`, "segredo123");
  const data = { name, kind: "pessoa", phone: "11999990000", city: "São Paulo", createdAt: serverTimestamp(), ...profile };
  await setDoc(doc(db, "users", user.uid), data);
  return { db, uid: user.uid, name };
}

const results = [];
async function expect(label, allowed, fn) {
  let ok;
  try { await fn(); ok = true; } catch (e) { ok = false; if (allowed) console.log("   ", e.code, e.message.slice(0, 160)); }
  const pass = ok === allowed;
  results.push(pass);
  console.log(`${pass ? "ok   " : "FALHA"} ${allowed ? "permite" : "bloqueia"}: ${label}`);
}

const org = await client("org", { role: "organizador" });
const org2 = await client("org2", { role: "organizador" });
const vol = await client("vol", { role: "voluntario" });
const vol2 = await client("vol2", { role: "voluntario" });
const anon = await client("anon");

const base = (o) => ({
  title: "Quentinhas de teste", description: "Uma ação de teste com descrição longa o bastante.", category: "quentinhas",
  date: "2099-01-01", start: "09:00", end: "12:00", place: "Rua de teste, 10", city: "São Paulo",
  tasks: { a: { kind: "cozinhar", name: "Cozinhar", needed: 2, order: 0 }, b: { kind: "moto", name: "Moto", needed: 1, order: 1 } },
  taken: {}, status: "aberta", organizerId: o.uid, organizerName: o.name, organizerKind: "pessoa", createdAt: serverTimestamp(),
});
const enrollment = (who, actionId, taskId, organizerId = org.uid) => ({ actionId, volunteerId: who.uid, organizerId, taskId, name: who.name, phone: "11999990000", note: "", createdAt: serverTimestamp() });
const join = (who, actionId, taskId, organizerId) => { const b = writeBatch(who.db); b.set(doc(who.db, "enrollments", `${actionId}_${who.uid}`), enrollment(who, actionId, taskId, organizerId)); b.update(doc(who.db, "actions", actionId), { [`taken.${taskId}`]: increment(1) }); return b.commit(); };
const leave = (who, actionId, taskId, uid = who.uid) => { const b = writeBatch(who.db); b.delete(doc(who.db, "enrollments", `${actionId}_${uid}`)); b.update(doc(who.db, "actions", actionId), { [`taken.${taskId}`]: increment(-1) }); return b.commit(); };

// Perfis
await expect("ler o próprio perfil", true, () => getDoc(doc(vol.db, "users", vol.uid)));
await expect("ler o perfil (e o telefone) de outra pessoa", false, () => getDoc(doc(vol.db, "users", org.uid)));
await expect("virar 'admin'", false, () => updateDoc(doc(vol.db, "users", vol.uid), { role: "admin" }));
await expect("virar organizador pelo perfil", true, () => updateDoc(doc(vol2.db, "users", vol2.uid), { role: "organizador" }));
await updateDoc(doc(vol2.db, "users", vol2.uid), { role: "voluntario" });

// Ações
let id;
await expect("organizador cria ação", true, async () => { id = (await addDoc(collection(org.db, "actions"), base(org))).id; });
await expect("voluntário cria ação", false, () => addDoc(collection(vol.db, "actions"), base(vol)));
await expect("criar ação em nome de outra pessoa", false, () => addDoc(collection(org2.db, "actions"), base(org)));
await expect("criar ação já com inscritos", false, () => addDoc(collection(org.db, "actions"), { ...base(org), taken: { a: 2 } }));
await expect("criar ação com fim antes do início", false, () => addDoc(collection(org.db, "actions"), { ...base(org), end: "08:00" }));
await expect("visitante sem conta lê ações", true, () => getDocs(collection(anon.db, "actions")));
await expect("visitante sem conta lê perfis", false, () => getDocs(collection(anon.db, "users")));
await expect("voluntário muda o título", false, () => updateDoc(doc(vol.db, "actions", id), { title: "Hackeado" }));
await expect("voluntário soma vaga sem se inscrever", false, () => updateDoc(doc(vol.db, "actions", id), { "taken.a": increment(1) }));
await expect("outro organizador cancela a ação", false, () => updateDoc(doc(org2.db, "actions", id), { status: "cancelada" }));
await expect("dono edita a ação", true, () => updateDoc(doc(org.db, "actions", id), { title: "Quentinhas de teste editadas" }));

// Inscrições
await expect("inscrição sem atualizar a contagem", false, () => setDoc(doc(vol.db, "enrollments", `${id}_${vol.uid}`), enrollment(vol, id, "a")));
await expect("inscrição somando 2 vagas", false, () => { const b = writeBatch(vol.db); b.set(doc(vol.db, "enrollments", `${id}_${vol.uid}`), enrollment(vol, id, "a")); b.update(doc(vol.db, "actions", id), { "taken.a": increment(2) }); return b.commit(); });
await expect("inscrição com id de outra pessoa", false, () => { const b = writeBatch(vol.db); b.set(doc(vol.db, "enrollments", `${id}_${vol2.uid}`), enrollment(vol, id, "a")); b.update(doc(vol.db, "actions", id), { "taken.a": increment(1) }); return b.commit(); });
await expect("inscrição em função que não existe", false, () => join(vol, id, "zzz"));
await expect("inscrição com organizador errado", false, () => join(vol, id, "a", org2.uid));
await expect("voluntário se inscreve", true, () => join(vol, id, "b"));
await expect("se inscrever duas vezes", false, () => join(vol, id, "a"));
await expect("passar do limite de vagas (moto: 1)", false, () => join(vol2, id, "b"));
await expect("organizador se inscreve na própria ação", false, () => join(org, id, "a"));
await expect("voluntário vê a própria inscrição", true, () => getDoc(doc(vol.db, "enrollments", `${id}_${vol.uid}`)));
await expect("saber se já se inscreveu (inscrição ainda não existe)", true, () => getDoc(doc(vol2.db, "enrollments", `${id}_${vol2.uid}`)));
await expect("ver a inscrição de outra pessoa", false, () => getDoc(doc(vol2.db, "enrollments", `${id}_${vol.uid}`)));
await expect("listar todas as inscrições", false, () => getDocs(collection(vol2.db, "enrollments")));
await expect("listar inscritos de ação alheia", false, () => getDocs(query(collection(org2.db, "enrollments"), where("actionId", "==", id), where("organizerId", "==", org.uid))));
await expect("organizador lista os inscritos", true, () => getDocs(query(collection(org.db, "enrollments"), where("actionId", "==", id), where("organizerId", "==", org.uid))));
await expect("voluntário lista as próprias inscrições", true, () => getDocs(query(collection(vol.db, "enrollments"), where("volunteerId", "==", vol.uid))));
await expect("editar a inscrição", false, () => updateDoc(doc(vol.db, "enrollments", `${id}_${vol.uid}`), { taskId: "a" }));
await expect("sair sem devolver a vaga", false, () => deleteDoc(doc(vol.db, "enrollments", `${id}_${vol.uid}`)));
await expect("outra pessoa remove o voluntário", false, () => leave(vol2, id, "b", vol.uid));
await expect("voluntário sai e devolve a vaga", true, () => leave(vol, id, "b"));
await expect("voluntário entra de novo", true, () => join(vol, id, "b"));
await expect("organizador remove o voluntário", true, () => leave(org, id, "b", vol.uid));
const after = (await getDoc(doc(org.db, "actions", id))).data().taken;
results.push(after.b === 0); console.log(`${after.b === 0 ? "ok   " : "FALHA"} contagem volta a zero (b = ${after.b})`);
await updateDoc(doc(org.db, "actions", id), { status: "cancelada" });
await expect("se inscrever em ação cancelada", false, () => join(vol2, id, "a"));

const failed = results.filter((r) => !r).length;
console.log(`\n${results.length - failed} de ${results.length} verificações certas`);
process.exit(failed ? 1 : 0);
