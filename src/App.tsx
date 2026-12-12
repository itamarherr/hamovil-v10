import { BudgetPage, ShoppingPage, IdeasPage } from "./pages/Extras";
import { createRoom } from "./data/rooms";
import { addHistory } from "./utils/roomUpdates";
import { useEffect } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "./services/firebase";
import { loadHome, validateRooms } from "./services/homeService";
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

  const { rooms, isDirty, editRoom: rawEditRoom, discardChanges, replaceRooms } =
    useHomeEditor(savedRooms);

  function editRoom(index:number, changes:Partial<Room>){
    const room=rooms[index]; if(!room||saving)return;
    rawEditRoom(index,{...changes,history:addHistory(room,`עדכון: ${Object.keys(changes).join(", ")}`).history});
  }
  useEffect(()=>{
    if(isDirty||saving)return;
    let active=true; let request=0;
    const unsubscribe=onSnapshot(doc(db,"family","head"),snapshot=>{
      if(snapshot.metadata.hasPendingWrites||snapshot.data()?.rev===currentRevision)return;
      const id=++request;
      void loadHome().then(data=>{if(active&&id===request){setSavedRooms(data.rooms);setCurrentRevision(data.revision);}}).catch(()=>{if(active)setMessage("סנכרון נכשל; נסו לרענן");});
    },()=>{if(active)setMessage("סנכרון אינו זמין");});
    return ()=>{active=false;unsubscribe();};
  },[isDirty,saving,currentRevision]);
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
            element={<ShoppingPage rooms={rooms} onEditRoom={editRoom} />}
          />

          <Route
            path="/budget"
            element={<BudgetPage rooms={rooms} onEditRoom={editRoom} />}
          />

          <Route
            path="/ideas"
            element={<IdeasPage rooms={rooms} onEditRoom={editRoom} />}
          />
          <Route
            path="/"
            element={
              <HomePage
                rooms={rooms}
                onAddRoom={()=>{const name=prompt("שם החלל החדש")?.trim();if(name&&!rooms.some(r=>r.name===name))replaceRooms([...rooms,createRoom(name)]);}}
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
        <section className="detail-section backup-tools"><button className="secondary-button" onClick={()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(rooms)],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download="home-backup.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}}>גיבוי JSON</button><label className="photo-upload">שחזור גיבוי<input type="file" accept=".json,application/json" onChange={async e=>{const file=e.target.files?.[0];e.target.value="";if(!file)return;try{const data=validateRooms(JSON.parse(await file.text()));if(data.length&&confirm("להחליף את הנתונים המקומיים בגיבוי? השינוי יישמר בענן רק לאחר אישור."))replaceRooms(data);}catch{alert("קובץ גיבוי לא תקין");}}}/></label></section>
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
