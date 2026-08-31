"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/lib/supabaseClient";
import { useLang, LangToggle } from "@/lib/i18n";
import Logo from "@/components/Logo";
import GlassIcon3D from "@/components/ui/GlassIcon3D";

const ICONS = {
  home: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="M2.5 6.5L8 2l5.5 4.5V13a1 1 0 01-1 1h-3v-4h-3v4h-3a1 1 0 01-1-1V6.5z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
  ),
  grid: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <rect x="1" y="1" width="6" height="6" rx="1.5" fill="currentColor" opacity="0.7" />
      <rect x="9" y="1" width="6" height="6" rx="1.5" fill="currentColor" />
      <rect x="1" y="9" width="6" height="6" rx="1.5" fill="currentColor" />
      <rect x="9" y="9" width="6" height="6" rx="1.5" fill="currentColor" opacity="0.7" />
    </svg>
  ),
  list: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="M2 3.5h12M2 7h8M2 10.5h10M2 14h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ),
  shield: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="M8 1.5l5.5 2v4c0 3.2-2.3 5.7-5.5 7-3.2-1.3-5.5-3.8-5.5-7v-4L8 1.5z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M5.8 8l1.6 1.6 3-3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
};

export default function DashboardLayout({ children, user, activeCat = null }) {
  const pathname = usePathname();
  const router = useRouter();
  const { t, lang } = useLang();
  const [isMobile, setIsMobile] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [categories, setCategories] = useState([]);

  const isGuest = !!user?.is_anonymous;
  const userInitial = user?.email?.[0]?.toUpperCase() || "G";
  // Show the full email so activity is traceable per person
  const userName = user?.email || t("guest");

  useEffect(() => {
    const check = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (!mobile) setSidebarOpen(false);
    };
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  // Load admin flag from profile
  useEffect(() => {
    if (!user?.id) return;
    supabase
      .from("profiles")
      .select("is_admin")
      .eq("id", user.id)
      .maybeSingle()
      .then(({ data }) => setIsAdmin(!!data?.is_admin));
  }, [user?.id]);

  // Load categories for the sidebar
  useEffect(() => {
    supabase
      .from("categories")
      .select("*")
      .order("sort_order")
      .then(({ data }) => setCategories(data || []));
  }, []);

  // Close sidebar on route change (mobile)
  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  const logout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  const navItems = [
    { label: t("home"), href: "/", icon: ICONS.home },
    { label: t("availableCourses"), href: "/dashboard", icon: ICONS.grid },
    { label: t("myCourses"), href: "/my-courses", icon: ICONS.list },
    ...(isAdmin ? [{ label: t("adminPanel"), href: "/admin", icon: ICONS.shield }] : []),
  ];

  const rtl = lang === "ar";

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#F5F7FA" }}>

      {/* ── Mobile overlay ────────────────────────────────────── */}
      <AnimatePresence>
        {isMobile && sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setSidebarOpen(false)}
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0,0,0,0.5)",
              zIndex: 99,
              backdropFilter: "blur(2px)",
            }}
          />
        )}
      </AnimatePresence>

      {/* ── Sidebar ───────────────────────────────────────────── */}
      <aside
        style={{
          width: 256,
          minHeight: "100vh",
          background: "#0B1F3A",
          position: "fixed",
          top: 0,
          insetInlineStart: 0,
          bottom: 0,
          display: "flex",
          flexDirection: "column",
          zIndex: 100,
          borderInlineEnd: "1px solid rgba(255,255,255,0.05)",
          transform: isMobile && !sidebarOpen
            ? (rtl ? "translateX(100%)" : "translateX(-100%)")
            : "translateX(0)",
          transition: "transform 0.28s cubic-bezier(0.4,0,0.2,1)",
        }}
      >
        {/* Brand */}
        <div style={{ padding: "24px 20px", borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <Logo size={38} radius={10} />
            <div>
              <div style={{ color: "#ffffff", fontWeight: 700, fontSize: 14, letterSpacing: 0.2, lineHeight: 1.2 }}>
                {t("academyName")}
              </div>
              <div style={{ color: "#475569", fontSize: 10, letterSpacing: 1.4, textTransform: "uppercase", marginTop: 2, fontWeight: 500 }}>
                {t("tagline")}
              </div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ padding: "20px 12px", flex: 1, overflowY: "auto" }}>
          <div style={{ color: "#334155", fontSize: 10, fontWeight: 600, letterSpacing: 1.4, padding: "0 12px", marginBottom: 8, textTransform: "uppercase" }}>
            {t("mainMenu")}
          </div>
          {navItems.map((item) => {
            const isActive = pathname === item.href && (item.href !== "/dashboard" || !activeCat);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`nav-item${isActive ? " nav-active" : ""}`}
              >
                <span style={{ flexShrink: 0 }}>{item.icon}</span>
                {item.label}
              </Link>
            );
          })}

          {/* Categories */}
          {categories.length > 0 && (
            <>
              <div style={{ color: "#334155", fontSize: 10, fontWeight: 600, letterSpacing: 1.4, padding: "0 12px", margin: "20px 0 8px", textTransform: "uppercase" }}>
                {t("categoriesNav")}
              </div>
              {categories.map((cat) => {
                const isActive = pathname === "/dashboard" && activeCat === cat.slug;
                return (
                  <Link
                    key={cat.id}
                    href={`/dashboard?cat=${cat.slug}`}
                    className={`nav-item${isActive ? " nav-active" : ""}`}
                    style={{ gap: 11 }}
                  >
                    <GlassIcon3D slug={cat.slug} size={24} interactive={false} float />
                    <span style={{ fontSize: 13 }}>{lang === "ar" ? cat.name_ar : cat.name_en}</span>
                  </Link>
                );
              })}
            </>
          )}
        </nav>

        {/* User block */}
        <div style={{ padding: "16px 16px 20px", borderTop: "1px solid rgba(255,255,255,0.07)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: "50%",
                background: "linear-gradient(135deg, #1E4ED8, #3B82F6)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#fff",
                fontWeight: 700,
                fontSize: 13,
                flexShrink: 0,
              }}
            >
              {userInitial}
            </div>
            <div style={{ overflow: "hidden" }}>
              <div style={{ color: "#ffffff", fontSize: 13, fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {userName}
              </div>
              <div style={{ color: "#475569", fontSize: 11, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {isGuest ? t("guest") : ""}
              </div>
            </div>
          </div>
          <button className="btn-ghost" onClick={logout}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M5 1.5H2.5A1 1 0 001.5 2.5v9a1 1 0 001 1H5M9.5 10l2.5-3-2.5-3M12 7H5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {t("signOut")}
          </button>
        </div>
      </aside>

      {/* ── Main area ──────────────────────────────────────────── */}
      <div
        className="main-no-margin"
        style={{
          marginInlineStart: 256,
          flex: 1,
          display: "flex",
          flexDirection: "column",
          minWidth: 0,
        }}
      >
        {/* Top bar */}
        <header
          className="topbar-padding glass-bar"
          style={{
            height: 60,
            padding: "0 32px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            position: "sticky",
            top: 0,
            zIndex: 50,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            {/* Hamburger — mobile only */}
            {isMobile && (
              <motion.button
                whileTap={{ scale: 0.88 }}
                transition={{ type: "spring", bounce: 0, duration: 0.25 }}
                onClick={() => setSidebarOpen(!sidebarOpen)}
                style={{
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  padding: 6,
                  display: "flex",
                  flexDirection: "column",
                  gap: 4.5,
                }}
              >
                <span style={{ display: "block", width: 20, height: 2, background: "#0F172A", borderRadius: 2, transition: "transform 0.2s ease", transform: sidebarOpen ? "rotate(45deg) translate(4px, 4.5px)" : "none" }} />
                <span style={{ display: "block", width: 20, height: 2, background: "#0F172A", borderRadius: 2, transition: "opacity 0.2s ease", opacity: sidebarOpen ? 0 : 1 }} />
                <span style={{ display: "block", width: 20, height: 2, background: "#0F172A", borderRadius: 2, transition: "transform 0.2s ease", transform: sidebarOpen ? "rotate(-45deg) translate(4px, -4.5px)" : "none" }} />
              </motion.button>
            )}
            <div style={{ color: "#64748B", fontSize: 14 }}>
              {t("welcomeBack")}{" "}
              <span style={{ color: "#0F172A", fontWeight: 600 }}>{user?.email || t("guest")}</span>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <LangToggle />
            {/* Avatar */}
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: "50%",
                background: "linear-gradient(135deg, #0B1F3A, #1E4ED8)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#fff",
                fontWeight: 700,
                fontSize: 13,
                boxShadow: "0 2px 6px rgba(11,31,58,0.2)",
              }}
            >
              {userInitial}
            </div>
          </div>
        </header>

        {/* Content */}
        <main
          className="page-padding"
          style={{ flex: 1, padding: "28px 32px", background: "#F5F7FA" }}
        >
          {children}
        </main>

        {/* Footer */}
        <footer style={{ padding: "14px 32px", borderTop: "1px solid #E5E7EB", color: "#94A3B8", fontSize: 12, textAlign: "center", background: "#F5F7FA" }}>
          {t("rights")}
        </footer>
      </div>
    </div>
  );
}
