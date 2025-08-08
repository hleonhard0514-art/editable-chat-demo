import OpenAI from "openai";
import type { ChatCompletionMessageParam } from "openai/resources/chat/completions";
import { DEFAULT_MODEL, DEFAULT_TEMPERATURE } from "./models";

export const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export type LLMMessage = { role: "system" | "user" | "assistant" | "tool"; content: string; name?: string };

export async function* streamChat({
  model = DEFAULT_MODEL,
  temperature = DEFAULT_TEMPERATURE,
  messages,
}: {
  model?: string;
  temperature?: number;
  messages: LLMMessage[];
}) {
  const response = await openai.chat.completions.create({
    model,
    temperature,
    stream: true,
    messages: messages as ChatCompletionMessageParam[],
  });

  for await (const chunk of response) {
    const delta = chunk.choices?.[0]?.delta?.content;
    if (delta) yield delta;
  }
}
