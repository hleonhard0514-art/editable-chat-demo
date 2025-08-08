import { prisma } from "@/lib/db";
import { estimateTokens } from "@/lib/tokens";

export async function buildMessagesUpTo(threadId: string, untilIndex?: number) {
  const thread = await prisma.thread.findUnique({ where: { id: threadId } });
  if (!thread) throw new Error("Thread not found");
  const messages = await prisma.message.findMany({
    where: { threadId },
    orderBy: { index: "asc" },
  });

  const system: any = { role: "system", content: thread.systemPrompt };
  const llmMessages = [system, ...messages
    .filter(m => untilIndex === undefined || m.index <= untilIndex)
    .map(m => ({ role: m.role as any, content: m.content }))];

  return { thread, llmMessages };
}

export async function nextAssistantIndex(threadId: string) {
  const last = await prisma.message.findFirst({ where: { threadId }, orderBy: { index: "desc" } });
  return last ? last.index + 1 : 0;
}

export function countInOutTokens(prompt: string, completion: string) {
  const tokensIn = estimateTokens(prompt);
  const tokensOut = estimateTokens(completion);
  return { tokensIn, tokensOut };
}
