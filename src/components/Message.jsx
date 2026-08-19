"use client";

export default function Message({ role, content, isError }) {
  const isUser = role === "user";
  return (
    <div className={`msg-row ${isUser ? "user" : "assistant"}`}>
      {!isUser && <div className="msg-avatar">AI</div>}
      <div
        className={`msg-bubble ${isUser ? "user" : "assistant"} ${
          isError ? "error" : ""
        }`}
      >
        {content}
      </div>
    </div>
  );
}
