import { useCallback, useEffect, useState } from "react";
import AuthForm from "./components/AuthForm.jsx";
import Chat from "./components/Chat.jsx";

const STORAGE_KEY = "laboratorio-chat";

function readSession() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw);
    if (parsed?.token && parsed?.user?.id) {
      return { token: parsed.token, user: parsed.user };
    }
    return null;
  } catch {
    return null;
  }
}

export default function App() {
  const [session, setSession] = useState(readSession);

  useEffect(() => {
    try {
      if (session) {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session));
      } else {
        sessionStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      return;
    }
  }, [session]);

  const handleLogout = useCallback(() => {
    setSession(null);
  }, []);

  if (!session) {
    return <AuthForm onAuthenticated={(result) => setSession(result)} />;
  }

  return (
    <Chat
      session={session}
      onLogout={handleLogout}
      onUnauthorized={handleLogout}
    />
  );
}
