import { collection, doc, getDoc, getDocs, increment, query, runTransaction, serverTimestamp, where } from "firebase/firestore";
import { db } from "../lib/firebase";
import { digits } from "../lib/format";
import type { Action, Enrollment } from "../types";

const enrollments = collection(db, "enrollments");
const idFor = (actionId: string, uid: string) => `${actionId}_${uid}`;
const toEnrollment = (snap: { id: string; data(): unknown }) => ({ id: snap.id, ...(snap.data() as object) }) as Enrollment;

export class FullError extends Error {}

/** Inscrição e contagem de vagas mudam juntas: se a função lotou no meio do caminho, nada é salvo. */
export async function enroll(action: Action, uid: string, data: { taskId: string; name: string; phone: string; note: string }): Promise<void> {
  const actionRef = doc(db, "actions", action.id);
  await runTransaction(db, async (tx) => {
    const current = (await tx.get(actionRef)).data() as Action | undefined;
    const task = current?.tasks[data.taskId];
    if (!current || current.status !== "aberta" || !task) throw new FullError("Esta ação não está mais recebendo inscrições.");
    if ((current.taken[data.taskId] ?? 0) >= task.needed) throw new FullError("As vagas desta função acabaram de ser preenchidas. Escolha outra.");
    tx.set(doc(enrollments, idFor(action.id, uid)), {
      actionId: action.id, volunteerId: uid, organizerId: action.organizerId, taskId: data.taskId,
      name: data.name.trim(), phone: digits(data.phone), note: data.note.trim(), createdAt: serverTimestamp(),
    });
    tx.update(actionRef, { [`taken.${data.taskId}`]: increment(1) });
  });
}

/** Serve para o voluntário sair e para o organizador remover alguém. A vaga volta para a função. */
export async function removeEnrollment(enrollment: Pick<Enrollment, "id" | "actionId" | "taskId">): Promise<void> {
  await runTransaction(db, async (tx) => {
    const ref = doc(enrollments, enrollment.id);
    if (!(await tx.get(ref)).exists()) return;
    tx.delete(ref);
    tx.update(doc(db, "actions", enrollment.actionId), { [`taken.${enrollment.taskId}`]: increment(-1) });
  });
}

export async function getMyEnrollment(actionId: string, uid: string): Promise<Enrollment | null> {
  const snap = await getDoc(doc(enrollments, idFor(actionId, uid)));
  return snap.exists() ? toEnrollment(snap) : null;
}

export async function listForAction(actionId: string, organizerId: string): Promise<Enrollment[]> {
  const snap = await getDocs(query(enrollments, where("actionId", "==", actionId), where("organizerId", "==", organizerId)));
  return snap.docs.map(toEnrollment).sort((a, b) => a.createdAt?.toMillis() - b.createdAt?.toMillis());
}

export async function listForVolunteer(uid: string): Promise<Enrollment[]> {
  const snap = await getDocs(query(enrollments, where("volunteerId", "==", uid)));
  return snap.docs.map(toEnrollment);
}
