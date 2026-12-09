export function mergeMessages(existing, incoming) {
  const byId = new Map();

  for (const message of existing) {
    byId.set(message.id, message);
  }

  const list = Array.isArray(incoming) ? incoming : [incoming];

  for (const message of list) {
    if (!message || !message.id) {
      continue;
    }

    byId.set(message.id, message);
  }

  return Array.from(byId.values()).sort((a, b) => {
    const diff = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();

    if (diff !== 0) {
      return diff;
    }

    return a.id.localeCompare(b.id);
  });
}
