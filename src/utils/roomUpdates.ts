import type { Room, Task, ShoppingItem, PhotoCategory } from "../types";

export function updateRoom(
  rooms: Room[],
  index: number,
  changes: Partial<Room>,
): Room[] {
  return rooms.map((room, i) => (i === index ? { ...room, ...changes } : room));
}

export function addTask(room: Room, task: Task): Room {
  return {
    ...room,
    tasks: [...room.tasks, task],
  };
}

export function updateTask(
  room: Room,
  index: number,
  changes: Partial<Task>,
): Room {
  return {
    ...room,
    tasks: room.tasks.map((task, i) =>
      i === index ? { ...task, ...changes } : task,
    ),
  };
}

export function removeTask(room: Room, index: number): Room {
  return {
    ...room,
    tasks: room.tasks.filter((_, i) => i !== index),
  };
}

export function addShoppingItem(room: Room, item: ShoppingItem): Room {
  return {
    ...room,
    shopping: [...room.shopping, item],
  };
}

export function updateShoppingItem(
  room: Room,
  index: number,
  changes: Partial<ShoppingItem>,
): Room {
  return {
    ...room,
    shopping: room.shopping.map((item, i) =>
      i === index ? { ...item, ...changes } : item,
    ),
  };
}

export function removeShoppingItem(room: Room, index: number): Room {
  return {
    ...room,
    shopping: room.shopping.filter((_, i) => i !== index),
  };
}

export function addPhoto(
  room: Room,
  category: PhotoCategory,
  photo: string,
): Room {
  return {
    ...room,
    [category]: [...room[category], photo],
  };
}

export function removePhoto(
  room: Room,
  category: PhotoCategory,
  index: number,
): Room {
  return {
    ...room,
    [category]: room[category].filter((_, i) => i !== index),
  };
}

export function addHistory(room: Room, message: string): Room {
  const date = new Date().toLocaleString("he-IL");

  return {
    ...room,
    history: [`${date} - ${message}`, ...room.history],
  };
}
