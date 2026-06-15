import { useState } from "react";
import { Copy, Check, ThumbsUp, Send } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface PromptPanelProps {
  prompt: string;
}

export function PromptPanel({ prompt }: PromptPanelProps) {
  const [isCopied, setIsCopied] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const handleCopy = async () => {
    if (!prompt) return;
    await navigator.clipboard.writeText(prompt);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedback.trim() || !prompt || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ promptContent: prompt, userFeedback: feedback }),
      });

      if (response.ok) {
        setSubmitSuccess(true);
        setFeedback("");
        setTimeout(() => setSubmitSuccess(false), 3000);
      }
    } catch (error) {
      console.error("Failed to submit feedback", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex h-full flex-col border-l border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50">
      <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 px-6 py-4 bg-white dark:bg-zinc-950">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
          生成されたプロンプト
        </h2>
        <button
          onClick={handleCopy}
          disabled={!prompt}
          className="flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm font-medium text-zinc-700 shadow-sm hover:bg-zinc-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700 transition-all"
        >
          {isCopied ? (
            <>
              <Check className="h-4 w-4 text-green-500" />
              <span>コピー完了</span>
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" />
              <span>コピー</span>
            </>
          )}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {prompt ? (
          <div className="prose prose-sm dark:prose-invert max-w-none bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 shadow-sm">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{prompt}</ReactMarkdown>
          </div>
        ) : (
          <div className="flex h-full flex-col items-center justify-center space-y-4 text-zinc-500 dark:text-zinc-400">
            <div className="rounded-full bg-zinc-100 dark:bg-zinc-800 p-4">
              <Check className="h-8 w-8 text-zinc-300 dark:text-zinc-600" />
            </div>
            <p className="text-sm text-center max-w-[250px]">
              要件が十分に集まると、ここに完璧なプロンプトが自動生成されます。
            </p>
          </div>
        )}
      </div>

      {prompt && (
        <div className="border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-6">
          <h3 className="text-sm font-medium text-zinc-900 dark:text-zinc-50 mb-3 flex items-center gap-2">
            <ThumbsUp className="h-4 w-4" />
            フィードバック
          </h3>
          <form onSubmit={handleFeedbackSubmit} className="flex gap-2">
            <input
              type="text"
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder="生成されたプロンプトの感想や改善点..."
              className="flex-1 rounded-lg border border-zinc-200 bg-transparent px-3 py-2 text-sm placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-zinc-800 dark:text-zinc-50 transition-all"
            />
            <button
              type="submit"
              disabled={!feedback.trim() || isSubmitting}
              className="flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50 transition-all"
            >
              {isSubmitting ? (
                "送信中..."
              ) : submitSuccess ? (
                "完了！"
              ) : (
                <>
                  <Send className="h-4 w-4 mr-2" />
                  送信
                </>
              )}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
