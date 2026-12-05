import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";

import type {
  Room,
  Task,
  TaskStatus,
  TaskCategory,
  Assignee,
  ApprovalStatus,
} from "../types";

const categories: TaskCategory[] = [
  "DIY",
  "שדרוגים",
  "ארגון",
  "קניות",
  "תיקונים",
  "ניקיון",
  "כללי",
];

const statuses: TaskStatus[] = ["פתוח", "בתהליך", "הושלם"];

interface Props {
  rooms: Room[];
  onEditRoom: (index: number, changes: Partial<Room>) => void;
}

export default function TasksPage({ rooms, onEditRoom }: Props) {
  const [name, setName] = useState("");
  const [roomIndex, setRoomIndex] = useState(0);

  const [category, setCategory] = useState<TaskCategory>("כללי");

  const [search, setSearch] = useState("");
  const [roomFilter, setRoomFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const tasks = rooms.flatMap((room, r) =>
    room.tasks.map((task, t) => ({
      task,
      room,
      r,
      t,
    })),
  );

  const filtered = tasks.filter(
    ({ task, r }) =>
      (roomFilter === "all" || Number(roomFilter) === r) &&
      (statusFilter === "all" || task.status === statusFilter) &&
      (categoryFilter === "all" ||
        (task.category || "כללי") === categoryFilter) &&
      task.name.toLowerCase().includes(search.toLowerCase()),
  );

  function addTask() {
    if (!name.trim() || !rooms[roomIndex]) return;

    const task: Task = {
      name: name.trim(),
      status: "פתוח",
      category,
      date: "",
      cost: 0,
      assignee: "",
      notes: "",
      approval: false,
      decision: "טרם הוגש",
    };

    onEditRoom(roomIndex, {
      tasks: [...rooms[roomIndex].tasks, task],
    });

    setName("");
  }

  function updateTask(r: number, t: number, changes: Partial<Task>) {
    onEditRoom(r, {
      tasks: rooms[r].tasks.map((task, i) =>
        i === t ? { ...task, ...changes } : task,
      ),
    });
  }

  function deleteTask(r: number, t: number) {
    if (!confirm("למחוק את המשימה?")) return;

    onEditRoom(r, {
      tasks: rooms[r].tasks.filter((_, i) => i !== t),
    });
  }

  const completed = tasks.filter(({ task }) => task.status === "הושלם").length;

  return (
    <main className="room-page">
      <h1>המשימות שלנו</h1>

      <p>
        {completed} מתוך {tasks.length} הושלמו
      </p>

      <section className="detail-section">
        <h2>הוספת משימה מהירה</h2>

        <form
          className="form-grid"
          onSubmit={(event) => {
            event.preventDefault();
            addTask();
          }}
        >
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="מה צריך לעשות?"
            required
          />

          <select
            value={roomIndex}
            onChange={(e) => setRoomIndex(Number(e.target.value))}
          >
            {rooms.map((room, i) => (
              <option key={i} value={i}>
                {room.name}
              </option>
            ))}
          </select>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as TaskCategory)}
          >
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>

          <button className="primary-button" type="submit">
            <Plus size={18} />
            הוספת משימה
          </button>
        </form>
      </section>

      <section className="detail-section">
        <h2>סינון משימות</h2>

        <div className="form-grid">
          <input
            placeholder="חיפוש משימה..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={roomFilter}
            onChange={(e) => setRoomFilter(e.target.value)}
          >
            <option value="all">כל החדרים</option>

            {rooms.map((room, i) => (
              <option key={i} value={i}>
                {room.name}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">כל הסטטוסים</option>

            {statuses.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="all">כל הקטגוריות</option>

            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
      </section>

      {filtered.map(({ task, room, r, t }) => (
        <section className="detail-section" key={`${r}-${t}`}>
          <div className="task-heading">
            <input
              type="checkbox"
              checked={task.status === "הושלם"}
              aria-label={`סיום משימה: ${task.name}`}
              onChange={(e) =>
                updateTask(r, t, {
                  status: e.target.checked ? "הושלם" : "פתוח",
                })
              }
            />

            <strong
              style={{
                textDecoration:
                  task.status === "הושלם" ? "line-through" : "none",
              }}
            >
              {task.name}
            </strong>

            <button
              className="delete-button"
              onClick={() => deleteTask(r, t)}
              aria-label="מחיקת משימה"
            >
              <Trash2 size={18} />
            </button>
          </div>

          <small>
            {room.name} · {task.category || "כללי"}
          </small>

          <details>
            <summary>עריכת פרטים</summary>

            <div className="form-grid">
              <label>
                שם המשימה
                <input
                  value={task.name}
                  onChange={(e) =>
                    updateTask(r, t, {
                      name: e.target.value,
                    })
                  }
                />
              </label>

              <label>
                סטטוס
                <select
                  value={task.status}
                  onChange={(e) =>
                    updateTask(r, t, {
                      status: e.target.value as TaskStatus,
                    })
                  }
                >
                  {statuses.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>

              <label>
                קטגוריה
                <select
                  value={task.category || "כללי"}
                  onChange={(e) =>
                    updateTask(r, t, {
                      category: e.target.value as TaskCategory,
                    })
                  }
                >
                  {categories.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>

              <label>
                תאריך יעד
                <input
                  type="date"
                  value={task.date || ""}
                  onChange={(e) =>
                    updateTask(r, t, {
                      date: e.target.value,
                    })
                  }
                />
              </label>

              <label>
                עלות משוערת
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={task.cost ?? ""}
                  onChange={(e) =>
                    updateTask(r, t, {
                      cost: e.target.value,
                    })
                  }
                />
              </label>

              <label>
                אחראי
                <select
                  value={task.assignee || ""}
                  onChange={(e) =>
                    updateTask(r, t, {
                      assignee: e.target.value as Assignee,
                    })
                  }
                >
                  <option value="">לא נקבע</option>
                  <option>אני</option>
                  <option>אשתי</option>
                  <option>שנינו</option>
                </select>
              </label>

              <label>
                אישור
                <select
                  value={task.decision || "טרם הוגש"}
                  onChange={(e) =>
                    updateTask(r, t, {
                      decision: e.target.value as ApprovalStatus,
                      approval: e.target.value !== "טרם הוגש",
                    })
                  }
                >
                  <option>טרם הוגש</option>
                  <option>ממתין</option>
                  <option>אושר</option>
                  <option>נדחה</option>
                </select>
              </label>

              <label>
                הערות למשימה
                <textarea
                  rows={3}
                  placeholder="הערות..."
                  value={task.notes || ""}
                  onChange={(e) =>
                    updateTask(r, t, {
                      notes: e.target.value,
                    })
                  }
                />
              </label>
            </div>
          </details>
        </section>
      ))}

      {filtered.length === 0 && <p>אין משימות שמתאימות לסינון</p>}
    </main>
  );
}
