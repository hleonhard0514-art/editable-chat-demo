"use client";
import { useState, FormEvent } from "react";

export default function SystemPromptEditor({ defaultValue, onSave }: { defaultValue: string; onSave: (fd: FormData) => void }) {
  const [value, setValue] = useState(defaultValue);
  return (
    <form onSubmit={(e: FormEvent) => { e.preventDefault(); const fd = new FormData(); fd.set("systemPrompt", value); onSave(fd); }} className="bg-neutral-900 rounded-xl p-4">
      <label className="block text-sm text-neutral-400 mb-2">System Prompt</label>
      <textarea value={value} onChange={e => setValue(e.target.value)} className="w-full h-24 rounded-lg bg-neutral-950 border border-neutral-800 p-3" />
      <div className="mt-2 flex gap-2">
        <button className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-sm">Save</button>
        <span className="text-xs text-neutral-500">Auto-used in every LLM call</span>
      </div>
    </form>
  );
}
