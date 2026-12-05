import { BrowserRouter, Routes, Route, useNavigate } from "react-router-dom";

import { LogOut, LoaderCircle } from "lucide-react";

import HomePage from "./pages/HomePage";
import RoomPage from "./pages/RoomPage";
import LoginPage from "./pages/LoginPage";

import { useHome } from "./hooks/useHome";

import "./App.css";
import "./styles/auth.css";

function AppContent() {
  const navigate = useNavigate();

  const { user, rooms, loading, error, login, logout } = useHome();

  if (loading) {
    return (
      <main className="loading-page" dir="rtl">
        <LoaderCircle size={42} className="spinner" />

        <h2>טוען את הבית שלנו...</h2>
        <p>מתחבר לנתונים ולתמונות בענן</p>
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
        <h2>לא ניתן לטעון את הבית</h2>
        <p className="error-message">{error}</p>

        <button onClick={() => window.location.reload()}>ניסיון חוזר</button>

        <button onClick={logout}>יציאה</button>
      </main>
    );
  }

  return (
    <div className="app" dir="rtl">
      <header className="app-header">
        <span>🏡 הבית שלנו</span>

        <button className="logout-button" onClick={logout} aria-label="יציאה">
          <LogOut size={20} />
        </button>
      </header>

      <div className="readonly-banner">V10 · נתונים מהענן · קריאה בלבד</div>

      <Routes>
        <Route
          path="/"
          element={
            <HomePage
              rooms={rooms}
              onRoomClick={(index) => navigate(`/room/${index}`)}
            />
          }
        />

        <Route path="/room/:id" element={<RoomPage rooms={rooms} />} />

        <Route
          path="*"
          element={
            <main className="room-page">
              <h2>העמוד לא נמצא</h2>
              <button onClick={() => navigate("/")}>חזרה לבית</button>
            </main>
          }
        />
      </Routes>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}
