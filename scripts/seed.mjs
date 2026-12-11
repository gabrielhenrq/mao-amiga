// Cria pessoas e ações de exemplo nos emuladores locais. Rode com os emuladores ligados: pnpm seed
// Com --limpar, apaga antes tudo o que existe nos emuladores (só neles: o projeto é demo-mao-amiga).
// Todos os nomes são fictícios. Senha de todas as contas: maoamiga123
import { deleteApp, initializeApp } from "firebase/app";
import { connectAuthEmulator, createUserWithEmailAndPassword, getAuth, signInWithEmailAndPassword } from "firebase/auth";
import { addDoc, collection, connectFirestoreEmulator, doc, getFirestore, increment, serverTimestamp, setDoc, writeBatch } from "firebase/firestore";

const PASSWORD = "maoamiga123";
const day = (offset) => { const d = new Date(); d.setDate(d.getDate() + offset); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

const people = {
  lucia: { email: "lucia@exemplo.com", name: "Dona Lúcia Ramos", role: "organizador", kind: "pessoa", phone: "11987650001", city: "São Paulo" },
  semear: { email: "semear@exemplo.com", name: "Instituto Semear", role: "organizador", kind: "instituicao", phone: "81987650002", city: "Recife" },
  mesa: { email: "mesacheia@exemplo.com", name: "Coletivo Mesa Cheia", role: "organizador", kind: "instituicao", phone: "11987650003", city: "São Paulo" },
  marcos: { email: "marcos@exemplo.com", name: "Marcos Oliveira", role: "organizador", kind: "pessoa", phone: "71987650004", city: "Salvador" },
  rafael: { email: "rafael@exemplo.com", name: "Rafael Souza", role: "voluntario", kind: "pessoa", phone: "11987650005", city: "São Paulo" },
  ana: { email: "ana@exemplo.com", name: "Ana Paula Lima", role: "voluntario", kind: "pessoa", phone: "11987650006", city: "São Paulo" },
};

const t = (kind, name, needed, order) => ({ kind, name, needed, order });
const actions = [
  { by: "lucia", title: "Quentinhas de domingo na Praça da Sé", category: "quentinhas", date: day(2), start: "09:00", end: "13:00", place: "Rua Tabatinguera, em frente à padaria", city: "São Paulo",
    description: "Todo domingo eu cozinho 120 quentinhas para quem dorme na região da Sé. Preciso de ajuda para cozinhar de manhã, embalar e levar até a praça. Quem tiver moto ajuda muito: em duas viagens a gente entrega tudo quente.",
    tasks: { cozinha: t("cozinhar", "Cozinhar", 3, 0), moto: t("moto", "Entregar de moto", 4, 1), embalar: t("embalar", "Embalar quentinhas", 3, 2) } },
  { by: "mesa", title: "Cestas básicas para 80 famílias", category: "alimentos", date: day(5), start: "08:00", end: "12:00", place: "Galpão da associação, Rua das Flores, 200", city: "São Paulo",
    description: "Recebemos doações de um mercado do bairro e vamos montar 80 cestas para famílias cadastradas. Precisamos de gente para montar as cestas e de carros para levar até as casas mais distantes.",
    tasks: { montar: t("embalar", "Montar cestas", 6, 0), carro: t("carro", "Entregar de carro", 3, 1), apoio: t("geral", "Recepção e organização", 2, 2) } },
  { by: "semear", title: "Campanha do agasalho: triagem de roupas", category: "roupas", date: day(8), start: "14:00", end: "18:00", place: "Sede do Instituto Semear, Rua da Aurora", city: "Recife",
    description: "Chegaram mais de 600 peças. Vamos separar por tamanho, conferir o estado e montar kits por família. Não precisa experiência: explicamos tudo no dia.",
    tasks: { triagem: t("triagem", "Separar roupas", 5, 0), kits: t("embalar", "Montar kits", 3, 1), buscar: t("arrecadar", "Buscar doações", 2, 2) } },
  { by: "marcos", title: "Café da manhã solidário no Comércio", category: "comunidade", date: day(3), start: "06:30", end: "09:00", place: "Praça Cayru, perto do Elevador Lacerda", city: "Salvador",
    description: "Servimos café, pão e frutas para trabalhadores de rua e pessoas em situação de rua. Precisamos de gente para preparar, servir e conversar com quem chega.",
    tasks: { cozinha: t("cozinhar", "Preparar o café", 2, 0), servir: t("servir", "Servir e acolher", 4, 1) } },
];

const app = initializeApp({ apiKey: "demo-key", projectId: "demo-mao-amiga" });
const auth = getAuth(app); const db = getFirestore(app);
connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
connectFirestoreEmulator(db, "127.0.0.1", 8080);

if (process.argv.includes("--limpar")) {
  for (const url of ["http://127.0.0.1:8080/emulator/v1/projects/demo-mao-amiga/databases/(default)/documents", "http://127.0.0.1:9099/emulator/v1/projects/demo-mao-amiga/accounts"]) {
    const res = await fetch(url, { method: "DELETE" });
    if (!res.ok) throw new Error(`Não foi possível limpar ${url}: ${res.status}`);
  }
} else if (await signInWithEmailAndPassword(auth, people.lucia.email, PASSWORD).then(() => true, () => false)) {
  console.log("Os dados de exemplo já existem. Use pnpm seed --limpar para recomeçar do zero.");
  await deleteApp(app);
  process.exit(0);
}

const ids = {};
for (const [key, { email, ...profile }] of Object.entries(people)) {
  const { user } = await createUserWithEmailAndPassword(auth, email, PASSWORD);
  ids[key] = user.uid;
  await setDoc(doc(db, "users", user.uid), { ...profile, createdAt: serverTimestamp() });
}

const actionIds = [];
for (const { by, ...action } of actions) {
  await signInWithEmailAndPassword(auth, people[by].email, PASSWORD);
  const ref = await addDoc(collection(db, "actions"), { ...action, taken: {}, status: "aberta", organizerId: ids[by], organizerName: people[by].name, organizerKind: people[by].kind, createdAt: serverTimestamp() });
  actionIds.push(ref.id);
}

// Rafael, motoboy, entra na entrega de moto da Dona Lúcia; Ana ajuda a embalar.
for (const [who, index, taskId, note] of [["rafael", 0, "moto", "Tenho moto própria e baú térmico."], ["ana", 0, "embalar", ""], ["ana", 1, "montar", "Posso levar minha filha de 15 anos."]]) {
  await signInWithEmailAndPassword(auth, people[who].email, PASSWORD);
  const actionId = actionIds[index];
  const batch = writeBatch(db);
  batch.set(doc(db, "enrollments", `${actionId}_${ids[who]}`), { actionId, volunteerId: ids[who], organizerId: ids[actions[index].by], taskId, name: people[who].name, phone: people[who].phone, note, createdAt: serverTimestamp() });
  batch.update(doc(db, "actions", actionId), { [`taken.${taskId}`]: increment(1) });
  await batch.commit();
}

console.log(`Pronto: ${Object.keys(people).length} pessoas, ${actions.length} ações. Senha de todas: ${PASSWORD}`);
console.log(Object.values(people).map((p) => `  ${p.email}  (${p.name})`).join("\n"));
await deleteApp(app);
process.exit(0);
