import { addDoc, collection, doc, getDoc, getDocs, orderBy, query, serverTimestamp, updateDoc, where } from "firebase/firestore";
import { db } from "../lib/firebase";
import { today } from "../lib/format";
import type { Action, Task, UserProfile } from "../types";

const actions = collection(db, "actions");
const toAction = (snap: { id: string; data(): unknown }) => ({ id: snap.id, ...(snap.data() as object) }) as Action;

export type ActionInput = Pick<Action, "title" | "description" | "category" | "date" | "start" | "end" | "place" | "city" | "tasks">;

/** Próximas ações abertas, da mais cedo para a mais tarde. */
export async function listUpcoming(): Promise<Action[]> {
  const snap = await getDocs(query(actions, where("status", "==", "aberta"), where("date", ">=", today()), orderBy("date"), orderBy("start")));
  return snap.docs.map(toAction);
}

export async function listByOrganizer(uid: string): Promise<Action[]> {
  const snap = await getDocs(query(actions, where("organizerId", "==", uid)));
  return snap.docs.map(toAction).sort((a, b) => b.date.localeCompare(a.date) || b.start.localeCompare(a.start));
}

export async function getAction(id: string): Promise<Action | null> {
  const snap = await getDoc(doc(actions, id));
  return snap.exists() ? toAction(snap) : null;
}

export async function createAction(input: ActionInput, organizer: UserProfile): Promise<string> {
  const ref = await addDoc(actions, {
    ...input, taken: {}, status: "aberta",
    organizerId: organizer.id, organizerName: organizer.name, organizerKind: organizer.kind, createdAt: serverTimestamp(),
  });
  return ref.id;
}

export const updateAction = (id: string, input: ActionInput) => updateDoc(doc(actions, id), { ...input });
export const setStatus = (id: string, status: Action["status"]) => updateDoc(doc(actions, id), { status });

/** Vagas por função e no total. */
export function seats(action: Action) {
  const tasks = Object.entries(action.tasks)
    .sort(([, a], [, b]) => a.order - b.order)
    .map(([id, task]) => ({ id, ...task, taken: action.taken[id] ?? 0, free: Math.max(0, task.needed - (action.taken[id] ?? 0)) }));
  const needed = tasks.reduce((n, t) => n + t.needed, 0);
  const taken = tasks.reduce((n, t) => n + t.taken, 0);
  return { tasks, needed, taken, free: needed - taken };
}

export type Seat = ReturnType<typeof seats>["tasks"][number];
export type TaskDraft = Task & { id: string };
