import { getThread, setSystemPrompt, sendUserMessage, deleteThread } from "@/server/actions";
import ThreadSidebar from "@/components/ThreadSidebar";
import SystemPromptEditor from "@/components/SystemPromptEditor";
import MessageBubble from "@/components/MessageBubble";
import ChatComposer from "@/components/ChatComposer";

export default async function ThreadPage({ params }: { params: { id: string } }) {
  const thread = await getThread(params.id);
  if (!thread) return <div className="text-red-400">Thread not found</div>;

  async function saveSystemPrompt(formData: FormData) {
    "use server";
    const systemPrompt = String(formData.get("systemPrompt") || "");
    await setSystemPrompt({ threadId: thread.id, systemPrompt });
  }

  async function removeThread() {
    "use server";
    await deleteThread(thread.id);
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-[1fr_320px] gap-6">
      <div>
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-semibold">{thread.title}</h1>
          <form action={removeThread}>
            <button className="text-sm text-red-400 hover:text-red-300">Delete Thread</button>
          </form>
        </div>
        <SystemPromptEditor defaultValue={thread.systemPrompt} onSave={saveSystemPrompt} />

        <div className="mt-6 space-y-4" id="transcript">
          {thread.messages.map(m => (
            <MessageBubble key={m.id} message={m} threadId={thread.id} />
          ))}
        </div>

        <div className="mt-6">
          <ChatComposer threadId={thread.id} onSend={sendUserMessage} />
        </div>
      </div>

      <ThreadSidebar threadId={thread.id} />
    </div>
  );
}
