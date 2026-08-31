"use client";
import { createContext, useContext, useState, useCallback, useEffect } from "react";

const ToastContext = createContext(null);

const ICONS = {
  success: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <circle cx="8" cy="8" r="7.5" fill="#059669" opacity="0.12" />
      <path d="M4.5 8.5l2.5 2.5 4.5-4.5" stroke="#059669" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  error: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <circle cx="8" cy="8" r="7.5" fill="#DC2626" opacity="0.12" />
      <path d="M8 5v3.5M8 11h.01" stroke="#DC2626" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ),
  info: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <circle cx="8" cy="8" r="7.5" fill="#1E4ED8" opacity="0.12" />
      <path d="M8 7.5V11M8 5h.01" stroke="#1E4ED8" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ),
};

const STYLES = {
  success: { bg: "#F0FDF4", border: "#86EFAC", text: "#065F46" },
  error:   { bg: "#FEF2F2", border: "#FECACA", text: "#DC2626" },
  info:    { bg: "#EFF6FF", border: "#BFDBFE", text: "#1E40AF" },
};

function ToastItem({ message, type, onRemove }) {
  const [show, setShow] = useState(false);
  const s = STYLES[type] || STYLES.info;

  useEffect(() => {
    const t = setTimeout(() => setShow(true), 10);
    return () => clearTimeout(t);
  }, []);

  const dismiss = () => {
    setShow(false);
    setTimeout(onRemove, 300);
  };

  return (
    <div
      onClick={dismiss}
      style={{
        display: "flex",
        alignItems: "flex-start",
        gap: 10,
        padding: "12px 14px",
        background: s.bg,
        border: `1px solid ${s.border}`,
        borderRadius: 10,
        boxShadow: "0 8px 32px rgba(0,0,0,0.14), 0 1px 4px rgba(0,0,0,0.06)",
        cursor: "pointer",
        minWidth: 280,
        maxWidth: 360,
        opacity: show ? 1 : 0,
        transform: show ? "translateX(0)" : "translateX(20px)",
        transition: "opacity 0.28s ease, transform 0.28s ease",
      }}
    >
      <span style={{ flexShrink: 0, marginTop: 1 }}>{ICONS[type]}</span>
      <span style={{ fontSize: 13, fontWeight: 500, color: s.text, flex: 1, lineHeight: 1.45 }}>
        {message}
      </span>
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" style={{ flexShrink: 0, marginTop: 3, opacity: 0.45 }}>
        <path d="M2 2l8 8M10 2L2 10" stroke={s.text} strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    </div>
  );
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const toast = useCallback((message, type = "info") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const remove = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      {/* Toast container */}
      <div
        style={{
          position: "fixed",
          bottom: 24,
          right: 24,
          zIndex: 9999,
          display: "flex",
          flexDirection: "column",
          gap: 10,
          pointerEvents: "none",
        }}
      >
        {toasts.map((t) => (
          <div key={t.id} style={{ pointerEvents: "all" }}>
            <ToastItem
              message={t.message}
              type={t.type}
              onRemove={() => remove(t.id)}
            />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  // Graceful fallback when used outside provider
  return ctx ?? { toast: () => {} };
}
