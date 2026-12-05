import type { Room } from "../types";

export function formatMoney(value: number): string {
  return new Intl.NumberFormat("he-IL", {
    style: "currency",
    currency: "ILS",
    maximumFractionDigits: 2,
  }).format(value);
}

export function roomProgress(room: Room): number {
  if (room.tasks.length === 0) {
    return 0;
  }

  const completed = room.tasks.filter((task) => task.status === "הושלם").length;

  return Math.round((completed / room.tasks.length) * 100);
}

export function homeProgress(rooms: Room[]): number {
  const tasks = rooms.flatMap((room) => room.tasks);

  if (tasks.length === 0) {
    return 0;
  }

  const completed = tasks.filter((task) => task.status === "הושלם").length;

  return Math.round((completed / tasks.length) * 100);
}

export function calculateBudget(rooms: Room[]) {
  const planned = rooms.reduce(
    (sum, room) => sum + Number(room.budget || 0),
    0,
  );

  const spent = rooms.reduce((sum, room) => sum + Number(room.spent || 0), 0);

  return {
    planned,
    spent,
    remaining: planned - spent,
    usage: planned > 0 ? Math.round((spent / planned) * 100) : 0,
  };
}
