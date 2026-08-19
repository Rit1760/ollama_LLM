"use client";

export default function UserProfile({ user, onLogout }) {
  const initial = (user?.name || "?").trim().charAt(0).toUpperCase();
  return (
    <div className="user-profile">
      <div className="user-avatar">{initial}</div>
      <div className="user-meta">
        <div className="user-name">{user?.name}</div>
        <div className="user-role">Local user</div>
      </div>
      <button className="logout-btn" onClick={onLogout} title="Log out">
        Logout
      </button>
    </div>
  );
}
