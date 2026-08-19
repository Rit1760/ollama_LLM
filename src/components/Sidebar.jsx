"use client";

import { useMemo, useState } from "react";
import NewChatButton from "@/components/NewChatButton";
import UserProfile from "@/components/UserProfile";
import "@/Styles/Sidebar.css";

export default function Sidebar({
  user,
  conversations,
  activeId,
  open,
  onNewChat,
  onSelect,
  onDelete,
  onLogout,
}) {
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter((c) => c.title.toLowerCase().includes(q));
  }, [conversations, search]);

  return (
    <aside className={`sidebar ${open ? "open" : ""}`}>
      <div className="sidebar-brand">
        <div className="sidebar-logo">AI</div>
        <span>Local Assistant</span>
      </div>

      <NewChatButton onClick={onNewChat} />

      <div className="sidebar-search">
        <input
          type="text"
          placeholder="Search chats…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="sidebar-list">
        {filtered.length === 0 ? (
          <div className="sidebar-empty">
            {conversations.length === 0
              ? "No conversations yet."
              : "No matches."}
          </div>
        ) : (
          filtered.map((c) => (
            <div
              key={c.id}
              className={`sidebar-item ${c.id === activeId ? "active" : ""}`}
              onClick={() => onSelect(c.id)}
            >
              <span className="sidebar-item-title">{c.title}</span>
              <button
                className="sidebar-delete"
                aria-label="Delete conversation"
                onClick={(e) => {
                  e.stopPropagation();
                  if (confirm("Delete this conversation?")) onDelete(c.id);
                }}
              >
                ✕
              </button>
            </div>
          ))
        )}
      </div>

      <UserProfile user={user} onLogout={onLogout} />
    </aside>
  );
}
