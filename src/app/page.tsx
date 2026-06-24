import { Chat } from "@/components/chat";

function VercelMark() {
  return (
    <svg
      role="img"
      aria-label="Vercel"
      height={16}
      viewBox="0 0 76 65"
      fill="none"
      className="text-foreground"
    >
      <title>Vercel</title>
      <path d="M37.59.25l36.95 64H.64l36.95-64z" fill="currentColor" />
    </svg>
  );
}

export default function Home() {
  return (
    <main className="flex h-dvh flex-col">
      <header className="shrink-0 border-b bg-background/80 px-4 py-3 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-3xl items-center gap-2.5">
          <VercelMark />
          <span className="h-4 w-px bg-border" />
          <span className="size-1.5 rounded-full bg-emerald-500" />
          <h1 className="font-medium text-sm">nus agent</h1>
        </div>
      </header>
      <div className="min-h-0 flex-1">
        <Chat />
      </div>
    </main>
  );
}
