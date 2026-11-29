"use client";

import { useState, useRef, useEffect } from "react";
import { MessageSquare, X, Send, Sparkles } from "lucide-react";
import { ButterflyMark } from "@/components/shell/butterfly-mark";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface Msg {
  role: "user" | "assistant";
  content: string;
}

const SUGGESTIONS = [
  "What is INNOVATEX 6.0?",
  "Which tracks can I join?",
  "How do I explore the open world?",
];

export function NovaConcierge() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "assistant",
      content:
        "Hey! I'm Nova, your INNOVATEX 6.0 concierge. Ask me about the event, tracks, registration or the open world.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages, open]);

  async function send(text?: string) {
    const content = (text ?? input).trim();
    if (!content || loading) return;
    setInput("");
    const next: Msg[] = [...messages, { role: "user", content }];
    setMessages(next);
    setLoading(true);
    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next }),
      });
      const data = await res.json();
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          content:
            data.ok ? data.reply : "The concierge is offline right now. Please try again later.",
        },
      ]);
    } catch {
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          content: "Network hiccup — try again in a moment.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        aria-label="Open Nova AI concierge"
        className="fixed bottom-5 right-5 z-[60] flex items-center gap-2.5 rounded-full glass-chip pl-2.5 pr-4 py-2 hover:border-electric-purple/60 transition-colors shadow-lg shadow-black/40 group"
      >
        <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-neon-pink via-electric-purple to-electric-blue">
          <ButterflyMark size={22} />
        </span>
        <span className="text-sm font-medium text-ivory hidden sm:block">
          Ask <span className="text-cyan-brand font-hud font-semibold">Nova</span>
        </span>
        <Sparkles className="h-4 w-4 text-electric-purple group-hover:rotate-12 transition-transform" />
      </button>
    );
  }

  return (
    <div className="fixed bottom-5 right-5 z-[60] w-[92vw] max-w-sm rounded-2xl hud-frame shadow-2xl shadow-black/60 overflow-hidden">
      {/* header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-navy/80">
        <div className="flex items-center gap-2.5">
          <ButterflyMark size={26} glow />
          <div>
            <div className="font-hud font-semibold tracking-wider text-ivory text-sm uppercase">
              Nova
            </div>
            <div className="text-[10px] text-muted-foreground">AI event concierge</div>
          </div>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-muted-foreground hover:text-ivory"
          onClick={() => setOpen(false)}
          aria-label="Close concierge"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      {/* messages */}
      <div
        ref={listRef}
        className="h-72 overflow-y-auto scrollbar-cinematic px-3 py-3 space-y-2.5"
      >
        {messages.map((m, i) => (
          <div
            key={i}
            className={cn(
              "max-w-[85%] rounded-xl px-3 py-2 text-[13px] leading-relaxed",
              m.role === "user"
                ? "ml-auto bg-electric-purple/25 border border-electric-purple/30 text-ivory"
                : "bg-navy-light/70 border border-white/8 text-ivory/90"
            )}
          >
            {m.content}
          </div>
        ))}
        {loading && (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground pl-1">
            <span className="h-1.5 w-1.5 rounded-full bg-neon-pink animate-pulse" />
            <span className="h-1.5 w-1.5 rounded-full bg-electric-purple animate-pulse [animation-delay:150ms]" />
            <span className="h-1.5 w-1.5 rounded-full bg-electric-blue animate-pulse [animation-delay:300ms]" />
            Nova is typing…
          </div>
        )}
      </div>

      {/* suggestions */}
      {messages.length <= 1 && (
        <div className="px-3 pb-2 flex flex-wrap gap-1.5">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              onClick={() => send(s)}
              className="text-[11px] px-2.5 py-1 rounded-full glass-chip text-cyan-brand/90 hover:border-cyan-brand/50 transition-colors"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {/* input */}
      <div className="flex items-center gap-2 border-t border-white/10 px-3 py-2.5 bg-midnight/60">
        <MessageSquare className="h-4 w-4 text-muted-foreground shrink-0" />
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="Ask about the event…"
          aria-label="Message Nova"
          className="flex-1 bg-transparent text-sm text-ivory placeholder:text-muted-foreground/70 outline-none"
        />
        <Button
          size="icon"
          className="h-8 w-8 rounded-lg bg-gradient-to-br from-neon-pink to-electric-purple hover:opacity-90"
          onClick={() => send()}
          disabled={loading}
          aria-label="Send message"
        >
          <Send className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
