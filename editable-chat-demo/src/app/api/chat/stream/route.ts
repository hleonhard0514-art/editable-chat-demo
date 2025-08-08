import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { streamChat } from "@/lib/openai";
import { countInOutTokens, nextAssistantIndex } from "@/server/regen";
import { DEFAULT_MODEL, DEFAULT_TEMPERATURE } from "@/lib/models";

function runTool(name: string, args: any) {
  if (name === "getTime") {
    return { now: new Date().toISOString() };
  }
  if (name === "searchDocs") {
    const q = String(args?.query || "");
    return { query: q, hits: [
      { id: "doc-1", title: "Getting Started", snippet: "How to set up the project..." },
      { id: "doc-2", title: "Editing Flow", snippet: "Preview vs Apply explained..." },
    ] };
  }
  return { error: `Unknown tool: ${name}` };
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { threadId, mode, fromIndex, newUserContent, temperature, model } = body as {
    threadId: string;
    mode: "send" | "preview";
    fromIndex?: number;
    newUserContent?: string;
    temperature?: number;
    model?: string;
  };

  const encoder = new TextEncoder();

  return new Response(
    new ReadableStream({
      start: async (controller) => {
        try {
          const thread = await prisma.thread.findUnique({ where: { id: threadId } });
          if (!thread) throw new Error("Thread not found");

          const all = await prisma.message.findMany({ where: { threadId }, orderBy: { index: "asc" } });

          let stitched: { role: "system"|"user"|"assistant"|"tool"; content: string }[] = [{ role: "system", content: thread.systemPrompt }];
          for (const m of all) {
            if (fromIndex !== undefined && m.index === fromIndex && newUserContent) {
              stitched.push({ role: m.role as any, content: newUserContent });
            } else if (fromIndex !== undefined && m.index > fromIndex) {
              break;
            } else {
              stitched.push({ role: m.role as any, content: m.content });
            }
          }

          stitched.push({ role: "system", content: "You can call tools by emitting JSON: {tool: 'name', args: {...}}. Only call if necessary." });

          let completion = "";
          for await (const token of streamChat({
            model: model ?? DEFAULT_MODEL,
            temperature: temperature ?? DEFAULT_TEMPERATURE,
            messages: stitched as any,
          })) {
            completion += token;
            controller.enqueue(encoder.encode(token));
          }

          let toolResult: any = null;
          try {
            const jsonStart = completion.indexOf("{"tool"");
            if (jsonStart !== -1) {
              const jsonEnd = completion.indexOf("}", jsonStart);
              const jsonStr = completion.substring(jsonStart, jsonEnd + 1);
              const call = JSON.parse(jsonStr);
              toolResult = runTool(call.tool, call.args);
            }
          } catch {}

          if (mode === "send") {
            const nextIdx = await nextAssistantIndex(threadId);
            const { tokensIn, tokensOut } = countInOutTokens(stitched.map(m => m.content).join("\n\n"), completion);
            const assistant = await prisma.message.create({
              data: {
                threadId,
                role: "assistant",
                content: completion,
                index: nextIdx,
                tokensIn,
                tokensOut,
                model: model ?? DEFAULT_MODEL,
              },
            });

            if (toolResult) {
              await prisma.toolCall.create({
                data: {
                  messageId: assistant.id,
                  name: "mock",
                  argsJson: "{}",
                  resultJson: JSON.stringify(toolResult),
                },
              });
            }

            await prisma.thread.update({ where: { id: threadId }, data: { updatedAt: new Date() } });
          }

          controller.close();
        } catch (e: any) {
          controller.enqueue(encoder.encode(f"\n[STREAM_ERROR]: {e?.message or str(e)}"));
          controller.close();
        }
      },
    }),
    {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache",
      },
    }
  );
}
