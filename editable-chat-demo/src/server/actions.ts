"use server";

import { prisma } from "@/lib/db";
import { recordEdit, pruneDescendants } from "@/lib/edits";
import { nextAssistantIndex } from "./regen";
import { SendMessageSchema, CreateThreadSchema, PreviewEditSchema, ApplyEditSchema, SystemPromptSchema } from "@/lib/schema";
import { revalidatePath } from "next/cache";

export async function createThread(form: unknown) {
  const { title, systemPrompt } = CreateThreadSchema.parse(form ?? {});
  const thread = await prisma.thread.create({
    data: { title: title ?? "New Thread", systemPrompt: systemPrompt ?? "You are a helpful assistant." },
  });
  revalidatePath("/");
  return thread.id;
}

export async function listThreads() {
  return prisma.thread.findMany({ orderBy: { updatedAt: "desc" }, select: { id: true, title: true, updatedAt: true } });
}

export async function getThread(id: string) {
  return prisma.thread.findUnique({ where: { id }, include: { messages: { orderBy: { index: "asc" } } } });
}

export async function deleteThread(id: string) {
  await prisma.thread.delete({ where: { id } });
  revalidatePath("/");
}

export async function setSystemPrompt(data: unknown) {
  const { threadId, systemPrompt } = SystemPromptSchema.parse(data);
  await prisma.thread.update({ where: { id: threadId }, data: { systemPrompt } });
  revalidatePath(`/t/${threadId}`);
}

export async function sendUserMessage(data: unknown) {
  const { threadId, content, temperature, model } = SendMessageSchema.parse(data);
  const idx = await nextAssistantIndex(threadId);
  await prisma.message.create({ data: { threadId, role: "user", content, index: idx, model } });
  await prisma.thread.update({ where: { id: threadId }, data: { updatedAt: new Date() } });
  revalidatePath(`/t/${threadId}`);
}

export async function previewEdit(data: unknown) {
  const { threadId, messageId, newContent } = PreviewEditSchema.parse(data);
  const msg = await prisma.message.findUnique({ where: { id: messageId } });
  if (!msg || msg.role !== "user") throw new Error("Only user messages can be previewed/edited");
  return { ok: true, previewFromIndex: msg.index, newContent } as const;
}

export async function applyEdit(data: unknown) {
  const { threadId, messageId, newContent } = ApplyEditSchema.parse(data);
  const msg = await prisma.message.findUnique({ where: { id: messageId } });
  if (!msg || msg.role !== "user") throw new Error("Only user messages can be edited");
  await prisma.message.update({ where: { id: messageId }, data: { content: newContent } });
  await pruneDescendants(threadId, msg.index);
  await prisma.thread.update({ where: { id: threadId }, data: { updatedAt: new Date() } });
  revalidatePath(`/t/${threadId}`);
  return { ok: true } as const;
}
