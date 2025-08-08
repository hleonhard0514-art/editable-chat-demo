import { prisma } from "./db";

export async function recordEdit(messageId: string, previousContent: string, newContent: string) {
  return prisma.messageEdit.create({
    data: { messageId, previousContent, newContent },
  });
}

export async function pruneDescendants(threadId: string, startingIndex: number) {
  await prisma.toolCall.deleteMany({
    where: { message: { threadId, index: { gt: startingIndex } } },
  });
  await prisma.message.deleteMany({ where: { threadId, index: { gt: startingIndex } } });
}
