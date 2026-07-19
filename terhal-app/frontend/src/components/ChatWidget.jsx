import { useEffect, useRef, useState } from "react";
import { sendChatMessage } from "../api/client.js";

const STARTER_PROMPTS = [
  "I love isolated and rainy places, where should I go?",
  "Somewhere warm, cheap, and full of culture",
  "I want mountains and snow without spending a fortune"
];

function RecommendationChip({ destination }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-dusk-light bg-dusk px-3 py-2">
      <img src={destination.image_url} alt={destination.name} className="h-10 w-10 rounded-lg object-cover" />
      <div className="min-w-0">
        <p className="truncate font-body text-sm font-medium text-paper">
          {destination.name} <span className="text-paper/40">· {destination.country}</span>
        </p>
        <p className="truncate font-mono text-[11px] text-teal">{destination.vibe}</p>
      </div>
    </div>
  );
}

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Hi, I'm the Terhal Assistant. Describe the trip you're craving - a mood, a climate, a vibe - and I'll match you to a real destination from our catalog.",
      recommendations: []
    }
  ]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, isOpen]);

  async function handleSend(text) {
    const trimmed = text.trim();
    if (!trimmed || isSending) return;

    const history = messages.map((m) => ({ role: m.role, content: m.content }));
    setMessages((prev) => [...prev, { role: "user", content: trimmed, recommendations: [] }]);
    setInput("");
    setIsSending(true);

    try {
      const { reply, recommendations } = await sendChatMessage(trimmed, history);
      setMessages((prev) => [...prev, { role: "assistant", content: reply, recommendations }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "I couldn't reach the recommendation engine just now. Please check the backend server and try again.",
          recommendations: []
        }
      ]);
    } finally {
      setIsSending(false);
    }
  }

  return (
    <div id="assistant" className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      {isOpen && (
        <div className="mb-4 flex h-[32rem] w-[22rem] flex-col overflow-hidden rounded-2xl border border-dusk-light bg-dusk-deep shadow-2xl shadow-black/40 sm:w-96">
          <div className="flex items-center justify-between border-b border-dusk-light bg-dusk px-4 py-3">
            <div>
              <p className="font-display text-sm font-semibold text-paper">Terhal Assistant</p>
              <p className="font-mono text-[10px] uppercase tracking-widest text-teal">Destination Matching · AI</p>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              aria-label="Close chat"
              className="rounded-full p-1 text-paper/50 transition hover:bg-dusk-light hover:text-paper"
            >
              ✕
            </button>
          </div>

          <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
            {messages.map((m, i) => (
              <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
                <div
                  className={
                    m.role === "user"
                      ? "max-w-[85%] rounded-2xl rounded-br-sm bg-amber px-3 py-2 text-sm text-dusk"
                      : "max-w-[90%] space-y-2"
                  }
                >
                  <p className={m.role === "user" ? "" : "rounded-2xl rounded-bl-sm bg-dusk px-3 py-2 text-sm text-paper/90"}>
                    {m.content}
                  </p>
                  {m.recommendations?.length > 0 && (
                    <div className="space-y-2">
                      {m.recommendations.map((d) => (
                        <RecommendationChip key={d.id} destination={d} />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {isSending && (
              <div className="flex justify-start">
                <p className="rounded-2xl rounded-bl-sm bg-dusk px-3 py-2 font-mono text-xs text-paper/50">
                  Checking the atlas...
                </p>
              </div>
            )}
          </div>

          {messages.length === 1 && (
            <div className="flex flex-wrap gap-2 px-4 pb-3">
              {STARTER_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => handleSend(prompt)}
                  className="rounded-full border border-dusk-light px-3 py-1 font-body text-xs text-paper/60 transition hover:border-amber hover:text-amber"
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend(input);
            }}
            className="flex items-center gap-2 border-t border-dusk-light p-3"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Describe the trip you want..."
              className="flex-1 rounded-full border border-dusk-light bg-dusk px-4 py-2 font-body text-sm text-paper placeholder:text-paper/30 focus:border-amber"
            />
            <button
              type="submit"
              disabled={isSending || !input.trim()}
              className="rounded-full bg-amber px-4 py-2 font-body text-sm font-semibold text-dusk transition disabled:opacity-40"
            >
              Send
            </button>
          </form>
        </div>
      )}

      <button
        onClick={() => setIsOpen((v) => !v)}
        aria-label={isOpen ? "Close travel assistant" : "Open travel assistant"}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-amber text-2xl text-dusk shadow-lg shadow-black/30 transition hover:bg-amber-dark"
      >
        {isOpen ? "✕" : "✈"}
      </button>
    </div>
  );
}
