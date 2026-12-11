import { Bike, Boxes, Car, ChefHat, CookingPot, HandCoins, HandHeart, Package, Shirt, ShoppingBasket, Soup, Users, type LucideIcon } from "lucide-react";
import type { Category, TaskKind } from "../types";

export const categories: Record<Category, { label: string; icon: LucideIcon; tone: string }> = {
  quentinhas: { label: "Quentinhas", icon: CookingPot, tone: "bg-coral-100 text-coral-700" },
  alimentos: { label: "Alimentos", icon: ShoppingBasket, tone: "bg-sun-100 text-sun-800" },
  roupas: { label: "Roupas", icon: Shirt, tone: "bg-sky-100 text-sky-800" },
  comunidade: { label: "Comunidade", icon: HandHeart, tone: "bg-leaf-100 text-leaf-800" },
};

/** Funções prontas. Ajudam o organizador a dividir o trabalho e o voluntário a achar o que sabe fazer. */
export const taskKinds: Record<TaskKind, { label: string; icon: LucideIcon; hint: string }> = {
  cozinhar: { label: "Cozinhar", icon: ChefHat, hint: "Preparar refeições" },
  moto: { label: "Entregar de moto", icon: Bike, hint: "Levar quentinhas e doações" },
  carro: { label: "Entregar de carro", icon: Car, hint: "Volumes maiores" },
  embalar: { label: "Embalar e montar kits", icon: Package, hint: "Quentinhas, cestas e kits" },
  servir: { label: "Servir e acolher", icon: Soup, hint: "Atender quem chega" },
  triagem: { label: "Separar doações", icon: Boxes, hint: "Roupas e alimentos" },
  arrecadar: { label: "Arrecadar", icon: HandCoins, hint: "Pedir e buscar doações" },
  geral: { label: "Apoio geral", icon: Users, hint: "Onde precisar" },
};

export const categoryIds = Object.keys(categories) as Category[];
export const taskKindIds = Object.keys(taskKinds) as TaskKind[];
