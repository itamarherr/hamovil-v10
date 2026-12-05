import { useEffect, useState } from "react";

import { onAuthStateChanged, signInWithPopup, signOut } from "firebase/auth";

import type { User } from "firebase/auth";
import type { Room } from "../types";

import { auth, googleProvider } from "../services/firebase";

import { loadHome } from "../services/homeService";

export function useHome() {
  const [user, setUser] = useState<User | null>(null);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [revision, setRevision] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    let requestId = 0;

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      const currentRequest = ++requestId;

      if (!active) return;

      setUser(currentUser);
      setRooms([]);
      setError("");
      setLoading(true);

      try {
        if (currentUser) {
          const data = await loadHome();

          if (active && currentRequest === requestId) {
            setRooms(data.rooms);
            setRevision(data.revision);
          }
        }
      } catch (err) {
        if (active && currentRequest === requestId) {
          setError(err instanceof Error ? err.message : "טעינת הנתונים נכשלה");
        }
      } finally {
        if (active && currentRequest === requestId) {
          setLoading(false);
        }
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  async function login() {
    setError("");

    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setError(err instanceof Error ? err.message : "ההתחברות נכשלה");
    }
  }

  async function logout() {
    try {
      await signOut(auth);
    } catch (err) {
      setError(err instanceof Error ? err.message : "היציאה נכשלה");
    }
  }
  return {
    user,
    rooms,
    revision,
    loading,
    error,
    login,
    logout,
  };
}
