"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";
import Link from "next/link";
import DashboardLayout from "@/components/DashboardLayout";
import Tilt from "@/components/ui/Tilt";
import { SkeletonCard } from "@/components/ui/SkeletonCard";
import { useAnimatedCounter } from "@/hooks/useAnimatedCounter";
import { useLang, CATEGORY_META } from "@/lib/i18n";
import { courseCoverUrl } from "@/lib/coverUrl";

/* ── Animation variants ─────────────────────────────────────── */
const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06 } },
};
const cardVariants = {
  hidden: { opacity: 0, y: 18, filter: "blur(3px)" },
  visible: {
    opacity: 1, y: 0, filter: "blur(0px)",
    transition: { type: "spring", bounce: 0, duration: 0.55 },
  },
};

/* ── Learning Hub stat ──────────────────────────────────────── */
function HubStat({ value, label, delay }) {
  const count = useAnimatedCounter(value, 900, delay);
  return (
    <div style={{ textAlign: "center" }}>
      <div style={{ fontSize: 30, fontWeight: 700, color: "#ffffff", fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>
        {count}
      </div>
      <div style={{ color: "#94A3B8", fontSize: 12, marginTop: 4 }}>{label}</div>
    </div>
  );
}

/* ── Course card ────────────────────────────────────────────── */
function MyCoursesCard({ course, progress, isComplete, category, lang, t }) {
  const meta = CATEGORY_META[category?.slug] || { color: "#1E4ED8", glow: "rgba(30,78,216,0.3)" };
  const title = lang === "ar" && course.title_ar ? course.title_ar : course.title;
  const description = lang === "ar" && course.description_ar ? course.description_ar : course.description;
  const cover = courseCoverUrl(course);

  return (
    <motion.div variants={cardVariants}>
      <Tilt glowColor={isComplete ? "rgba(5,150,105,0.35)" : meta.glow} style={{ height: "100%" }}>
        <div style={{
          background: "#ffffff",
          border: "1px solid #E5E7EB",
          borderRadius: 14,
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          height: "100%",
        }}>
          {cover && (
            <div style={{ position: "relative", overflow: "hidden", flexShrink: 0, aspectRatio: "2 / 1", background: "#F1F5F9" }}>
              <img src={cover} alt="" loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
              {isComplete && (
                <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(5,150,105,0.22), transparent 55%)", pointerEvents: "none" }} />
              )}
            </div>
          )}
          <div style={{ height: 4, background: isComplete ? "linear-gradient(90deg, #059669, #34D399)" : `linear-gradient(90deg, ${meta.color}, ${meta.color}99)`, flexShrink: 0 }} />

          <div style={{ padding: "20px 22px", display: "flex", flexDirection: "column", flex: 1 }}>
            {/* Badge */}
            <div style={{ marginBottom: 12, display: "flex", gap: 6, flexWrap: "wrap" }}>
              <span style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                background: isComplete ? "#F0FDF4" : "#EFF6FF",
                color: isComplete ? "#059669" : "#1E4ED8",
                fontSize: 11,
                fontWeight: 600,
                padding: "3px 10px",
                borderRadius: 20,
              }}>
                <span style={{ width: 6, height: 6, borderRadius: "50%", background: isComplete ? "#059669" : "#1E4ED8", display: "inline-block", animation: isComplete ? "none" : "pulse 2s ease-in-out infinite" }} />
                {isComplete ? t("completed") : t("inProgress")}
              </span>
              {course.is_mandatory && (
                <span style={{ background: "#FEF2F2", color: "#DC2626", border: "1px solid #FECACA", fontSize: 11, fontWeight: 600, padding: "2px 10px", borderRadius: 20 }}>
                  {t("mandatory")}
                </span>
              )}
              {course.is_external && (
                <span style={{ display: "inline-flex", alignItems: "center", gap: 4, background: "#FFFBEB", color: "#B45309", border: "1px solid #FDE68A", fontSize: 11, fontWeight: 600, padding: "2px 10px", borderRadius: 20 }}>
                  <svg width="9" height="9" viewBox="0 0 13 13" fill="none">
                    <path d="M5 2H2.5A.5.5 0 002 2.5v8a.5.5 0 00.5.5h8a.5.5 0 00.5-.5V8M7.5 1.5H11.5V5.5M11.5 1.5L6 7" stroke="#B45309" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {t("external")}
                </span>
              )}
            </div>

            <div style={{ flex: 1 }}>
              <h3 style={{ fontSize: 15, fontWeight: 600, color: "#0F172A", marginBottom: 8, lineHeight: 1.45 }}>
                {title}
              </h3>
              <p style={{
                color: "#64748B",
                fontSize: 13,
                lineHeight: 1.65,
                marginBottom: 18,
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
              }}>
                {description || t("noDescription")}
              </p>
            </div>

            {/* Progress */}
            <div style={{ marginBottom: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <span style={{ fontSize: 11, color: "#64748B", fontWeight: 500 }}>{t("progress")}</span>
                <span style={{ fontSize: 11, color: isComplete ? "#059669" : meta.color, fontWeight: 600 }}>{progress}%</span>
              </div>
              <div className="progress-track">
                <div style={{
                  height: "100%",
                  width: `${progress}%`,
                  borderRadius: 3,
                  background: isComplete
                    ? "linear-gradient(90deg, #059669, #34D399)"
                    : `linear-gradient(90deg, ${meta.color}, ${meta.color}AA)`,
                  transition: "width 1.1s cubic-bezier(0.4,0,0.2,1)",
                }} />
              </div>
            </div>

            {/* CTA */}
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>
              <Link
                href={`/course/${course.id}`}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 7,
                  padding: "9px 16px",
                  background: isComplete ? "#059669" : meta.color,
                  color: "#ffffff",
                  borderRadius: 8,
                  fontSize: 13,
                  fontWeight: 500,
                  textDecoration: "none",
                }}
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{ transform: lang === "ar" ? "scaleX(-1)" : "none" }}>
                  <path d="M3 7h8M7.5 3.5L11 7l-3.5 3.5" stroke="white" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {isComplete ? t("downloadCertificate") : t("continueLearning")}
              </Link>
            </motion.div>
          </div>
        </div>
      </Tilt>
    </motion.div>
  );
}

/* ── Empty state ────────────────────────────────────────────── */
function EmptyState({ t }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      style={{
        background: "#ffffff",
        border: "1px solid #E5E7EB",
        borderRadius: 16,
        padding: "72px 32px",
        textAlign: "center",
      }}
    >
      <div style={{ width: 80, height: 80, background: "linear-gradient(135deg, #EFF6FF, #DBEAFE)", borderRadius: 20, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 24px" }}>
        <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
          <path d="M18 5L5 13v10l13 8 13-8V13L18 5z" stroke="#1E4ED8" strokeWidth="1.8" strokeLinejoin="round" opacity="0.4" />
          <path d="M18 5v18M5 13l13 8 13-8" stroke="#1E4ED8" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" opacity="0.4" />
          <path d="M18 14l-5 3v4l5 3 5-3v-4l-5-3z" fill="#1E4ED8" opacity="0.2" />
          <path d="M18 14l-5 3v4l5 3 5-3v-4l-5-3z" stroke="#1E4ED8" strokeWidth="1.4" strokeLinejoin="round" />
        </svg>
      </div>

      <h3 style={{ fontSize: 18, fontWeight: 700, color: "#0F172A", marginBottom: 10 }}>
        {t("emptyTitle")}
      </h3>
      <p style={{ color: "#64748B", fontSize: 14, lineHeight: 1.65, maxWidth: 340, margin: "0 auto 28px" }}>
        {t("emptyDesc")}
      </p>

      <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
        <Link href="/dashboard" className="btn-primary" style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "11px 24px", fontSize: 14 }}>
          <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
            <path d="M7.5 2L1.5 6.5v5l6 4 6-4v-5L7.5 2z" stroke="white" strokeWidth="1.4" strokeLinejoin="round" />
          </svg>
          {t("browseCourses")}
        </Link>
      </motion.div>
    </motion.div>
  );
}

/* ── Page component ─────────────────────────────────────────── */
export default function MyCourses() {
  const [user, setUser] = useState(null);
  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [progressByCourse, setProgressByCourse] = useState({});
  const [completedIds, setCompletedIds] = useState(new Set());
  const [authReady, setAuthReady] = useState(false);
  const [dataLoading, setDataLoading] = useState(true);
  const router = useRouter();
  const { t, lang } = useLang();

  useEffect(() => {
    const fetchMyCourses = async () => {
      const { data: userData } = await supabase.auth.getUser();
      const u = userData?.user;
      if (!u) { router.push("/login"); return; }

      setUser(u);
      setAuthReady(true);

      const { data: enrollments } = await supabase
        .from("enrollments")
        .select("course_id")
        .eq("user_id", u.id);

      if (!enrollments || enrollments.length === 0) {
        setCourses([]);
        setDataLoading(false);
        return;
      }

      const courseIds = enrollments.map((e) => e.course_id);
      const [coursesR, catsR, matsR, progR, compR] = await Promise.all([
        supabase.from("courses").select("*").in("id", courseIds),
        supabase.from("categories").select("*"),
        supabase.from("course_materials").select("id, course_id").in("course_id", courseIds),
        supabase.from("material_progress").select("material_id").eq("user_id", u.id),
        supabase.from("course_completions").select("course_id").eq("user_id", u.id),
      ]);

      setCourses(coursesR.data || []);
      setCategories(catsR.data || []);
      setCompletedIds(new Set((compR.data || []).map((c) => c.course_id)));

      const doneSet = new Set((progR.data || []).map((p) => p.material_id));
      const agg = {};
      for (const m of matsR.data || []) {
        if (!agg[m.course_id]) agg[m.course_id] = { total: 0, done: 0 };
        agg[m.course_id].total += 1;
        if (doneSet.has(m.id)) agg[m.course_id].done += 1;
      }
      const pct = {};
      for (const [cid, v] of Object.entries(agg)) {
        pct[cid] = v.total > 0 ? Math.round((v.done / v.total) * 100) : 0;
      }
      setProgressByCourse(pct);
      setDataLoading(false);
    };
    fetchMyCourses();
  }, []);

  if (!authReady) {
    return (
      <div style={{ minHeight: "100vh", background: "#F5F7FA", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div className="spinner" />
      </div>
    );
  }

  const catById = Object.fromEntries(categories.map((c) => [c.id, c]));
  const completedCount = courses.filter((c) => completedIds.has(c.id)).length;
  const inProgressCount = courses.length - completedCount;
  const progressOf = (c) => completedIds.has(c.id) ? 100 : (progressByCourse[c.id] ?? 0);

  return (
    <DashboardLayout user={user}>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        {/* ── Learning Hub banner ──────────────────────────────── */}
        <div className="hub-banner">
          <div className="hub-banner-orb orb-1" style={{ width: 220, height: 220, top: -80, insetInlineEnd: -40 }} />
          <div className="hub-banner-orb orb-2" style={{ width: 160, height: 160, bottom: -60, insetInlineEnd: "30%" }} />

          <div style={{ position: "relative", zIndex: 1, display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 24 }}>
            <div>
              <div style={{ color: "#93C5FD", fontSize: 11, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", marginBottom: 6 }}>
                {t("learningHub")}
              </div>
              <h1 style={{ fontSize: 22, fontWeight: 700, color: "#ffffff", marginBottom: 4, lineHeight: 1.3 }}>
                {t("myCourses")}
              </h1>
              <p style={{ color: "#64748B", fontSize: 13 }}>
                {courses.length > 0 && !dataLoading
                  ? `${courses.length} ${courses.length === 1 ? t("inLibraryOne") : t("inLibrary")}`
                  : t("yourEnrolled")}
              </p>
            </div>

            {!dataLoading && courses.length > 0 && (
              <div style={{ display: "flex", gap: 40 }}>
                <HubStat value={courses.length} label={t("enrolled")} delay={0} />
                <HubStat value={inProgressCount} label={t("inProgress")} delay={120} />
                <HubStat value={completedCount} label={t("completed")} delay={240} />
              </div>
            )}
          </div>
        </div>

        {/* ── Content ──────────────────────────────────────────── */}
        {dataLoading ? (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))", gap: 20 }}>
            {[0, 1, 2].map((i) => <SkeletonCard key={i} />)}
          </div>
        ) : courses.length === 0 ? (
          <EmptyState t={t} />
        ) : (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))", gap: 20 }}
          >
            {courses.map((course) => (
              <MyCoursesCard
                key={course.id}
                course={course}
                progress={progressOf(course)}
                isComplete={completedIds.has(course.id)}
                category={catById[course.category_id]}
                lang={lang}
                t={t}
              />
            ))}
          </motion.div>
        )}
      </motion.div>
    </DashboardLayout>
  );
}
