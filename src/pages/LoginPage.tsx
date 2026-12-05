import { House, LockKeyhole } from "lucide-react";

interface LoginPageProps {
  onLogin: () => void;
  error: string;
}

export default function LoginPage({ onLogin, error }: LoginPageProps) {
  return (
    <main className="login-page">
      <div className="login-card">
        <div className="login-logo">
          <House size={48} />
        </div>

        <h1>הבית ברחוב המוביל</h1>

        <p>המקום שבו החלומות שלנו הופכים לבית</p>

        <button className="login-button" onClick={onLogin}>
          התחברות עם Google
        </button>

        <div className="private-notice">
          <LockKeyhole size={16} />
          כניסה פרטית למשפחה בלבד
        </div>

        {error && (
          <p className="error-message" role="alert">
            {error}
          </p>
        )}

        <small>גרסה 10 · פיתוח מקומי</small>
      </div>
    </main>
  );
}
