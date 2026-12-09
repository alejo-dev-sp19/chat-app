import { useEffect, useRef } from "react";

function formatTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  return date.toLocaleTimeString("es-ES", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function MessageList({ messages, currentUserId, loading }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, [messages]);

  return (
    <div className="flex h-full flex-col gap-3 overflow-y-auto p-4">
      {loading && (
        <p className="text-sm text-slate-500">Cargando mensajes...</p>
      )}
      {!loading && messages.length === 0 && (
        <p className="text-sm text-slate-500">
          Envía el primer mensaje de esta conversación.
        </p>
      )}
      {messages.map((message) => {
        const own = message.senderId === currentUserId;
        return (
          <div
            key={message.id}
            className={`flex ${own ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[75%] rounded-2xl px-3 py-2 ${
                own ? "bg-indigo-100" : "bg-slate-100"
              }`}
            >
              {!own && (
                <p className="text-xs font-semibold text-slate-600">
                  {message.sender?.name || "Usuario"}
                </p>
              )}
              <p className="whitespace-pre-wrap break-words text-sm text-slate-800">
                {message.content}
              </p>
              <p className="mt-1 text-right text-[10px] text-slate-500">
                {formatTime(message.createdAt)}
              </p>
            </div>
          </div>
        );
      })}
      <div ref={bottomRef} />
    </div>
  );
}
