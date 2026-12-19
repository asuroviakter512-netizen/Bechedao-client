
"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const suggestions = [
  "Show me available electronics",
  "আমি ১০,০০০ টাকার মধ্যে কী কিনতে পারি?",
  "Suggest a good product for daily use",
];

export default function AIAssistantPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Hello! আমি Bechedaw AI Shopping Assistant। আপনি কী ধরনের পণ্য খুঁজছেন? বাংলায় অথবা ইংরেজিতে প্রশ্ন করতে পারেন।",
    },
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const sendMessage = async (event?: FormEvent<HTMLFormElement>) => {
    event?.preventDefault();

    const question = input.trim();

    if (!question || loading) return;

    setMessages((previous) => [
      ...previous,
      { role: "user", content: question },
    ]);

    setInput("");
    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/ai/ask`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: question }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "AI assistant is temporarily unavailable."
        );
      }

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: result.data.answer,
        },
      ]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="border-b bg-white">
        <nav className="mx-auto flex max-w-5xl items-center justify-between px-5 py-5">
          <Link href="/" className="text-2xl font-black text-[#102a43]">
            Bechedaw<span className="text-emerald-500">.</span>
          </Link>

          <Link
            href="/product"
            className="rounded-lg bg-slate-100 px-4 py-2 font-semibold text-slate-700 hover:bg-slate-200"
          >
            Explore Products
          </Link>
        </nav>
      </header>

      <section className="mx-auto max-w-4xl px-4 py-10">
        <div className="mb-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-3xl">
            ✨
          </div>

          <h1 className="mt-5 text-3xl font-black text-[#102a43] sm:text-4xl">
            AI Shopping Assistant
          </h1>

          <p className="mt-3 text-slate-500">
            Find the right products with help from Bechedaw AI.
          </p>

          <p className="mt-1 text-sm text-slate-400">
            Ask anything in Bangla or English.
          </p>
        </div>

        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg">
          <div className="flex items-center gap-3 border-b bg-[#102a43] p-5 text-white">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-500 text-xl">
              AI
            </div>

            <div>
              <h2 className="font-bold">Bechedaw AI</h2>
              <p className="text-xs text-emerald-300">
                Shopping Assistant
              </p>
            </div>
          </div>

          <div className="h-[430px] space-y-5 overflow-y-auto p-5 sm:p-7">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex ${
                  message.role === "user"
                    ? "justify-end"
                    : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-5 py-4 text-sm leading-7 ${
                    message.role === "user"
                      ? "rounded-br-sm bg-emerald-600 text-white"
                      : "rounded-bl-sm bg-slate-100 text-slate-700"
                  }`}
                >
                  {message.content}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="rounded-2xl bg-slate-100 px-5 py-4 text-sm text-slate-500">
                  AI is thinking...
                </div>
              </div>
            )}

            {error && (
              <div className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
                {error}
              </div>
            )}
          </div>

          <div className="border-t bg-slate-50 p-4 sm:p-5">
            {messages.length === 1 && (
              <div className="mb-4 flex flex-wrap gap-2">
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    disabled={loading}
                    onClick={() => setInput(suggestion)}
                    className="rounded-full border border-emerald-200 bg-white px-3 py-2 text-xs font-medium text-emerald-700 hover:bg-emerald-50 disabled:opacity-50"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}

            <form onSubmit={sendMessage} className="flex gap-3">
              <input
                type="text"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Ask about products..."
                maxLength={1000}
                disabled={loading}
                className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-4 py-4 text-sm text-slate-800 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 disabled:opacity-60"
              />

              <button
                type="submit"
                disabled={!input.trim() || loading}
                className="rounded-xl bg-emerald-600 px-5 py-3 font-bold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Send
              </button>
            </form>

            <p className="mt-3 text-center text-xs text-slate-400">
              AI recommendations are based on available marketplace products.
            </p>
          </div>
        </div>

        <p className="mt-6 text-center text-sm text-slate-500">
          Powered by Gemini AI · Bechedaw Marketplace
        </p>
      </section>
    </main>
  );
}
