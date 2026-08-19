"use client";

import { useState } from "react";
import FileUpload from "@/components/FileUpload";

export default function ChatInput({
  disabled,
  onSend,
  ensureConversation,
  onFileUploaded,
}) {
  const [text, setText] = useState("");
  const [mode, setMode] = useState("chat"); // "chat" | "image"

  const submit = () => {
    const value = text.trim();
    if (!value || disabled) return;
    onSend(value, mode);
    setText("");
  };

  const onKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  return (
    <div className="chat-input-wrap">
      <div className="mode-row">
        <button
          className={`mode-btn ${mode === "chat" ? "active" : ""}`}
          onClick={() => setMode("chat")}
          type="button"
        >
          💬 Chat
        </button>
        <button
          className={`mode-btn ${mode === "image" ? "active" : ""}`}
          onClick={() => setMode("image")}
          type="button"
        >
          🎨 Generate Image
        </button>
      </div>

      <div className="chat-input-box">
        <FileUpload
          ensureConversation={ensureConversation}
          onUploaded={onFileUploaded}
          disabled={disabled}
        />
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder={
            mode === "image"
              ? "Describe an image to generate…"
              : "Message your local AI…"
          }
          rows={1}
        />
        <button
          className="send-btn"
          onClick={submit}
          disabled={!text.trim() || disabled}
          aria-label="Send"
        >
          ↑
        </button>
      </div>
      <p className="chat-input-foot">
        Processed locally through Ollama. Attach PDF, Excel/CSV, SQLite or images.
      </p>
    </div>
  );
}
