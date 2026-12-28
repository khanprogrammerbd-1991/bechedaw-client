"use client";

import { useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";

export default function AiAssistantWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [reply, setReply] = useState("");
  const [recommendations, setRecommendations] = useState([]);

  const handleAsk = async (e) => {
    e.preventDefault();

    const cleanMessage = input.trim();
    if (!cleanMessage) return;

    if (cleanMessage.length > 250) {
      setError("Please keep your question under 250 characters.");
      return;
    }

    setLoading(true);
    setError("");
    setReply("");
    setRecommendations([]);

    try {
      const res = await apiFetch("/ai/recommend", {
        method: "POST",
        body: JSON.stringify({ message: cleanMessage }),
      });

      setReply(res?.reply || "Here are some matching items I found.");
      setRecommendations(Array.isArray(res?.recommendations) ? res.recommendations : []);
    } catch (err) {
      setError(
        err.message || "AI assistant is temporarily busy. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed right-5 bottom-5 z-50">
      {/* Toggle Button */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="btn btn-primary shadow-lg"
        >
          Ask AI Assistant
        </button>
      )}

      {/* Chat / Search Panel */}
      {isOpen && (
        <section
          aria-label="AI Shopping Assistant"
          className="card w-80 border border-base-300 bg-base-100 shadow-2xl sm:w-96"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-base-300 px-4 py-3">
            <div>
              <h2 className="text-sm font-bold">Bechedaw AI Assistant</h2>
              <p className="text-xs text-base-content/60">
                Find items by budget, category, or need
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="btn btn-ghost btn-xs"
              aria-label="Close AI assistant"
            >
              ✕
            </button>
          </div>

          {/* Body */}
          <div className="max-h-80 space-y-3 overflow-y-auto p-4">
            {!reply && !loading && !error && (
              <p className="text-xs text-base-content/70">
                Try asking: &quot;Best used laptop under 40000 BDT&quot; or
                &quot;Looking for a phone in Chattogram.&quot;
              </p>
            )}

            {loading && (
              <div className="flex items-center gap-2 text-sm text-base-content/70">
                <span className="loading loading-spinner loading-xs text-primary" />
                <span>Searching verified listings...</span>
              </div>
            )}

            {error && (
              <div className="alert alert-error py-2 text-xs">
                <span>{error}</span>
              </div>
            )}

            {reply && (
              <div className="rounded-box bg-base-200 p-3 text-sm">
                <p className="whitespace-pre-line">{reply}</p>
              </div>
            )}

            {recommendations.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-base-content/60">
                  Suggested Listings
                </p>
                {recommendations.map((item) => (
                  <Link
                    key={item._id}
                    href={`/listings/${item._id}`}
                    className="block rounded-lg border border-base-300 p-2.5 transition-colors hover:bg-base-200"
                  >
                    <p className="line-clamp-1 text-sm font-semibold">
                      {item.title}
                    </p>
                    <p className="text-xs font-bold text-primary">
                      ৳{Number(item.price).toLocaleString()}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Input Form */}
          <form
            onSubmit={handleAsk}
            className="flex gap-2 border-t border-base-300 p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={250}
              placeholder="Ask for a product..."
              className="input input-bordered input-sm w-full"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="btn btn-primary btn-sm"
            >
              Send
            </button>
          </form>
        </section>
      )}
    </div>
  );
}
