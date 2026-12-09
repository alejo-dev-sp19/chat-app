import { useState } from "react";
import { conversationLabel } from "../utils/conversations.js";

export default function ConversationSidebar({
  conversations,
  users,
  currentUserId,
  activeConversationId,
  onSelect,
  onCreate,
  onRefresh,
  refreshing,
  loading,
  blocked,
}) {
  const [title, setTitle] = useState("");
  const [selected, setSelected] = useState([]);
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState("");

  const others = users.filter((user) => user.id !== currentUserId);

  function toggleMember(userId) {
    setSelected((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId]
    );
  }

  async function handleCreate(event) {
    event.preventDefault();
    if (selected.length === 0) {
      setFormError("Selecciona al menos un participante");
      return;
    }
    setFormError("");
    setCreating(true);
    try {
      await onCreate({ title: title.trim() || undefined, memberIds: selected });
      setTitle("");
      setSelected([]);
    } catch (err) {
      setFormError(err.message || "No se pudo crear la conversación");
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="flex h-full flex-col gap-4 overflow-y-auto border-b border-slate-200 bg-white p-4 md:border-b-0 md:border-r">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          Conversaciones
        </h2>
        <button
          type="button"
          onClick={onRefresh}
          disabled={refreshing || blocked}
          className="rounded-lg border border-slate-200 px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-60"
        >
          {refreshing ? "Actualizando..." : "Actualizar lista"}
        </button>
      </div>
      <div className="space-y-1">
        {loading && (
          <p className="text-sm text-slate-500">Cargando conversaciones...</p>
        )}
        {!loading && conversations.length === 0 && (
          <p className="text-sm text-slate-500">
            Todavía no hay conversaciones.
          </p>
        )}
        {conversations.map((conversation) => {
          const active = conversation.id === activeConversationId;
          return (
            <button
              key={conversation.id}
              type="button"
              onClick={() => onSelect(conversation.id)}
              className={`w-full rounded-lg px-3 py-2 text-left text-sm ${
                active
                  ? "bg-indigo-600 text-white"
                  : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              <span className="block truncate font-medium">
                {conversationLabel(conversation, currentUserId)}
              </span>
            </button>
          );
        })}
      </div>
      <form
        className="mt-auto space-y-3 border-t border-slate-200 pt-4"
        onSubmit={handleCreate}
      >
        <h3 className="text-sm font-semibold text-slate-700">
          Nueva conversación
        </h3>
        <input
          type="text"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Título (opcional)"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
        />
        <div className="max-h-40 space-y-1 overflow-y-auto rounded-lg border border-slate-200 p-2">
          {others.length === 0 && (
            <p className="text-xs text-slate-500">
              No hay otros usuarios disponibles.
            </p>
          )}
          {others.map((user) => (
            <label
              key={user.id}
              className="flex items-center gap-2 text-sm text-slate-700"
            >
              <input
                type="checkbox"
                checked={selected.includes(user.id)}
                onChange={() => toggleMember(user.id)}
                disabled={blocked || creating}
              />
              <span className="truncate">{user.name}</span>
            </label>
          ))}
        </div>
        {formError && <p className="text-sm text-rose-600">{formError}</p>}
        <button
          type="submit"
          disabled={creating || blocked}
          className="w-full rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {creating ? "Creando..." : "Nueva conversación"}
        </button>
      </form>
    </div>
  );
}
