import { useCallback, useEffect, useRef, useState } from "react";
import { api, ApiError } from "../services/api.js";
import { useChatSocket } from "../hooks/useChatSocket.js";
import { mergeMessages } from "../utils/messages.js";
import ConnectionBadge from "./ConnectionBadge.jsx";
import ConversationSidebar from "./ConversationSidebar.jsx";
import MessageList from "./MessageList.jsx";
import MessageComposer from "./MessageComposer.jsx";

export default function Chat({ session, onLogout, onUnauthorized }) {
  const { token, user } = session;
  const [users, setUsers] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [messagesByConversation, setMessagesByConversation] = useState({});
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [loadingConversations, setLoadingConversations] = useState(true);
  const [refreshingConversations, setRefreshingConversations] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [loadError, setLoadError] = useState("");

  const conversationsRef = useRef(conversations);

  useEffect(() => {
    conversationsRef.current = conversations;
  }, [conversations]);

  const handleApiError = useCallback(
    (error) => {
      if (error instanceof ApiError && error.status === 401) {
        onUnauthorized();
        return "";
      }
      return error.message;
    },
    [onUnauthorized]
  );

  const refreshConversations = useCallback(async () => {
    setRefreshingConversations(true);
    try {
      const result = await api("/conversations", { token });
      setConversations(result.conversations || []);
      setLoadError("");
    } catch (error) {
      setLoadError(handleApiError(error) || "No se pudo actualizar la lista");
    } finally {
      setRefreshingConversations(false);
    }
  }, [token, handleApiError]);

  const handleIncomingMessage = useCallback(
    (message) => {
      if (!message?.conversationId) {
        return;
      }
      setMessagesByConversation((prev) => ({
        ...prev,
        [message.conversationId]: mergeMessages(
          prev[message.conversationId] || [],
          message
        ),
      }));
      if (
        !conversationsRef.current.some(
          (item) => item.id === message.conversationId
        )
      ) {
        refreshConversations();
      }
    },
    [refreshConversations]
  );

  const { connected, socketError, joinError, connectionCount, send } =
    useChatSocket({
      token,
      conversationId: activeConversationId,
      onMessage: handleIncomingMessage,
    });

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    async function load() {
      try {
        const [usersResult, conversationsResult] = await Promise.all([
          api("/users", { token, signal: controller.signal }),
          api("/conversations", { token, signal: controller.signal }),
        ]);
        if (cancelled) {
          return;
        }
        const nextConversations = conversationsResult.conversations || [];
        setUsers(usersResult.users || []);
        setConversations(nextConversations);
        setActiveConversationId((prev) => {
          if (prev && nextConversations.some((item) => item.id === prev)) {
            return prev;
          }
          return nextConversations[0]?.id ?? null;
        });
        setLoadError("");
      } catch (error) {
        if (cancelled || error.name === "AbortError") {
          return;
        }
        setLoadError(handleApiError(error) || "No se pudo cargar la información");
      } finally {
        if (!cancelled) {
          setLoadingConversations(false);
        }
      }
    }

    load();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [token, handleApiError]);

  useEffect(() => {
    if (!activeConversationId) {
      return;
    }
    const controller = new AbortController();
    let cancelled = false;

    async function loadMessages() {
      setLoadingMessages(true);
      try {
        const result = await api(
          `/conversations/${activeConversationId}/messages?limit=30`,
          { token, signal: controller.signal }
        );
        if (cancelled) {
          return;
        }
        const incoming = result.messages || [];
        setMessagesByConversation((prev) => ({
          ...prev,
          [activeConversationId]: mergeMessages(
            prev[activeConversationId] || [],
            incoming
          ),
        }));
        setLoadError("");
      } catch (error) {
        if (cancelled || error.name === "AbortError") {
          return;
        }
        setLoadError(handleApiError(error) || "No se pudieron cargar los mensajes");
      } finally {
        if (!cancelled) {
          setLoadingMessages(false);
        }
      }
    }

    loadMessages();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [activeConversationId, connectionCount, token, handleApiError]);

  const handleCreateConversation = useCallback(
    async (payload) => {
      try {
        const result = await api("/conversations", {
          method: "POST",
          token,
          body: payload,
        });
        const conversation = result.conversation;
        setConversations((prev) => {
          if (prev.some((item) => item.id === conversation.id)) {
            return prev.map((item) =>
              item.id === conversation.id ? conversation : item
            );
          }
          return [conversation, ...prev];
        });
        setActiveConversationId(conversation.id);
        return conversation;
      } catch (error) {
        throw new Error(
          handleApiError(error) || "No se pudo crear la conversación"
        );
      }
    },
    [token, handleApiError]
  );

  const handleSend = useCallback(
    async (content) => {
      if (!activeConversationId) {
        throw new Error("Selecciona una conversación");
      }
      setSending(true);
      try {
        const message = await send(activeConversationId, content);
        if (message) {
          setMessagesByConversation((prev) => ({
            ...prev,
            [activeConversationId]: mergeMessages(
              prev[activeConversationId] || [],
              message
            ),
          }));
        }
      } finally {
        setSending(false);
      }
    },
    [activeConversationId, send]
  );

  const activeMessages = activeConversationId
    ? messagesByConversation[activeConversationId] || []
    : [];

  return (
    <div className="flex h-screen flex-col bg-slate-100">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <h1 className="text-lg font-semibold text-slate-900">Chat</h1>
            <ConnectionBadge
              connected={connected}
              connectionCount={connectionCount}
              error={socketError || joinError}
            />
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-slate-600">{user.name}</span>
            <button
              type="button"
              onClick={onLogout}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              Cerrar sesión
            </button>
          </div>
        </div>
      </header>
      <div className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 gap-4 overflow-hidden p-4 md:grid-cols-[16rem_minmax(0,1fr)]">
        <div className="h-72 min-h-0 overflow-hidden md:h-full">
          <ConversationSidebar
            conversations={conversations}
            users={users}
            currentUserId={user.id}
            activeConversationId={activeConversationId}
            onSelect={setActiveConversationId}
            onCreate={handleCreateConversation}
            onRefresh={refreshConversations}
            refreshing={refreshingConversations}
            loading={loadingConversations}
            blocked={sending}
          />
        </div>
        <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl bg-white shadow-sm">
          {loadError && (
            <p className="border-b border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-700">
              {loadError}
            </p>
          )}
          {activeConversationId ? (
            <>
              <div className="min-h-0 flex-1 overflow-hidden">
                <MessageList
                  messages={activeMessages}
                  currentUserId={user.id}
                  loading={loadingMessages}
                />
              </div>
              <MessageComposer
                onSend={handleSend}
                disabled={!connected}
                sending={sending}
              />
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center p-6 text-center text-sm text-slate-500">
              {loadingConversations
                ? "Cargando conversaciones..."
                : "Crea o selecciona una conversación para empezar."}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
