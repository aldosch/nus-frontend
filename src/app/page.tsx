import { Chat } from "@/components/chat";

export default function Home() {
  return (
    <main className="flex h-dvh flex-col">
      <header className="shrink-0 border-b px-4 py-3">
        <div className="mx-auto flex w-full max-w-3xl items-center gap-2">
          <span className="size-2 rounded-full bg-emerald-500" />
          <h1 className="font-medium text-sm">nus agent</h1>
        </div>
      </header>
      <div className="min-h-0 flex-1">
        <Chat />
      </div>
    </main>
  );
}
