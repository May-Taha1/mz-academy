"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";
import { useLang, LangToggle } from "@/lib/i18n";
import Logo from "@/components/Logo";
import SplineScene from "@/components/ui/SplineScene";

const FEATURES = {
  en: [
    { title: "Multi-Category Curriculum", desc: "AI & Technology, National Identity, Leadership, Pastoral Care, Teaching & Learning" },
    { title: "Learn at Your Own Pace", desc: "Videos, presentations and documents — anytime, from any device" },
    { title: "Certificates & Progress", desc: "Earn an official certificate for every course you complete" },
  ],
  ar: [
    { title: "منهج متعدد الفئات", desc: "الذكاء الاصطناعي، الهوية الوطنية، القيادة، الرعاية الطلابية، التدريس والتعلم" },
    { title: "تعلّم بالوتيرة التي تناسبك", desc: "فيديوهات وعروض تقديمية ومستندات — في أي وقت ومن أي جهاز" },
    { title: "شهادات وتتبّع التقدم", desc: "احصل على شهادة رسمية عن كل دورة تكملها" },
  ],
};

const FEATURE_ICONS = [
  <svg key="0" width="18" height="18" viewBox="0 0 18 18" fill="none">
    <path d="M9 2L2 6.5v5L9 16l7-4.5v-5L9 2z" stroke="#93C5FD" strokeWidth="1.4" strokeLinejoin="round" />
    <path d="M9 2v9M2 6.5l7 4.5 7-4.5" stroke="#93C5FD" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>,
  <svg key="1" width="18" height="18" viewBox="0 0 18 18" fill="none">
    <circle cx="9" cy="9" r="7" stroke="#93C5FD" strokeWidth="1.4" />
    <path d="M9 5.5v4l2.5 2.5" stroke="#93C5FD" strokeWidth="1.4" strokeLinecap="round" />
  </svg>,
  <svg key="2" width="18" height="18" viewBox="0 0 18 18" fill="none">
    <path d="M3 14l4-4 3 3 5-7" stroke="#93C5FD" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="15" cy="4" r="1.5" fill="#93C5FD" />
  </svg>,
];

export default function Login() {
  const [mode, setMode] = useState("signin"); // "signin" | "signup"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);
  const [guestLoading, setGuestLoading] = useState(false);
  const router = useRouter();
  const { t, lang } = useLang();

  const recordLogin = async (user) => {
    try {
      await supabase.from("login_events").insert({
        user_id: user.id,
        email: user.email || null,
      });
    } catch (_) { /* never blocks the redirect */ }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setError(t("loginError"));
      setLoading(false);
    } else {
      if (data?.user) await recordLogin(data.user);
      router.push("/dashboard");
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");
    if (password !== confirm) { setError(t("passwordMismatch")); return; }
    setLoading(true);
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) {
      // The DB trigger rejects emails not on the roster
      setError(/not authorized|database error/i.test(error.message) ? t("signupNotAllowed") : error.message);
      setLoading(false);
    } else if (data?.session) {
      // Email confirmation disabled — signed in immediately
      await recordLogin(data.session.user);
      router.push("/dashboard");
    } else {
      setNotice(t("checkInbox"));
      setMode("signin");
      setLoading(false);
    }
  };

  const handleGuest = async () => {
    setError("");
    setNotice("");
    setGuestLoading(true);
    const { data, error } = await supabase.auth.signInAnonymously();
    if (error) {
      setError(t("guestUnavailable"));
      setGuestLoading(false);
    } else {
      if (data?.user) await recordLogin(data.user);
      router.push("/dashboard");
    }
  };

  const features = FEATURES[lang] || FEATURES.en;

  return (
    <div style={{ display: "flex", minHeight: "100vh", overflow: "hidden" }}>

      {/* ── Left panel (branding) ────────────────────────────── */}
      <div
        className="login-panel-left"
        style={{
          width: "42%",
          background: "#0B1F3A",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "48px 48px",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Published Spline scene. Pointer events stay enabled so the robot
            keeps tracking the cursor; everything layered above it is
            pointer-transparent. */}
        <SplineScene style={{ transform: "translateX(14%) scale(1.06)", transformOrigin: "center" }} />

        {/* Legibility scrim — heavy where the copy sits, clearing toward the
            right so the character stays visible. */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 1,
            pointerEvents: "none",
            background:
              "linear-gradient(100deg, rgba(7,20,38,0.96) 0%, rgba(7,20,38,0.90) 34%, rgba(7,20,38,0.58) 62%, rgba(7,20,38,0.18) 100%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 1,
            pointerEvents: "none",
            background: "linear-gradient(to top, rgba(7,20,38,0.72) 0%, transparent 34%)",
          }}
        />

        {/* Animated orbs */}
        <div
          className="orb-1"
          style={{
            position: "absolute",
            top: "10%",
            left: "15%",
            width: 280,
            height: 280,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(30,78,216,0.22) 0%, transparent 70%)",
            pointerEvents: "none",
          }}
        />
        <div
          className="orb-2"
          style={{
            position: "absolute",
            bottom: "10%",
            right: "-5%",
            width: 360,
            height: 360,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(59,130,246,0.15) 0%, transparent 70%)",
            pointerEvents: "none",
          }}
        />

        {/* Content — pointer-transparent so the cursor reaches the 3D scene */}
        <div style={{ position: "relative", zIndex: 2, pointerEvents: "none" }}>
          {/* Logo */}
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 48 }}>
            <Logo size={44} radius={12} />
            <div>
              <div style={{ color: "#ffffff", fontWeight: 700, fontSize: 15 }}>{t("academyName")}</div>
              <div style={{ color: "#475569", fontSize: 10, letterSpacing: 1.4, textTransform: "uppercase" }}>{t("tagline")}</div>
            </div>
          </div>

          {/* Tagline */}
          <h2
            style={{
              color: "#ffffff",
              fontSize: 30,
              fontWeight: 700,
              lineHeight: 1.3,
              marginBottom: 12,
              letterSpacing: lang === "ar" ? 0 : -0.5,
            }}
          >
            {lang === "ar"
              ? "طوّر معرفتك مع تدريب من الطراز الأول"
              : "Advance your knowledge with elite training"}
          </h2>
          <p style={{ color: "#64748B", fontSize: 14, lineHeight: 1.7, marginBottom: 40 }}>
            {lang === "ar"
              ? "منصة موثوقة للمهنيين في المؤسسات الرائدة للتعليم المتطور."
              : "Trusted by professionals across leading institutions for cutting-edge education."}
          </p>

          {/* Feature list */}
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {features.map((f, i) => (
              <motion.div
                key={`${lang}-${i}`}
                initial={{ opacity: 0, x: lang === "ar" ? 16 : -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + i * 0.1, duration: 0.4 }}
                style={{ display: "flex", alignItems: "flex-start", gap: 14 }}
              >
                <div
                  style={{
                    width: 36,
                    height: 36,
                    background: "rgba(255,255,255,0.06)",
                    borderRadius: 9,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                    border: "1px solid rgba(255,255,255,0.08)",
                  }}
                >
                  {FEATURE_ICONS[i]}
                </div>
                <div>
                  <div style={{ color: "#E2E8F0", fontSize: 13, fontWeight: 600, marginBottom: 2 }}>{f.title}</div>
                  <div style={{ color: "#64748B", fontSize: 12, lineHeight: 1.5 }}>{f.desc}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Bottom accent bar */}
        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            height: 3,
            background: "linear-gradient(90deg, #1E4ED8, #3B82F6, #1E4ED8)",
          }}
        />
      </div>

      {/* ── Right panel (form) ───────────────────────────────── */}
      <div
        className="login-panel-right"
        style={{
          flex: 1,
          background: "#F5F7FA",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "48px 40px",
          position: "relative",
        }}
      >
        {/* Language toggle */}
        <div style={{ position: "absolute", top: 24, insetInlineEnd: 28 }}>
          <LangToggle />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
          style={{ width: "100%", maxWidth: 400 }}
        >
          {/* Mobile-only logo */}
          <div style={{ textAlign: "center", marginBottom: 32, display: "none" }} className="mobile-logo">
            <div style={{ display: "flex", justifyContent: "center", marginBottom: 12 }}>
              <Logo size={48} radius={12} />
            </div>
            <div style={{ color: "#0F172A", fontWeight: 700, fontSize: 18 }}>{t("academyName")}</div>
          </div>

          {/* Card */}
          <div
            style={{
              background: "#ffffff",
              borderRadius: 16,
              padding: "32px 32px 28px",
              boxShadow: "0 4px 24px rgba(11,31,58,0.08), 0 1px 4px rgba(11,31,58,0.04)",
              border: "1px solid #E5E7EB",
            }}
          >
            <h1 style={{ fontSize: 20, fontWeight: 700, color: "#0F172A", marginBottom: 4 }}>
              {mode === "signup" ? t("createAccount") : t("signInTitle")}
            </h1>
            <p style={{ color: "#64748B", fontSize: 13, marginBottom: 28 }}>
              {mode === "signup" ? t("rosterHint") : t("signInSub")}
            </p>

            {notice && (
              <div style={{ background: "#F0FDF4", border: "1px solid #86EFAC", borderRadius: 8, padding: "10px 14px", color: "#065F46", fontSize: 13, marginBottom: 16 }}>
                {notice}
              </div>
            )}

            <form onSubmit={mode === "signup" ? handleSignup : handleLogin}>
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: "block", color: "#374151", fontSize: 13, fontWeight: 500, marginBottom: 6 }}>
                  {t("email")}
                </label>
                <input
                  className="form-input"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div style={{ marginBottom: mode === "signup" ? 16 : 24 }}>
                <label style={{ display: "block", color: "#374151", fontSize: 13, fontWeight: 500, marginBottom: 6 }}>
                  {t("password")}
                </label>
                <input
                  className="form-input"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                />
              </div>

              {mode === "signup" && (
                <div style={{ marginBottom: 24 }}>
                  <label style={{ display: "block", color: "#374151", fontSize: 13, fontWeight: 500, marginBottom: 6 }}>
                    {t("confirmPassword")}
                  </label>
                  <input
                    className="form-input"
                    type="password"
                    placeholder="••••••••"
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    required
                    minLength={6}
                  />
                </div>
              )}

              {/* Error message */}
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    background: "#FEF2F2",
                    border: "1px solid #FECACA",
                    borderRadius: 8,
                    padding: "10px 14px",
                    color: "#DC2626",
                    fontSize: 13,
                    marginBottom: 16,
                  }}
                >
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <circle cx="7" cy="7" r="6" stroke="#DC2626" strokeWidth="1.3" />
                    <path d="M7 4.5v3M7 9.5h.01" stroke="#DC2626" strokeWidth="1.3" strokeLinecap="round" />
                  </svg>
                  {error}
                </motion.div>
              )}

              <motion.button
                type="submit"
                className="btn-primary"
                disabled={loading}
                whileHover={{ scale: loading ? 1 : 1.01 }}
                whileTap={{ scale: loading ? 1 : 0.98 }}
                style={{ width: "100%", padding: "12px", fontSize: 15, textAlign: "center" }}
              >
                {loading ? (
                  <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                    <span
                      style={{
                        width: 14,
                        height: 14,
                        border: "2px solid rgba(255,255,255,0.4)",
                        borderTopColor: "#fff",
                        borderRadius: "50%",
                        display: "inline-block",
                        animation: "spin 0.75s linear infinite",
                      }}
                    />
                    {t("signingIn")}
                  </span>
                ) : mode === "signup" ? t("createAccount") : t("signIn")}
              </motion.button>
            </form>

            {/* Mode switch */}
            <button
              type="button"
              onClick={() => { setMode(mode === "signup" ? "signin" : "signup"); setError(""); setNotice(""); }}
              style={{
                background: "transparent",
                border: "none",
                color: "#1E4ED8",
                fontSize: 13,
                fontWeight: 500,
                cursor: "pointer",
                marginTop: 18,
                padding: 0,
                fontFamily: "inherit",
                display: "block",
                width: "100%",
                textAlign: "center",
              }}
            >
              {mode === "signup" ? t("backToSignIn") : t("firstTime")}
            </button>
          </div>

          {/* Continue as guest */}
          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleGuest}
            disabled={guestLoading}
            style={{
              width: "100%",
              marginTop: 16,
              padding: "11px",
              background: "transparent",
              border: "1.5px dashed #C0C7D1",
              borderRadius: 10,
              color: "#64748B",
              fontSize: 13,
              fontWeight: 500,
              cursor: "pointer",
              fontFamily: "inherit",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
            }}
          >
            <svg width="14" height="14" viewBox="0 0 15 15" fill="none">
              <circle cx="7.5" cy="5" r="2.5" stroke="#64748B" strokeWidth="1.3" />
              <path d="M2.5 13c.5-2.5 2.5-4 5-4s4.5 1.5 5 4" stroke="#64748B" strokeWidth="1.3" strokeLinecap="round" />
            </svg>
            {guestLoading ? "…" : t("continueAsGuest")}
          </motion.button>

          <p style={{ textAlign: "center", color: "#94A3B8", fontSize: 12, marginTop: 20 }}>
            {t("rights")}
          </p>
        </motion.div>
      </div>
    </div>
  );
}
