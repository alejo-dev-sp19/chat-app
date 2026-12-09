import { useState } from "react";

const MAX_LENGTH = 4000;

export default function MessageComposer({ onSend, disabled, sending }) {
  const [content, setContent] = useState("");
  const [error, setError] = useState("");

  const trimmed = content.trim();
  const canSend = !disabled && !sending && trimmed.length > 0;

  async function submitMessage() {
    if (!canSend) {
      return;
    }
    setError("");
    try {
      await onSend(trimmed);
      setContent("");
    } catch (err) {
      setError(err.message || "No se pudo enviar el mensaje");
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    submitMessage();
  }

  function handleKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      submitMessage();
    }
  }

  return (
    <form
      className="border-t border-slate-200 bg-white p-4"
      onSubmit={handleSubmit}
    >
      <div className="flex items-end gap-2">
        <textarea
          value={content}
          onChange={(event) => setContent(event.target.value)}
          onKeyDown={handleKeyDown}
          maxLength={MAX_LENGTH}
          rows={1}
          disabled={disabled}
          placeholder={disabled ? "Sin conexión..." : "Escribe un mensaje"}
          className="min-h-[2.5rem] flex-1 resize-none rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 disabled:bg-slate-100"
        />
        <button
          type="submit"
          disabled={!canSend}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {sending ? "Enviando..." : "Enviar"}
        </button>
      </div>
      <div className="mt-1 flex items-center justify-between">
        <span className="text-xs text-rose-600">{error}</span>
        <span className="text-xs text-slate-400">
          {content.length}/{MAX_LENGTH}
        </span>
      </div>
    </form>
  );
}
