"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  getUser,
  clearUser,
  logout as apiLogout,
  listConversations,
  createConversation,
  getConversation,
  deleteConversation,
  sendChat,
  ollamaStatus,
} from "@/lib/api";
import Sidebar from "@/components/Sidebar";
import ChatWindow from "@/components/ChatWindow";
import ChatInput from "@/components/ChatInput";
import "@/Styles/Chat.css";
import "@/Styles/Components.css";

export default function ChatPage() {
  const router = useRouter();

  const [user, setUserState] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false); // AI is thinking
  const [notice, setNotice] = useState("");
  const [ollamaOnline, setOllamaOnline] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false); // mobile

  // ---- Auth gate + initial load ----
  useEffect(() => {
    const u = getUser();
    if (!u) {
      router.replace("/login");
      return;
    }
    setUserState(u);
    refreshConversations();
    ollamaStatus()
      .then((s) => setOllamaOnline(!!s.online))
      .catch(() => setOllamaOnline(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const refreshConversations = useCallback(async () => {
    try {
      const list = await listConversations();
      setConversations(list);
      return list;
    } catch {
      return [];
    }
  }, []);

  // ---- Select a conversation ----
  const openConversation = useCallback(async (id) => {
    setActiveId(id);
    setSidebarOpen(false);
    setNotice("");
    try {
      const detail = await getConversation(id);
      setMessages(detail.messages || []);
    } catch (err) {
      setMessages([]);
      setNotice(err.message);
    }
  }, []);

  // ---- New chat ----
  const handleNewChat = useCallback(async () => {
    try {
      const conv = await createConversation();
      await refreshConversations();
      setActiveId(conv.id);
      setMessages([]);
      setNotice("");
      setSidebarOpen(false);
    } catch (err) {
      setNotice(err.message);
    }
  }, [refreshConversations]);

  // ---- Delete ----
  const handleDelete = useCallback(
    async (id) => {
      try {
        await deleteConversation(id);
        const list = await refreshConversations();
        if (activeId === id) {
          setActiveId(null);
          setMessages([]);
        }
      } catch (err) {
        setNotice(err.message);
      }
    },
    [activeId, refreshConversations]
  );

  // Return the active conversation id, creating one if needed.
  const ensureConversation = useCallback(async () => {
    if (activeId) return activeId;
    const conv = await createConversation();
    setActiveId(conv.id);
    await refreshConversations();
    return conv.id;
  }, [activeId, refreshConversations]);

  // ---- Send a message ----
  const handleSend = useCallback(
    async (text, mode) => {
      if (!text.trim() || loading) return;

      // Make sure we have a conversation to attach to.
      let convId;
      try {
        convId = await ensureConversation();
      } catch (err) {
        setNotice(err.message);
        return;
      }

      const userMsg = { role: "user", content: text, id: `tmp-${Date.now()}` };
      setMessages((prev) => [...prev, userMsg]);
      setLoading(true);
      setNotice("");

      try {
        const res = await sendChat(convId, text, mode);
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: res.content, id: res.message_id },
        ]);
        if (res.notice) setNotice(res.notice);
        refreshConversations(); // titles / ordering may have changed
      } catch (err) {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: err.message,
            id: `err-${Date.now()}`,
            isError: true,
          },
        ]);
      } finally {
        setLoading(false);
      }
    },
    [loading, ensureConversation, refreshConversations]
  );

  // ---- Logout ----
  const handleLogout = useCallback(async () => {
    try {
      await apiLogout();
    } catch {
      /* ignore — logging out locally regardless */
    }
    clearUser();
    router.replace("/login");
  }, [router]);

  const onFileUploaded = useCallback(
    (msg) => {
      setNotice(msg);
      refreshConversations();
    },
    [refreshConversations]
  );

  if (!user) return null;

  const activeConversation = conversations.find((c) => c.id === activeId) || null;

  return (
    <div className="chat-layout">
      <Sidebar
        user={user}
        conversations={conversations}
        activeId={activeId}
        open={sidebarOpen}
        onNewChat={handleNewChat}
        onSelect={openConversation}
        onDelete={handleDelete}
        onLogout={handleLogout}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="chat-main">
        <header className="chat-topbar">
          <button
            className="hamburger"
            aria-label="Toggle sidebar"
            onClick={() => setSidebarOpen((v) => !v)}
          >
            ☰
          </button>
          <div className="topbar-title">
            {activeConversation ? activeConversation.title : "New Chat"}
          </div>
          <div className={`ollama-pill ${ollamaOnline ? "on" : "off"}`}>
            <span className="dot" />
            {ollamaOnline ? "Ollama online" : "Ollama offline"}
          </div>
        </header>

        {notice && <div className="chat-notice">{notice}</div>}

        <ChatWindow
          messages={messages}
          loading={loading}
          userName={user.name}
        />

        <ChatInput
          disabled={loading}
          onSend={handleSend}
          ensureConversation={ensureConversation}
          onFileUploaded={onFileUploaded}
        />
      </main>

      {sidebarOpen && (
        <div className="sidebar-backdrop" onClick={() => setSidebarOpen(false)} />
      )}
    </div>
  );
}
