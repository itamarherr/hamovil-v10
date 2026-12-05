import type { Room } from "../types";

export const ROOM_NAMES = [
  "חדר עבודה",
  "חדר ילדים",
  "חדר משחקים",
  "חדר מקלחת",
  "מחסן",
  "מקלחת וחדר כביסה",
  "חדר הורים",
  "מקלחת הורים",
  "ממ״ד",
  "סלון ומטבח",
  "חצר קדמית",
  "חצר אחורית",
  "מסדרון",
];

export const ROOM_GROUPS = [
  {
    id: "private",
    title: "חללים פרטיים",
    rooms: ["חדר הורים", "מקלחת הורים", "חדר ילדים", "חדר משחקים", "חדר עבודה"],
  },
  {
    id: "shared",
    title: "חללים משותפים ושירות",
    rooms: [
      "סלון ומטבח",
      "חדר מקלחת",
      "מקלחת וחדר כביסה",
      "ממ״ד",
      "מחסן",
      "מסדרון",
    ],
  },
  {
    id: "outdoor",
    title: "חללי חוץ",
    rooms: ["חצר קדמית", "חצר אחורית"],
  },
];

export function createRoom(name: string): Room {
  return {
    name,
    vision: "",
    notes: "",
    dimensions: "",
    priority: "רגיל",
    budget: 0,
    spent: 0,
    tasks: [],
    shopping: [],
    before: [],
    after: [],
    inspiration: [],
    history: [],
  };
}

export function createInitialRooms(): Room[] {
  return ROOM_NAMES.map(createRoom);
}
