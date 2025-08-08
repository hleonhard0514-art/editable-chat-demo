"use client";
import { useRef, useState } from "react";

export default function ChatComposer({ threadId, onSend }: { threadId: string; onSend: (data: any) => Promise<void> }) {
  const [value, setValue] = useState("");
  const [isStreaming, setStreaming] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  async function submit() {
    if (!value.trim()) return;
    setStreaming(true);
    await onSend({ threadId, content: value, temperature: 0, model: "gpt-4.1-mini" });
    setValue("");

    abortRef.current = new AbortController();
    const r = await fetch("/api/chat/stream", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ threadId, mode: "send" }), signal: abortRef.current.signal });
    const reader = r.body!.getReader();
    while (true) {
      const { done } = await reader.read();
      if (done) break;
    }
    setStreaming(false);
    window.location.reload();
  }

  return (
    <div className="bg-neutral-900 rounded-xl p-3">
      <textarea
        className="w-full rounded-lg bg-neutral-950 border border-neutral-800 p-3 h-24"
        placeholder="Type a message… (Enter to send, Shift+Enter for newline)"
        value={value}
        onChange={e => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            submit();
          }
        }}
      />
      <div className="mt-2 flex items-center gap-2">
        <button onClick={submit} disabled={isStreaming} className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500">Send</button>
        {isStreaming && (
          <button onClick={() => { abortRef.current?.abort(); setStreaming(false); }} className="px-3 py-1.5 rounded-lg bg-neutral-800">Stop</button>
        )}
        <span className="text-xs text-neutral-500">Shift+Enter for newline • Cmd/Ctrl+K to focus</span>
      </div>
    </div>
  );
}
