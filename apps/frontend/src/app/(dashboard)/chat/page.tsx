"use client";

/**
 * Chatbot (RAG) sobre los recibos subidos + WooCommerce cuando hay datos
 * disponibles — NO es parte de la submission del track ReciboIA. Ver
 * .agents/context/project.md.
 */
import { useState } from "react";
import { sendChatMessage } from "@/lib/api";
import { Topbar } from "@/components/dashboard/Topbar";
import type { ChatAnswer } from "@/lib/api";

interface Message {
  role: "user" | "assistant";
  text: string;
  sources?: ChatAnswer["sources"];
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const question = input.trim();
    if (!question || sending) return;

    setMessages((prev) => [...prev, { role: "user", text: question }]);
    setInput("");
    setSending(true);

    try {
      const { answer, sources } = await sendChatMessage(question);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: answer || "No pude generar una respuesta.",
          sources,
        },
      ]);
    } catch (error) {
      const timedOut = error instanceof DOMException && error.name === "AbortError";
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: timedOut
            ? "La consulta tardó demasiado y se canceló — el modelo corriendo local puede ser lento. Probá de nuevo con una pregunta más corta."
            : "Falló la conexión con el chatbot — verificá que el backend esté corriendo.",
        },
      ]);
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <Topbar title="Chat — Recibos y WooCommerce" />
      <main className="flex h-[calc(100vh-73px)] flex-col p-6">
        <div className="flex-1 space-y-4 overflow-y-auto rounded-lg border border-gray-200 bg-white p-4">
          {messages.length === 0 && (
            <p className="text-sm text-gray-400">
              Preguntá sobre los recibos subidos (ej. &quot;¿cuánto gastamos
              en publicidad?&quot;) o, si hay datos sincronizados, sobre
              productos y pedidos de WooCommerce.
            </p>
          )}
          {messages.map((m, i) => (
            <div
              key={i}
              className={m.role === "user" ? "text-right" : "text-left"}
            >
              <div
                className={`inline-block max-w-lg rounded-lg px-4 py-2 text-sm ${
                  m.role === "user"
                    ? "bg-gray-900 text-white"
                    : "bg-gray-100 text-gray-900"
                }`}
              >
                {m.text}
              </div>
              {m.sources && m.sources.length > 0 && (
                <details className="mt-1 text-left text-xs text-gray-400">
                  <summary className="cursor-pointer">
                    Fuentes ({m.sources.length})
                  </summary>
                  <ul className="mt-1 space-y-1">
                    {m.sources.map((s, j) => (
                      <li key={j}>
                        {s.content} (score: {s.score.toFixed(3)})
                      </li>
                    ))}
                  </ul>
                </details>
              )}
            </div>
          ))}
          {sending && (
            <p className="text-sm text-gray-400">
              Pensando… (el modelo corre local, puede tardar unos minutos)
            </p>
          )}
        </div>

        <form onSubmit={handleSubmit} className="mt-4 flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Escribí tu pregunta…"
            disabled={sending}
            className="flex-1 rounded-md border border-gray-200 bg-white px-4 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-gray-400 focus:outline-none"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:bg-gray-300"
          >
            Enviar
          </button>
        </form>
      </main>
    </>
  );
}
