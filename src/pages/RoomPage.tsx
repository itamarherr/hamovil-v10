import {
  ArrowRight,
  Camera,
  Sparkles,
  Lightbulb,
  Ruler,
  ListChecks,
  Wallet,
  ShoppingCart,
  History,
  NotebookPen,
} from "lucide-react";
import EditableText from "../components/EditableText";

import { useParams, useNavigate } from "react-router-dom";
import type { Room } from "../types";

import { formatMoney, roomProgress } from "../utils/calculations";

interface RoomPageProps {
  rooms: Room[];
  onEditRoom: (index: number, changes: Partial<Room>) => void;
}

export default function RoomPage({ rooms, onEditRoom }: RoomPageProps) {
  const { id } = useParams();
  const navigate = useNavigate();
  const index = Number(id);
  const room = rooms[index];

  if (!room) {
    return (
      <main className="room-page">
        <h2>החלל לא נמצא</h2>
        <button onClick={() => navigate("/")}>חזרה לבית</button>
      </main>
    );
  }

  const galleries = [
    {
      title: "המצב הקיים",
      photos: room.before,
      Icon: Camera,
    },
    {
      title: "הדמיות AI",
      photos: room.after,
      Icon: Sparkles,
    },
    {
      title: "לוח השראה",
      photos: room.inspiration,
      Icon: Lightbulb,
    },
  ];

  return (
    <main className="room-page">
      <button className="back-button" onClick={() => navigate("/")}>
        <ArrowRight size={20} />
        חזרה לבית
      </button>

      <div className="room-hero">
        <h1>{room.name}</h1>
        <p>עדיפות: {room.priority}</p>

        <progress max={100} value={roomProgress(room)} />

        <span>{roomProgress(room)}% הושלם</span>
      </div>

      <section className="detail-section">
        <h2>
          <Lightbulb /> החזון שלנו
        </h2>
        <EditableText
          key={`${index}-vision`}
          value={room.vision}
          placeholder="טרם הוגדר חזון"
          onSave={(vision) => onEditRoom(index, { vision })}
        />
      </section>

      {galleries.map(({ title, photos, Icon }) => (
        <section className="detail-section" key={title}>
          <h2>
            <Icon /> {title}
          </h2>

          {photos.length > 0 ? (
            <div className="photo-grid">
              {photos.map((photo, i) => (
                <img key={i} src={photo} alt={`${title} ${i + 1}`} />
              ))}
            </div>
          ) : (
            <div className="empty-gallery">
              <Icon size={36} />
              <p>אין תמונות להצגה כרגע</p>
            </div>
          )}
        </section>
      ))}

      <section className="detail-section">
        <h2>
          <Ruler /> מידות החדר והריהוט
        </h2>
        <EditableText
          key={`${index}-dimensions`}
          value={room.dimensions}
          placeholder="טרם הוזנו מידות"
          onSave={(dimensions) => onEditRoom(index, { dimensions })}
        />
      </section>

      <section className="detail-section">
        <h2>
          <NotebookPen /> הערות ורעיונות
        </h2>
        <EditableText
          key={`${index}-notes`}
          value={room.notes}
          placeholder="אין הערות עדיין"
          onSave={(notes) => onEditRoom(index, { notes })}
        />
      </section>

      <section className="detail-section">
        <h2>
          <ListChecks /> משימות
        </h2>

        {room.tasks.length === 0 && <p>אין משימות עדיין</p>}

        {room.tasks.map((task, i) => (
          <div className="detail-row" key={i}>
            <span>{task.name}</span>
            <small>{task.status}</small>
          </div>
        ))}
      </section>

      <section className="detail-section">
        <h2>
          <Wallet /> תקציב החדר
        </h2>

        <div className="detail-row">
          <span>תקציב מתוכנן</span>
          <strong>{formatMoney(room.budget)}</strong>
        </div>

        <div className="detail-row">
          <span>הוצאות בפועל</span>
          <strong>{formatMoney(room.spent)}</strong>
        </div>

        <div className="detail-row">
          <span>יתרה</span>
          <strong>{formatMoney(room.budget - room.spent)}</strong>
        </div>
      </section>

      <section className="detail-section">
        <h2>
          <ShoppingCart /> רשימת קניות
        </h2>

        {room.shopping.length === 0 && <p>אין מוצרים ברשימה</p>}

        {room.shopping.map((item, i) => (
          <div className="detail-row" key={i}>
            <span>{item.name}</span>
            <strong>{formatMoney(Number(item.price))}</strong>
          </div>
        ))}
      </section>

      <section className="detail-section">
        <h2>
          <History /> היסטוריית שינויים
        </h2>

        {room.history.length === 0 && <p>אין שינויים עדיין</p>}

        {room.history.map((entry, i) => (
          <p className="history-entry" key={i}>
            {entry}
          </p>
        ))}
      </section>
    </main>
  );
}
