"use client";

import { useEffect, useRef, useState } from "react";
import "../styles/chat-widget.css";

type Role = "user" | "assistant" | "system" | "error";

interface DisplayMessage {
  role: Role;
  text: string;
}

interface ApiMessage {
  role: "user" | "assistant";
  content: string;
}

const WELCOME =
  "Hi — ask about Kaizen Media services or tell me what you\u2019d like to book. I can send your request to our team by text when you\u2019re ready.";

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<DisplayMessage[]>([
    { role: "assistant", text: WELCOME },
  ]);

  const history = useRef<ApiMessage[]>([]);
  const messagesEl = useRef<HTMLDivElement>(null);
  const inputEl = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = messagesEl.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages]);

  useEffect(() => {
    if (open) inputEl.current?.focus();
  }, [open]);

  function addMessage(role: Role, text: string) {
    setMessages((prev) => [...prev, { role, text }]);
  }

  async function send() {
    if (loading) return;
    const text = input.trim();
    if (!text) return;

    addMessage("user", text);
    history.current.push({ role: "user", content: text });
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history.current }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || res.statusText || "Request failed");
      }
      const reply: string = data?.reply || "";
      if (reply) {
        addMessage("assistant", reply);
        history.current.push({ role: "assistant", content: reply });
      }
      if (data?.bookingSubmitted) {
        addMessage("system", "Booking request sent to the media team by text.");
      }
    } catch (err) {
      addMessage("error", err instanceof Error ? err.message : "Something went wrong. Try again later.");
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    void send();
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void send();
    }
  }

  return (
    <div id="kaizen-chat-root" className={open ? "is-open" : ""} aria-live="polite">
      <div
        className="kaizen-chat-panel"
        id="kaizen-chat-panel"
        role="dialog"
        aria-labelledby="kaizen-chat-title"
        aria-modal="false"
      >
        <div className="kaizen-chat-header">
          <h2 id="kaizen-chat-title">Kaizen Media</h2>
          <button
            type="button"
            className="kaizen-chat-close"
            aria-label="Close chat"
            onClick={() => setOpen(false)}
          >
            &times;
          </button>
        </div>
        <div className="kaizen-chat-messages" id="kaizen-chat-messages" ref={messagesEl}>
          {messages.map((m, i) => (
            <div key={i} className={`kaizen-chat-msg kaizen-chat-msg--${m.role}`}>
              {m.text}
            </div>
          ))}
        </div>
        <form className="kaizen-chat-form" id="kaizen-chat-form" onSubmit={handleSubmit}>
          <label htmlFor="kaizen-chat-input" className="visually-hidden">
            Message
          </label>
          <textarea
            className="kaizen-chat-input"
            id="kaizen-chat-input"
            rows={1}
            placeholder="Ask about services or booking…"
            autoComplete="off"
            value={input}
            disabled={loading}
            ref={inputEl}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <button type="submit" className="kaizen-chat-send" id="kaizen-chat-send" disabled={loading}>
            Send
          </button>
        </form>
      </div>
      <button
        type="button"
        className="kaizen-chat-toggle"
        id="kaizen-chat-toggle"
        aria-expanded={open}
        aria-controls="kaizen-chat-panel"
        onClick={() => setOpen((v) => !v)}
      >
        Chat
      </button>
    </div>
  );
}
