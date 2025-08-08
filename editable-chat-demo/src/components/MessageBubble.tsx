"use client";
import { useState } from "react";
import EditInline from "./EditInline";

export default function MessageBubble({ message, threadId }: { message: any; threadId: string }) {
  const [mode, setMode] = useState<"view" | "edit">("view");
  const isUser = message.role === "user";

  return (
    <div className={`rounded-xl p-3 ${isUser ? "bg-neutral-900" : "bg-neutral-800"}`}>
      <div className="flex items-center justify-between mb-1">
        <div className="text-xs uppercase tracking-wide text-neutral-400">{message.role}</div>
        {isUser && mode === "view" && (
          <button onClick={() => setMode("edit")} className="text-xs text-blue-400 hover:text-blue-300">Edit</button>
        )}
      </div>

      {mode === "view" ? (
        <div className="whitespace-pre-wrap text-sm">{message.content}</div>
      ) : (
        <EditInline
          threadId={threadId}
          message={message}
          onClose={() => setMode("view")}
        />
      )}

      {message.toolCalls && message.toolCalls.length > 0 && (
        <details className="mt-2">
          <summary className="text-xs text-neutral-400">Tool calls</summary>
          <pre className="text-xs bg-neutral-950 p-2 rounded-lg overflow-auto">{JSON.stringify(message.toolCalls, null, 2)}</pre>
        </details>
      )}

      {(message.tokensIn || message.tokensOut) && (
        <div className="mt-2 text-[11px] text-neutral-500">in: {message.tokensIn} • out: {message.tokensOut} • model: {message.model}</div>
      )}
    </div>
  );
}
