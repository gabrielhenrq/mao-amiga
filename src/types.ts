import type { Timestamp } from "firebase/firestore";

export type Role = "voluntario" | "organizador";
/** Quem organiza pode ser uma pessoa (a cozinheira do bairro) ou uma instituição. */
export type Kind = "pessoa" | "instituicao";
export type Category = "quentinhas" | "alimentos" | "roupas" | "comunidade";
export type TaskKind = "cozinhar" | "moto" | "carro" | "embalar" | "servir" | "triagem" | "arrecadar" | "geral";

/** users/{uid} */
export interface UserProfile {
  id: string;
  name: string;
  role: Role;
  kind: Kind;
  /** Com DDD. Só a própria pessoa lê; vai para a inscrição quando ela se inscreve. */
  phone: string;
  city: string;
  createdAt: Timestamp;
}

/** Uma função dentro da ação: "Entregar de moto", 3 pessoas. */
export interface Task {
  kind: TaskKind;
  name: string;
  needed: number;
  order: number;
}

/** actions/{id} */
export interface Action {
  id: string;
  title: string;
  description: string;
  category: Category;
  /** AAAA-MM-DD, no horário local da ação. */
  date: string;
  start: string;
  end: string;
  place: string;
  city: string;
  tasks: Record<string, Task>;
  /** Inscritos por função. Atualizado junto com cada inscrição, numa mesma transação. */
  taken: Record<string, number>;
  organizerId: string;
  organizerName: string;
  organizerKind: Kind;
  status: "aberta" | "cancelada";
  createdAt: Timestamp;
}

/** enrollments/{actionId}_{volunteerId} */
export interface Enrollment {
  id: string;
  actionId: string;
  volunteerId: string;
  organizerId: string;
  taskId: string;
  name: string;
  phone: string;
  note: string;
  createdAt: Timestamp;
}
