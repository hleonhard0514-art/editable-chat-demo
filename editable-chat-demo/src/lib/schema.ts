import { z } from "zod";

export const RoleEnum = z.enum(["system", "user", "assistant", "tool"]);

export const CreateThreadSchema = z.object({
  title: z.string().optional(),
  systemPrompt: z.string().optional(),
});

export const SendMessageSchema = z.object({
  threadId: z.string(),
  content: z.string().min(1),
  temperature: z.number().min(0).max(2).default(0),
  model: z.string().default("gpt-4.1-mini"),
});

export const PreviewEditSchema = z.object({
  threadId: z.string(),
  messageId: z.string(),
  newContent: z.string().min(1),
  temperature: z.number().min(0).max(2).default(0),
  model: z.string().default("gpt-4.1-mini"),
});

export const ApplyEditSchema = PreviewEditSchema;

export const SystemPromptSchema = z.object({
  threadId: z.string(),
  systemPrompt: z.string().min(1),
});
