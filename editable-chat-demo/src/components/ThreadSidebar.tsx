import TokenCostPanel from "./TokenCostPanel";

export default function ThreadSidebar({ threadId }: { threadId: string }) {
  return (
    <aside className="space-y-4">
      <TokenCostPanel threadId={threadId} />
      <div className="bg-neutral-900 rounded-xl p-3 text-sm text-neutral-400">
        <div className="font-medium mb-1 text-neutral-200">Tools (mock)</div>
        <p>Assistant can emit a JSON block to call <code>getTime</code> or <code>searchDocs</code>. Results render under the message.</p>
      </div>
    </aside>
  );
}
