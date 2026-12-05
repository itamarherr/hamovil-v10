import { House, ChevronLeft } from "lucide-react";
import type { Room } from "../types";
import { roomProgress, formatMoney } from "../utils/calculations";

interface RoomCardProps {
  room: Room;
  onClick: () => void;
}

export default function RoomCard({ room, onClick }: RoomCardProps) {
  const progress = roomProgress(room);

  return (
    <button className="room-card" onClick={onClick}>
      {room.before[0] ? (
        <img className="room-image" src={room.before[0]} alt={room.name} />
      ) : (
        <div className="room-placeholder">
          <House size={32} />
        </div>
      )}

      <div className="room-content">
        <div className="room-title">
          <h3>{room.name}</h3>
          <ChevronLeft size={18} />
        </div>

        <progress max={100} value={progress} aria-label="התקדמות החדר" />

        <div className="room-details">
          <span>{progress}% הושלם</span>
          <span>{formatMoney(room.budget)}</span>
        </div>
      </div>
    </button>
  );
}
