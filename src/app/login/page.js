"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { login, setUser, getUser } from "@/lib/api";
import "@/Styles/Login.css";

export default function LoginPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Already logged in? Skip straight to chat.
  useEffect(() => {
    if (getUser()) router.replace("/chat");
  }, [router]);

  const handleLogin = async (e) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed || loading) return;

    setLoading(true);
    setError("");
    try {
      const user = await login(trimmed); // { id, name, created_at }
      setUser(user);
      router.replace("/chat");
    } catch (err) {
      setError(err.message || "Login failed.");
      setLoading(false);
    }
  };

  return (
    <div className="login-wrap">
      <div className="login-card">
        <div className="login-logo">AI</div>
        <h1 className="login-title">Local AI Assistant</h1>
        <p className="login-subtitle">
          Private, on-device intelligence powered by Ollama.
        </p>

        <form onSubmit={handleLogin} className="login-form">
          <label htmlFor="name" className="login-label">
            Your name
          </label>
          <input
            id="name"
            className="login-input"
            type="text"
            placeholder="e.g. Ritik"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus
            maxLength={60}
          />

          {error && <div className="login-error">{error}</div>}

          <button
            type="submit"
            className="login-button"
            disabled={!name.trim() || loading}
          >
            {loading ? "Signing in…" : "Login"}
          </button>
        </form>

        <p className="login-foot">
          No password needed — this is a local, single-user workspace.
        </p>
      </div>
    </div>
  );
}
