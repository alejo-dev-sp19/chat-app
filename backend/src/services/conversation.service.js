import { prisma } from "../config/prisma.js";
import { HttpError } from "../utils/http-error.js";
import { publicUserSelect } from "../utils/public-user.js";
import { uuidSchema } from "../validators/schemas.js";

export async function createConversation(userId, { title, memberIds }) {
  // Incluye al autenticado y elimina IDs repetidos.
  const ids = [...new Set([userId, ...memberIds])];
  if (ids.length < 2) {
    throw new HttpError(400, "Una conversación requiere al menos dos usuarios distintos");
  }

  const count = await prisma.user.count({ where: { id: { in: ids } } });
  if (count !== ids.length) throw new HttpError(400, "Algún participante no existe");

  return prisma.conversation.create({
    data: {
      title,
      members: { create: ids.map((id) => ({ userId: id })) },
    },
    include: {
      members: { include: { user: { select: publicUserSelect } } },
    },
  });
}

export function listConversations(userId) {
  return prisma.conversation.findMany({
    where: { members: { some: { userId } } },
    include: {
      members: { include: { user: { select: publicUserSelect } } },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function requireMembership(userId, conversationId) {
  const parsed = uuidSchema.safeParse(conversationId);
  if (!parsed.success) throw new HttpError(400, "Identificador de conversación inválido");

  const member = await prisma.conversationMember.findUnique({
    where: {
      userId_conversationId: { userId, conversationId },
    },
  });
  if (!member) {
    throw new HttpError(403, "No perteneces a esta conversación");
  }
}

export async function getMemberIds(conversationId) {
  const members = await prisma.conversationMember.findMany({
    where: { conversationId },
    select: { userId: true },
  });
  return members.map((m) => m.userId);
}
