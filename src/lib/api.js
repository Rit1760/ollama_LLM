// Central API client. The frontend talks ONLY to FastAPI here — never to Ollama.
// The logged-in user's identity lives in localStorage and is sent as X-User-Id.

const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const USER_KEY = "local_ai_user";

// ---------------- Session helpers ----------------
export function getUser() {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setUser(user) {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearUser() {
  localStorage.removeItem(USER_KEY);
}

// ---------------- Core request ----------------
async function request(path, { method = "GET", body, isForm = false } = {}) {
  const user = getUser();
  const headers = {};
  if (user?.id) headers["X-User-Id"] = String(user.id);
  if (!isForm && body !== undefined) headers["Content-Type"] = "application/json";

  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: isForm ? body : body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error(
      "Cannot reach the backend. Make sure it is running on port 8000."
    );
  }

  let data = null;
  const text = await res.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { detail: text };
    }
  }

  if (!res.ok) {
    const detail =
      (data && (data.detail || data.message)) || `Request failed (${res.status})`;
    throw new Error(detail);
  }
  return data;
}

// ---------------- Auth ----------------
export const login = (name) =>
  request("/auth/login", { method: "POST", body: { name } });

export const logout = () => request("/auth/logout", { method: "POST" });

// ---------------- Conversations ----------------
export const listConversations = () => request("/conversations");
export const createConversation = (title = "New Chat") =>
  request("/conversations", { method: "POST", body: { title } });
export const getConversation = (id) => request(`/conversations/${id}`);
export const deleteConversation = (id) =>
  request(`/conversations/${id}`, { method: "DELETE" });

// ---------------- Chat ----------------
export const sendChat = (conversation_id, message, mode = "chat") =>
  request("/chat", { method: "POST", body: { conversation_id, message, mode } });

// ---------------- Files ----------------
export const uploadFile = (conversation_id, file) => {
  const form = new FormData();
  form.append("file", file);
  form.append("conversation_id", String(conversation_id));
  return request("/files/upload", { method: "POST", body: form, isForm: true });
};
export const listFiles = (conversation_id) =>
  request(`/files/conversation/${conversation_id}`);
export const deleteFile = (id) => request(`/files/${id}`, { method: "DELETE" });

// ---------------- Health ----------------
export const ollamaStatus = () => request("/ollama/status");
