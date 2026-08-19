"use client";

export default function NewChatButton({ onClick }) {
  return (
    <button className="new-chat-btn" onClick={onClick}>
      <span className="plus">+</span> New Chat
    </button>
  );
}
