import { useState } from "react";
import { House, Wallet, TrendingUp, ChevronDown, Receipt } from "lucide-react";

import type { Room } from "../types";
import { ROOM_GROUPS } from "../data/rooms";
import RoomCard from "../components/RoomCard";

import {
  homeProgress,
  calculateBudget,
  formatMoney,
} from "../utils/calculations";

interface HomePageProps {
  rooms: Room[];
  onAddRoom:()=>void;
  onRoomClick: (index: number) => void;
}

export default function HomePage({ rooms, onRoomClick, onAddRoom }: HomePageProps) {
  const [collapsed, setCollapsed] = useState<string[]>([]);

  const budget = calculateBudget(rooms);

  const groups = [
    ...ROOM_GROUPS,
    {
      id: "other",
      title: "חללים נוספים",
      rooms: rooms
        .filter(
          (room) =>
            !ROOM_GROUPS.some((group) => group.rooms.includes(room.name)),
        )
        .map((room) => room.name),
    },
  ];

  function toggleGroup(id: string) {
    setCollapsed((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id],
    );
  }

  return (
    <main className="home-page">
      <div className="welcome">
        <h1>הבית ברחוב המוביל</h1>
        <p>הופכים את הבית שלנו לחלום</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <House />
          <span>חללים בבית</span>
          <strong>{rooms.length}</strong>
        </div>

        <div className="stat-card">
          <TrendingUp />
          <span>התקדמות כללית</span>
          <strong>{homeProgress(rooms)}%</strong>
        </div>

        <div className="stat-card">
          <Wallet />
          <span>תקציב מתוכנן</span>
          <strong>{formatMoney(budget.planned)}</strong>
        </div>

        <div className="stat-card">
          <Receipt />
          <span>הוצאות בפועל</span>
          <strong>{formatMoney(budget.spent)}</strong>
        </div>
      </div>

      <button className="primary-button" onClick={onAddRoom}>הוספת חלל</button>
      {groups.map((group) => {
        const groupRooms = rooms
          .map((room, index) => ({ room, index }))
          .filter(({ room }) => group.rooms.includes(room.name));

        if (groupRooms.length === 0) return null;

        const isCollapsed = collapsed.includes(group.id);

        return (
          <section className="room-group" key={group.id}>
            <button
              className="group-header"
              aria-expanded={!isCollapsed}
              onClick={() => toggleGroup(group.id)}
            >
              <div>
                <h2>{group.title}</h2>
                <span>{groupRooms.length} חללים</span>
              </div>

              <ChevronDown className={isCollapsed ? "" : "rotated"} />
            </button>

            {!isCollapsed && (
              <div className="rooms-grid">
                {groupRooms.map(({ room, index }) => (
                  <RoomCard
                    key={index}
                    room={room}
                    onClick={() => onRoomClick(index)}
                  />
                ))}
              </div>
            )}
          </section>
        );
      })}
    </main>
  );
}
