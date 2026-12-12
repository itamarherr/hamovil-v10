import {
  doc,
  getDocFromServer,
  writeBatch,
  runTransaction,
} from "firebase/firestore";

import { db } from "./firebase";
import type { Room } from "../types";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isPhoto(value: unknown): boolean {
  return (
    typeof value === "string" &&
    /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(value)
  );
}

export function validateRooms(data: unknown): Room[] {
  if (!Array.isArray(data)) {
    throw new Error("מבנה הנתונים אינו תקין");
  }

  for (const room of data) {
    if (!isRecord(room) || typeof room.name !== "string") {
      throw new Error("נמצא חדר לא תקין");
    }

    const textFields = ["vision", "notes", "dimensions", "priority"];

    for (const field of textFields) {
      if (typeof room[field] !== "string") {
        throw new Error(`שדה לא תקין: ${field}`);
      }
    }

    for (const field of ["budget", "spent"]) {
      if (typeof room[field] !== "number" || !Number.isFinite(room[field])) {
        throw new Error(`סכום לא תקין: ${field}`);
      }
    }

    const arrayFields = [
      "tasks",
      "shopping",
      "before",
      "after",
      "inspiration",
      "history",
    ];

    for (const field of arrayFields) {
      if (!Array.isArray(room[field])) {
        throw new Error(`מערך לא תקין: ${field}`);
      }
    }

    for (const field of ["before", "after", "inspiration"]) {
      const photos = room[field];

      if (!Array.isArray(photos) || !photos.every(isPhoto)) {
        throw new Error("נמצאה תמונה לא תקינה");
      }
    }

    const tasks = room.tasks;
    const shopping = room.shopping;
    const history = room.history;

    if (
      !Array.isArray(tasks) ||
      !tasks.every(
        (task) =>
          isRecord(task) &&
          typeof task.name === "string" &&
          ["פתוח", "בתהליך", "הושלם"].includes(String(task.status)),
      )
    ) {
      throw new Error("נמצאה משימה לא תקינה");
    }

    if (
      !Array.isArray(shopping) ||
      !shopping.every(
        (item) =>
          isRecord(item) &&
          typeof item.name === "string" &&
          (typeof item.price === "number" || typeof item.price === "string"),
      )
    ) {
      throw new Error("נמצא מוצר לא תקין");
    }

    if (
      !Array.isArray(history) ||
      !history.every((entry) => typeof entry === "string")
    ) {
      throw new Error("היסטוריית שינויים לא תקינה");
    }
  }

  return data as Room[];
}

export async function loadHome(): Promise<{
  rooms: Room[];
  revision: string;
}> {
  const headRef = doc(db, "family", "head");
  const headSnapshot = await getDocFromServer(headRef);

  if (!headSnapshot.exists()) {
    throw new Error("לא נמצאו נתוני הבית בענן");
  }

  const { rev, count } = headSnapshot.data();

  if (
    typeof rev !== "string" ||
    !rev ||
    rev.includes("/") ||
    !Number.isInteger(count) ||
    count < 1 ||
    count > 400
  ) {
    throw new Error("גרסת הנתונים אינה תקינה");
  }

  const parts = await Promise.all(
    Array.from({ length: count }, (_, index) =>
      getDocFromServer(doc(db, "familyVersions", rev, "parts", String(index))),
    ),
  );

  const json = parts
    .map((part) => {
      if (!part.exists()) {
        throw new Error("חסר חלק מנתוני הבית");
      }

      const text = part.data().text;

      if (typeof text !== "string") {
        throw new Error("חלק נתונים אינו תקין");
      }

      return text;
    })
    .join("");

  const data: unknown = JSON.parse(json);

  return {
    rooms: validateRooms(data),
    revision: rev,
  };
}
export async function saveHome(
  rooms: Room[],
  expectedRevision: string,
): Promise<string> {
  validateRooms(rooms);

  const json = JSON.stringify(rooms);
  const parts = json.match(/[\s\S]{1,180000}/gu) ?? [];

  if (parts.length === 0 || parts.length > 400) {
    throw new Error("גודל הנתונים אינו תקין");
  }

  const headRef = doc(db, "family", "head");
  const current = await getDocFromServer(headRef);

  if (current.data()?.rev !== expectedRevision) {
    throw new Error("הנתונים השתנו במכשיר אחר. יש לטעון אותם מחדש.");
  }

  const rev = crypto.randomUUID();
  for(let offset=0;offset<parts.length;offset+=10){
    const batch=writeBatch(db);
    parts.slice(offset,offset+10).forEach((text,i)=>batch.set(doc(db,"familyVersions",rev,"parts",String(offset+i)),{text}));
    await batch.commit();
  }

  await runTransaction(db, async (transaction) => {
    const head = await transaction.get(headRef);

    if (head.data()?.rev !== expectedRevision) {
      throw new Error("בוצע שינוי במכשיר אחר. השמירה בוטלה.");
    }

    transaction.set(headRef, {
      rev,
      count: parts.length,
    });
  });

  return rev;
}
