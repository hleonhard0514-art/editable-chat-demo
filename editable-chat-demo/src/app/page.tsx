import Link from "next/link";
import { listThreads, createThread } from "@/server/actions";

export default async function Home() {
  const threads = await listThreads();

  async function newThread() {
    "use server";
    const id = await createThread({});
    return id;
  }

  return (
    <main>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">Threads</h1>
        <form action={async () => {
          const id = await newThread();
        }}>
          <button formAction={newThread} className="px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-500">New Thread</button>
        </form>
      </div>
      <ul className="space-y-2">
        {threads.map(t => (
          <li key={t.id} className="p-3 rounded-lg bg-neutral-900 flex items-center justify-between">
            <Link className="hover:underline" href={`/t/${t.id}`}>{t.title}</Link>
            <span className="text-xs text-neutral-400">{new Date(t.updatedAt).toLocaleString()}</span>
          </li>
        ))}
      </ul>
    </main>
  );
}
