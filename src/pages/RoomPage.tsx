import { useState } from "react";
import PhotoGallery from "../components/PhotoGallery";
import type { PhotoCategory, Priority } from "../types";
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
  const [comparison,setComparison]=useState(50);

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
      photos: room.before, category: "before" as PhotoCategory,
      Icon: Camera,
    },
    {
      title: "הדמיות AI",
      photos: room.after, category: "after" as PhotoCategory,
      Icon: Sparkles,
    },
    {
      title: "לוח השראה",
      photos: room.inspiration, category: "inspiration" as PhotoCategory,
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
        <EditableText key={`${index}-name`} value={room.name} onSave={name=>{if(name.trim()&&!rooms.some((r,i)=>i!==index&&r.name===name.trim()))onEditRoom(index,{name:name.trim()});}}/>
        <label>עדיפות <select value={room.priority} onChange={e=>onEditRoom(index,{priority:e.target.value as Priority})}>{["נמוך","רגיל","גבוה","דחוף"].map(x=><option key={x}>{x}</option>)}</select></label>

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

      {room.before[0]&&room.after[0]&&<section className="detail-section"><h2>לפני ואחרי</h2><div className="comparison"><img src={room.before[0]} alt="לפני"/><img src={room.after[0]} alt="אחרי" style={{clipPath:`inset(0 ${100-comparison}% 0 0)`}}/></div><input aria-label="השוואת תמונות" type="range" min="0" max="100" value={comparison} onChange={e=>setComparison(Number(e.target.value))}/></section>}
      {galleries.map(({ title, photos, Icon, category }) => (
        <section className="detail-section" key={title}>
          <h2>
            <Icon /> {title}
          </h2>

          <PhotoGallery key={`${index}-${category}`} photos={photos} title={title} onChange={photos=>onEditRoom(index,{[category]:photos})}/>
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

        <button className="primary-button" onClick={()=>navigate("/tasks")}>ניהול משימות</button>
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
          <input aria-label="תקציב" type="number" min="0" value={room.budget} onChange={e=>onEditRoom(index,{budget:Math.max(0,Number(e.target.value)||0)})}/>
        </div>

        <div className="detail-row">
          <span>הוצאות בפועל</span>
          <input aria-label="הוצאות" type="number" min="0" value={room.spent} onChange={e=>onEditRoom(index,{spent:Math.max(0,Number(e.target.value)||0)})}/>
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

        <button className="primary-button" onClick={()=>navigate(`/shopping?room=${index}`)}>ניהול קניות</button>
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
