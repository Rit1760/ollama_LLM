"use client";

import { useRef, useState } from "react";
import { uploadFile } from "@/lib/api";

const ACCEPT = ".pdf,.txt,.csv,.xlsx,.xls,.db,.sqlite,.png,.jpg,.jpeg,.webp";

export default function FileUpload({ ensureConversation, onUploaded, disabled }) {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);

  const pick = () => {
    if (busy || disabled) return;
    inputRef.current?.click();
  };

  const onChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow re-uploading the same file
    if (!file) return;

    setBusy(true);
    try {
      const convId = await ensureConversation();
      const saved = await uploadFile(convId, file);
      onUploaded?.(`Attached "${saved.filename}". You can now ask about it.`);
    } catch (err) {
      onUploaded?.(err.message || "Upload failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <button
        type="button"
        className="attach-btn"
        onClick={pick}
        disabled={busy || disabled}
        title="Attach PDF, TXT, CSV, Excel, SQLite or image"
      >
        {busy ? "…" : "📎"}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT}
        style={{ display: "none" }}
        onChange={onChange}
      />
    </>
  );
}
