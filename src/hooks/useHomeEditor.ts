import { useState } from "react";
import type { Room } from "../types";
import { updateRoom } from "../utils/roomUpdates";

export function useHomeEditor(originalRooms: Room[]) {
  const [draft, setDraft] = useState<Room[] | null>(null);

  const rooms = draft ?? originalRooms;
  const isDirty = draft !== null;

  function editRoom(index: number, changes: Partial<Room>) {
    setDraft((previous) =>
      updateRoom(previous ?? originalRooms, index, changes),
    );
  }

  function changeRoom(index: number, updater: (room: Room) => Room) {
    setDraft((previous) =>
      (previous ?? originalRooms).map((room, i) =>
        i === index ? updater(room) : room,
      ),
    );
  }

  function discardChanges() {
    setDraft(null);
  }

  return {
    replaceRooms: setDraft,
    rooms,
    isDirty,
    editRoom,
    changeRoom,
    discardChanges,
  };
}
