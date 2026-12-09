import { useState } from "react";
import { api } from "../services/api.js";

function validate(mode, values) {
  const email = values.email.trim();
  const password = values.password;
  const name = values.name.trim();

  if (!email) {
    return "Ingresa tu email";
  }
  if (!password) {
    return "Ingresa tu contraseña";
  }
  if (mode === "register") {
    if (name.length < 2 || name.length > 100) {
      return "El nombre debe tener entre 2 y 100 caracteres";
    }
    if (password.length < 8) {
      return "La contraseña debe tener al menos 8 caracteres";
    }
    if (new TextEncoder().encode(password).length > 72) {
      return "La contraseña es demasiado larga";
    }
  }
  return "";
}

export default function AuthForm({ onAuthenticated }) {
  const [mode, setMode] = useState("login");
  const [values, setValues] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const message = validate(mode, values);
    if (message) {
      setError(message);
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      const body =
        mode === "register"
          ? {
              name: values.name.trim(),
              email: values.email.trim(),
              password: values.password,
            }
          : {
              email: values.email.trim(),
              password: values.password,
            };
      const path = mode === "register" ? "/auth/register" : "/auth/login";
      const result = await api(path, { method: "POST", body });
      onAuthenticated(result);
    } catch (err) {
      setError(err.message || "No se pudo completar la operación");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-lg">
        <h1 className="text-center text-2xl font-semibold text-slate-900">Chat</h1>
        <p className="mt-1 text-center text-sm text-slate-500">
          Ingresa con tu cuenta para comenzar a conversar.
        </p>
        <div className="mt-6 grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError("");
            }}
            className={`rounded-lg px-3 py-2 text-sm font-medium ${
              mode === "login"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-500"
            }`}
          >
            Entrar
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setError("");
            }}
            className={`rounded-lg px-3 py-2 text-sm font-medium ${
              mode === "register"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-500"
            }`}
          >
            Crear cuenta
          </button>
        </div>
        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          {mode === "register" && (
            <div>
              <label
                className="block text-sm font-medium text-slate-700"
                htmlFor="name"
              >
                Nombre
              </label>
              <input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                value={values.name}
                onChange={handleChange}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
              />
            </div>
          )}
          <div>
            <label
              className="block text-sm font-medium text-slate-700"
              htmlFor="email"
            >
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              value={values.email}
              onChange={handleChange}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
            />
          </div>
          <div>
            <label
              className="block text-sm font-medium text-slate-700"
              htmlFor="password"
            >
              Contraseña
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              value={values.password}
              onChange={handleChange}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
            />
          </div>
          {error && <p className="text-sm text-rose-600">{error}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {submitting
              ? "Enviando..."
              : mode === "register"
                ? "Crear cuenta"
                : "Entrar"}
          </button>
        </form>
      </div>
    </div>
  );
}
