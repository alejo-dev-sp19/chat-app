export function conversationLabel(conversation, currentUserId) {
  const title = conversation?.title?.trim();

  if (title) {
    return title;
  }

  const names = (conversation?.members || [])
    .map((member) => member?.user)
    .filter((user) => user && user.id !== currentUserId)
    .map((user) => user.name?.trim())
    .filter(Boolean);

  if (names.length > 0) {
    return names.join(", ");
  }

  return "Conversación";
}
