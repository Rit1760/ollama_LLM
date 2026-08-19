"use client";

import { useEffect, useRef } from "react";
import Message from "@/components/Message";

export default function ChatWindow({ messages, loading, userName }) {
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  if (messages.length === 0 && !loading) {
    return (
      <div className="chat-window">
        <div className="chat-welcome">
          <div className="chat-welcome-icon">✦</div>
          <h2>Hello{userName ? `, ${userName}` : ""} 👋</h2>
          <p>
            Ask anything, or attach a PDF, spreadsheet or database to analyse it.
            Everything runs locally through Ollama.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="chat-window">
      <div className="chat-scroll">
        {messages.map((m) => (
          <Message
            key={m.id}
            role={m.role}
            content={m.content}
            isError={m.isError}
          />
        ))}

        {loading && (
          <div className="msg-row assistant">
            <div className="msg-avatar">AI</div>
            <div className="msg-bubble assistant typing">
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>
    </div>
  );
}
