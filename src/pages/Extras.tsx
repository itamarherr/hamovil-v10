import { useSearchParams } from "react-router-dom";
import { useState } from "react";
import type { Room, ShoppingItem } from "../types";
import { formatMoney, calculateBudget } from "../utils/calculations";
import { ideas } from "../data/ideas";
import { ROOM_NAMES } from "../data/rooms";
type Props = {
  rooms: Room[];
  onEditRoom: (i: number, changes: Partial<Room>) => void;
  roomIndex?: number;
};
export function BudgetPage({ rooms, onEditRoom, roomIndex }: Props) {
  const total = calculateBudget(
    roomIndex === undefined ? rooms : rooms.slice(roomIndex, roomIndex + 1),
  );
  return (
    <main className="room-page">
      <h1>תקציב</h1>
      <section className="detail-section">
        <p>מתוכנן: {formatMoney(total.planned)}</p>
        <p>בפועל: {formatMoney(total.spent)}</p>
        <p>יתרה: {formatMoney(total.remaining)}</p>
        <progress max={100} value={Math.min(100, Math.max(0, total.usage))} />
        <p>{total.usage}% ניצול</p>
      </section>
      {rooms.map(
        (r, i) =>
          (roomIndex === undefined || roomIndex === i) && (
            <section className="detail-section" key={i}>
              <h2>{r.name}</h2>
              <div className="form-grid">
                <label>
                  תקציב מתוכנן
                  <input
                    type="number"
                    min="0"
                    value={r.budget}
                    onChange={(e) =>
                      onEditRoom(i, {
                        budget: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                  />
                </label>
                <label>
                  הוצאות בפועל
                  <input
                    type="number"
                    min="0"
                    value={r.spent}
                    onChange={(e) =>
                      onEditRoom(i, {
                        spent: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                  />
                </label>
              </div>
              <progress max={Math.max(1, r.budget, r.spent)} value={r.spent} />
              <p>יתרה: {formatMoney(r.budget - r.spent)}</p>
            </section>
          ),
      )}
    </main>
  );
}
export function ShoppingPage({ rooms, onEditRoom, roomIndex }: Props) {
  const [params] = useSearchParams();
  const requested = params.get("room");
  const [selected, setSelected] = useState(
    roomIndex ??
      (requested !== null && rooms[Number(requested)] ? Number(requested) : 0),
  );
  const [name, setName] = useState("");
  const [filter, setFilter] = useState("all");
  const idx = roomIndex ?? selected;
  function update(i: number, j: number, changes: Partial<ShoppingItem>) {
    onEditRoom(i, {
      shopping: rooms[i].shopping.map((x, k) =>
        k === j ? { ...x, ...changes } : x,
      ),
    });
  }
  return (
    <main className="room-page">
      <h1>רשימת קניות</h1>
      <section className="detail-section">
        <form
          className="form-grid"
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim() || !rooms[idx]) return;
            onEditRoom(idx, {
              shopping: [
                ...rooms[idx].shopping,
                { name: name.trim(), price: 0, url: "", bought: false },
              ],
            });
            setName("");
          }}
        >
          {roomIndex === undefined && (
            <select
              value={selected}
              onChange={(e) => setSelected(Number(e.target.value))}
            >
              {rooms.map((r, i) => (
                <option key={i} value={i}>
                  {r.name}
                </option>
              ))}
            </select>
          )}
          <input
            required
            placeholder="שם המוצר"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <button className="primary-button">הוספה</button>
        </form>
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">הכל</option>
          <option value="open">טרם נרכש</option>
          <option value="done">נרכש</option>
        </select>
      </section>
      {rooms.map(
        (r, i) =>
          (roomIndex === undefined || roomIndex === i) &&
          r.shopping.length > 0 && (
            <section className="detail-section" key={i}>
              <h2>{r.name}</h2>
              {r.shopping.map(
                (x, j) =>
                  (filter === "all" || (filter === "done") === x.bought) && (
                    <div className="form-grid extra-item" key={j}>
                      <label>
                        <span>
                          <input
                            type="checkbox"
                            checked={x.bought}
                            onChange={(e) =>
                              update(i, j, { bought: e.target.checked })
                            }
                          />{" "}
                          נרכש
                        </span>
                      </label>
                      <input
                        aria-label="שם מוצר"
                        value={x.name}
                        onChange={(e) => update(i, j, { name: e.target.value })}
                      />
                      <label>
                        מחיר
                        <input
                          type="number"
                          min="0"
                          value={x.price}
                          onChange={(e) =>
                            update(i, j, { price: e.target.value })
                          }
                        />
                      </label>
                      <input
                        aria-label="קישור"
                        placeholder="https://"
                        value={x.url}
                        onChange={(e) => update(i, j, { url: e.target.value })}
                      />
                      {/^https?:\/\//i.test(x.url) && (
                        <a href={x.url} target="_blank" rel="noreferrer">
                          פתיחת קישור
                        </a>
                      )}
                      <button
                        className="secondary-button"
                        onClick={() => {
                          if (confirm("למחוק מוצר?"))
                            onEditRoom(i, {
                              shopping: r.shopping.filter((_, k) => k !== j),
                            });
                        }}
                      >
                        מחיקה
                      </button>
                    </div>
                  ),
              )}
            </section>
          ),
      )}
    </main>
  );
}
export function IdeasPage({ rooms, onEditRoom }: Props) {
  const [filter, setFilter] = useState("all");
  const [max, setMax] = useState("");
  return (
    <main className="room-page">
      <h1>רעיונות DIY</h1>
      <section className="detail-section form-grid">
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">כל החדרים</option>
          {ROOM_NAMES.map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
        <input
          type="number"
          min="0"
          placeholder="עלות מרבית"
          value={max}
          onChange={(e) => setMax(e.target.value)}
        />
      </section>
      {ideas
        .filter(
          (x) =>
            (filter === "all" || x.room === filter) &&
            (!max || x.maxCost <= Number(max)),
        )
        .map((x) => {
          const named = rooms.findIndex((r) => r.name === x.room);
          const i = named >= 0 ? named : ROOM_NAMES.indexOf(x.room);
          const r = rooms[i];
          const added = rooms.some((r) =>
            r.tasks.some((t) => t.ideaId === x.id),
          );
          return (
            <section className="detail-section" key={x.id}>
              <h2>{x.title}</h2>
              <small>
                {r?.name ?? x.room} · {x.category} · {x.minCost}–{x.maxCost} ₪
              </small>
              <p>{x.instructions}</p>
              <button
                className="primary-button"
                disabled={!r || added}
                onClick={() =>
                  onEditRoom(i, {
                    tasks: [
                      ...r.tasks,
                      {
                        name: x.title,
                        status: "פתוח",
                        category: x.category,
                        date: "",
                        approval: false,
                        decision: "טרם הוגש",
                        cost: x.maxCost,
                        notes: x.instructions,
                        ideaId: x.id,
                      },
                    ],
                  })
                }
              >
                {added ? "כבר נוסף" : "הוספה למשימות"}
              </button>
            </section>
          );
        })}
    </main>
  );
}
