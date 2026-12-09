# Chat App - Frontend

Cliente web para el chat en tiempo real. Construido con React, Vite, Tailwind CSS 4 y Socket.IO.

## Requisitos

- Bun 1.4 o superior
- Backend del chat disponible en `http://localhost:3100`

## Instalación

```bash
cd frontend
bun install
```

## Variables de entorno

Crea un archivo `.env.local` a partir de `.env.example`:

```
VITE_BACKEND_URL=http://localhost:3100
```

`VITE_BACKEND_URL` define la URL del backend para las peticiones HTTP y la conexión Socket.IO. Si no se define, se usa `http://localhost:3100` por defecto.

## Comandos

```bash
bun --bun run dev       # Servidor de desarrollo en http://localhost:5173
bun --bun run build     # Compila la aplicación para producción en dist/
bun --bun run preview   # Sirve la compilación de producción
```

Para exponer el servidor de desarrollo con host y puerto fijos:

```bash
bun --bun run dev --host localhost --port 5173 --strictPort
```

## Estructura

```
frontend/
  src/
    components/
      AuthForm.jsx
      Chat.jsx
      ConnectionBadge.jsx
      ConversationSidebar.jsx
      MessageComposer.jsx
      MessageList.jsx
    hooks/
      useChatSocket.js
    services/
      api.js
    utils/
      conversations.js
      messages.js
    App.jsx
    index.css
    main.jsx
  .env.example
  index.html
  package.json
  vite.config.js
```

## Flujo de Socket.IO

El hook `useChatSocket` gestiona la conexión autenticada con el backend.

- Conexión: el token se envía en `auth.token` al crear el socket.
- `conversation:join(conversationId, ack)`: une al usuario a la sala `conversation:<id>`. El ack devuelve `{ ok: true }` o `{ ok: false, error }`.
- `conversation:leave(conversationId)`: abandona la sala anterior.
- `message:send({ conversationId, content }, ack)`: envía un mensaje. El ack devuelve `{ ok: true, message }` o `{ ok: false, error }`.
- `message:new`: evento emitido por el servidor a la sala cuando llega un mensaje nuevo.

El hook vuelve a unirse a la sala activa cada vez que se reconecta el socket.

## Solución de problemas

- Sin conexión: verifica que el backend esté en ejecución en `VITE_BACKEND_URL`.
- Error de autenticación: cierra sesión y vuelve a entrar; el token puede haber vencido.
- Lista vacía de usuarios o conversaciones: confirma que el backend responde en `/api/users` y `/api/conversations`.
