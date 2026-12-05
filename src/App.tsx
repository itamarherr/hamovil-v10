import { useState } from "react";
import BottomNav from "./components/BottomNav";
import TasksPage from "./pages/TasksPage";

import { BrowserRouter, Routes, Route, useNavigate } from "react-router-dom";

import { LogOut, LoaderCircle, Save, Undo2 } from "lucide-react";

import HomePage from "./pages/HomePage";
import RoomPage from "./pages/RoomPage";
import LoginPage from "./pages/LoginPage";

import { useHome } from "./hooks/useHome";
import { useHomeEditor } from "./hooks/useHomeEditor";
import { saveHome } from "./services/homeService";

import type { Room } from "./types";

import "./App.css";
import "./styles/auth.css";
import "./styles/editor.css";

function Workspace({
  originalRooms,
  revision,
  onLogout,
}: {
  originalRooms: Room[];
  revision: string;
  onLogout: () => void;
}) {
  const navigate = useNavigate();

  const [savedRooms, setSavedRooms] = useState(originalRooms);

  const [currentRevision, setCurrentRevision] = useState(revision);

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const { rooms, isDirty, editRoom, discardChanges } =
    useHomeEditor(savedRooms);

  async function handleSave() {
    if (!isDirty || saving) return;

    setSaving(true);
    setMessage("");

    try {
      const newRevision = await saveHome(rooms, currentRevision);

      setSavedRooms(rooms);
      setCurrentRevision(newRevision);
      discardChanges();

      setMessage("השינויים נשמרו בהצלחה ✓");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "השמירה נכשלה");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="app" dir="rtl">
      <header className="app-header">
        <span>🏡 הבית שלנו · V10</span>

        <button
          className="logout-button"
          disabled={saving}
          onClick={() => {
            if (!isDirty || confirm("לצאת ללא שמירה?")) {
              onLogout();
            }
          }}
          aria-label="יציאה"
        >
          <LogOut size={20} />
        </button>
      </header>

      {isDirty && (
        <div className="draft-banner">
          <span>יש שינויים שלא נשמרו</span>

          <div className="edit-actions">
            <button
              className="primary-button"
              disabled={saving}
              onClick={handleSave}
            >
              <Save size={18} />
              {saving ? "שומר..." : "שמירה בענן"}
            </button>

            <button
              className="secondary-button"
              disabled={saving}
              onClick={() => {
                discardChanges();
                setMessage("");
              }}
            >
              <Undo2 size={18} />
              ביטול
            </button>
          </div>
        </div>
      )}

      {message && (
        <div className="readonly-banner" role="status">
          {message}
        </div>
      )}

      <fieldset
        disabled={saving}
        style={{
          border: 0,
          padding: 0,
          margin: 0,
          minWidth: 0,
        }}
      >
        <Routes>
          <Route
            path="/tasks"
            element={<TasksPage rooms={rooms} onEditRoom={editRoom} />}
          />

          <Route
            path="/shopping"
            element={
              <main className="room-page">
                <h1>קניות</h1>
              </main>
            }
          />

          <Route
            path="/budget"
            element={
              <main className="room-page">
                <h1>תקציב</h1>
              </main>
            }
          />

          <Route
            path="/ideas"
            element={
              <main className="room-page">
                <h1>רעיונות DIY</h1>
              </main>
            }
          />
          <Route
            path="/"
            element={
              <HomePage
                rooms={rooms}
                onRoomClick={(index) => navigate(`/room/${index}`)}
              />
            }
          />

          <Route
            path="/room/:id"
            element={
              <RoomPage
                rooms={rooms}
                onEditRoom={(index, changes) => {
                  if (!saving) {
                    setMessage("");
                    editRoom(index, changes);
                  }
                }}
              />
            }
          />

          <Route
            path="*"
            element={<button onClick={() => navigate("/")}>חזרה לבית</button>}
          />
        </Routes>
        <BottomNav />
      </fieldset>
    </div>
  );
}

function AppContent() {
  const { user, rooms, revision, loading, error, login, logout } = useHome();

  if (loading) {
    return (
      <main className="loading-page" dir="rtl">
        <LoaderCircle size={42} className="spinner" />
        <h2>טוען את הבית שלנו...</h2>
      </main>
    );
  }

  if (!user) {
    return (
      <div dir="rtl">
        <LoginPage onLogin={login} error={error} />
      </div>
    );
  }

  if (error) {
    return (
      <main className="loading-page" dir="rtl">
        <p className="error-message">{error}</p>

        <button onClick={() => window.location.reload()}>ניסיון חוזר</button>

        <button onClick={logout}>יציאה</button>
      </main>
    );
  }

  return (
    <Workspace
      key={user.uid}
      originalRooms={rooms}
      revision={revision}
      onLogout={logout}
    />
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}
