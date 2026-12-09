import { useCallback, useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import { BACKEND_URL } from "../services/api";

export function useChatSocket({ token, conversationId, onMessage }) {
  const [connected, setConnected] = useState(false);
  const [socketError, setSocketError] = useState("");
  const [joinError, setJoinError] = useState("");
  const [connectionCount, setConnectionCount] = useState(0);

  const socketRef = useRef(null);
  const joinedRef = useRef(null);
  const onMessageRef = useRef(onMessage);

  useEffect(() => {
    onMessageRef.current = onMessage;
  }, [onMessage]);

  useEffect(() => {
    if (!token) {
      return undefined;
    }

    const socket = io(BACKEND_URL, { auth: { token } });
    socketRef.current = socket;

    const handleConnect = () => {
      setConnected(true);
      setSocketError("");
      setConnectionCount((count) => count + 1);
    };

    const handleDisconnect = () => {
      setConnected(false);
      joinedRef.current = null;
    };

    const handleConnectError = (error) => {
      setConnected(false);
      setSocketError(error?.message || "No se pudo conectar con el servidor");
      joinedRef.current = null;
    };

    const handleMessage = (message) => {
      onMessageRef.current?.(message);
    };

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("connect_error", handleConnectError);
    socket.on("message:new", handleMessage);

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("connect_error", handleConnectError);
      socket.off("message:new", handleMessage);
      socket.disconnect();
      socketRef.current = null;
      joinedRef.current = null;
    };
  }, [token]);

  useEffect(() => {
    const socket = socketRef.current;

    if (!socket || !connected || !conversationId) {
      return undefined;
    }

    let released = false;

    setJoinError("");
    joinedRef.current = conversationId;

    socket.emit("conversation:join", conversationId, (ack) => {
      if (released) {
        return;
      }

      if (!ack?.ok) {
        setJoinError(ack?.error || "No se pudo abrir la conversación");
      }
    });

    return () => {
      released = true;

      if (joinedRef.current === conversationId) {
        joinedRef.current = null;
      }

      if (socket.connected) {
        socket.emit("conversation:leave", conversationId);
      }
    };
  }, [conversationId, connected]);

  const send = useCallback((targetConversationId, content) => {
    const socket = socketRef.current;

    if (!socket || !socket.connected) {
      return Promise.reject(new Error("Sin conexión con el servidor"));
    }

    return new Promise((resolve, reject) => {
      socket.timeout(5000).emit(
        "message:send",
        { conversationId: targetConversationId, content },
        (error, ack) => {
          if (error) {
            reject(new Error("El servidor no respondió a tiempo"));
            return;
          }

          if (!ack?.ok) {
            reject(new Error(ack?.error || "No se pudo enviar el mensaje"));
            return;
          }

          resolve(ack.message);
        },
      );
    });
  }, []);

  return {
    connected,
    connectionError: socketError || joinError,
    connectionCount,
    send,
  };
}
