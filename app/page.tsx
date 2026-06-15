"use client";

import { useState, useRef, useEffect } from "react";
import { Header } from "@/components/Header";
import { ChatUI } from "@/components/ChatUI";
import { PromptPanel } from "@/components/PromptPanel";

export type Message = {
  id: string;
  role: "user" | "model" | "system";
  content: string;
};

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "model",
      content:
        "こんにちは。私はITコンサルタント兼要件定義エンジニアです。あなたが開発したいAIエージェントのアイデアについて、どのようなものでも構いませんので教えてください。対話を通じて要件を整理し、完璧なプロンプトを作成します。",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [extractedPrompt, setExtractedPrompt] = useState("");

  // Extract the latest markdown block from the conversation to display in the side panel
  useEffect(() => {
    const lastModelMessage = [...messages].reverse().find((m) => m.role === "model");
    if (lastModelMessage) {
      // Basic regex to find markdown code blocks
      const markdownMatch = lastModelMessage.content.match(/```(?:markdown)?\n([\s\S]*?)```/);
      if (markdownMatch && markdownMatch[1]) {
        setExtractedPrompt(markdownMatch[1].trim());
      } else if (lastModelMessage.content.includes("# ") && lastModelMessage.content.length > 200) {
        // Fallback: if it's long and contains headings, it might be the prompt itself
        setExtractedPrompt(lastModelMessage.content);
      }
    }
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input,
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newMessages }),
      });

      if (!response.ok) throw new Error("Failed to fetch response");
      if (!response.body) throw new Error("No response body");

      const reader = response.body.getReader();
      const decoder = new TextDecoder("utf-8");
      
      const aiMessageId = (Date.now() + 1).toString();
      setMessages((prev) => [
        ...prev,
        { id: aiMessageId, role: "model", content: "" },
      ]);

      let done = false;
      let text = "";

      while (!done) {
        const { value, done: readerDone } = await reader.read();
        done = readerDone;
        if (value) {
          const chunk = decoder.decode(value, { stream: true });
          text += chunk;
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === aiMessageId ? { ...msg, content: text } : msg
            )
          );
        }
      }
    } catch (error) {
      console.error(error);
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          role: "system",
          content: "通信エラーが発生しました。もう一度お試しください。",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen flex-col bg-zinc-50 dark:bg-zinc-900 font-sans">
      <Header />
      <main className="flex flex-1 overflow-hidden">
        {/* Left Side: Chat UI */}
        <div className="flex w-full flex-col border-r border-zinc-200 dark:border-zinc-800 lg:w-1/2 xl:w-[60%]">
          <ChatUI
            messages={messages}
            input={input}
            setInput={setInput}
            handleSubmit={handleSubmit}
            isLoading={isLoading}
          />
        </div>

        {/* Right Side: Generated Prompt & Feedback */}
        <div className="hidden lg:flex w-full flex-col bg-white dark:bg-zinc-950 lg:w-1/2 xl:w-[40%]">
          <PromptPanel prompt={extractedPrompt} />
        </div>
      </main>
    </div>
  );
}
