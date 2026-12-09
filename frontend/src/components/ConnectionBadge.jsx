const styles = {
  connected: "bg-emerald-100 text-emerald-700",
  connecting: "bg-amber-100 text-amber-700",
  offline: "bg-rose-100 text-rose-700",
};

export default function ConnectionBadge({ connected, connectionCount, error }) {
  let state = "connecting";
  let label = "Conectando";

  if (connected) {
    state = "connected";
    label =
      connectionCount > 1 ? `Conectado (${connectionCount})` : "Conectado";
  } else if (error) {
    state = "offline";
    label = "Sin conexión";
  }

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium ${styles[state]}`}
      title={error || label}
    >
      <span className="h-2 w-2 rounded-full bg-current" />
      {label}
    </span>
  );
}
