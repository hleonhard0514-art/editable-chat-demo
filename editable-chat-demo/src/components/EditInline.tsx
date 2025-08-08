"use client";
import { useState } from "react";

export default function EditInline({ threadId, message, onClose }: { threadId: string; message: any; onClose: () => void }) {
  const [value, setValue] = useState<string>(message.content);
  const [preview, setPreview] = useState<string>("");
  const [isLoading, setLoading] = useState(false);
  const [isApplying, setApplying] = useState(false);

  async function doPreview() {
    setLoading(true);
    setPreview("");
    try {
      const r = await fetch("/api/chat/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ threadId, mode: "preview", fromIndex: message.index, newUserContent: value }),
      });
      const reader = r.body!.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { done, value: chunk } = await reader.read();
        if (done) break;
        setPreview(p => p + decoder.decode(chunk));
      }
    } finally {
      setLoading(false);
    }
  }

  async function doApply() {
    setApplying(true);
    try {
      await fetch("/api/apply-edit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ threadId, messageId: message.id, newContent: value }) });
      const r = await fetch("/api/chat/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ threadId, mode: "send", fromIndex: message.index, newUserContent: value }),
      });
      const reader = r.body!.getReader();
      while (true) {
        const { done } = await reader.read();
        if (done) break;
      }
      window.location.reload();
    } finally {
      setApplying(false);
      onClose();
    }
  }

  return (
    <div>
      <textarea value={value} onChange={e => setValue(e.target.value)} className="w-full h-28 rounded-lg bg-neutral-950 border border-neutral-700 p-3" />
      <div className="mt-2 flex gap-2">
        <button onClick={doPreview} disabled={isLoading} className="px-3 py-1.5 rounded-lg bg-neutral-700 hover:bg-neutral-600 text-sm">{isLoading ? "Previewing…" : "Preview"}</button>
        <button onClick={doApply} disabled={isApplying} className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-sm">{isApplying ? "Applying…" : "Apply"}</button>
        <button onClick={onClose} className="px-3 py-1.5 rounded-lg bg-neutral-800 text-sm">Cancel</button>
      </div>

      {preview && (
        <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="bg-neutral-900 rounded-lg p-3">
            <div className="text-xs text-neutral-400 mb-1">Original → Next Assistant</div>
            <div className="text-sm whitespace-pre-wrap opacity-75">(Will be replaced on apply)</div>
          </div>
          <div className="bg-neutral-900 rounded-lg p-3">
            <div className="text-xs text-neutral-400 mb-1">Updated (Preview)</div>
            <div className="text-sm whitespace-pre-wrap">{preview}</div>
          </div>
        </div>
      )}
    </div>
  );
}
