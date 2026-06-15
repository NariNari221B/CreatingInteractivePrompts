import { Sparkles } from "lucide-react";

export function Header() {
  return (
    <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-white/80 px-6 backdrop-blur-md dark:bg-zinc-950/80 dark:border-zinc-800 shadow-sm">
      <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
        <Sparkles className="h-6 w-6" />
        <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Prompt Architect
        </h1>
      </div>
      <p className="hidden sm:block text-sm text-zinc-500 dark:text-zinc-400">
        完璧なAIエージェントの指示書を作成するための対話型コンサルタント
      </p>
    </header>
  );
}
