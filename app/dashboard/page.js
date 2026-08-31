"use client";

import { useEffect, useState, Suspense } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/lib/supabaseClient";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import DashboardLayout from "@/components/DashboardLayout";
import Tilt from "@/components/ui/Tilt";
import GlassIcon3D from "@/components/ui/GlassIcon3D";
import { SkeletonCard, SkeletonStatCard } from "@/components/ui/SkeletonCard";
import { useAnimatedCounter } from "@/hooks/useAnimatedCounter";
import { useLang, CATEGORY_META } from "@/lib/i18n";
import { courseCoverUrl } from "@/lib/coverUrl";

/* ── Animation variants ─────────────────────────────────────── */
const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.055 } },
};
/* Critically damped spring — arrives without overshoot, and the blur makes
   the card read as materialising rather than sliding. */
const cardVariants = {
  hidden: { opacity: 0, y: 18, filter: "blur(3px)" },
  visible: {
    opacity: 1, y: 0, filter: "blur(0px)",
    transition: { type: "spring", bounce: 0, duration: 0.55 },
  },
};

/* ── Animated stat card ─────────────────────────────────────── */
function StatCard({ label, value, icon, bg, delay = 0 }) {
  const count = useAnimatedCounter(value, 1100, delay);
  return (
    <motion.div
      className="stat-card"
      whileHover={{ y: -2, boxShadow: "0 8px 28px rgba(11,31,58,0.12)" }}
      transition={{ type: "spring", stiffness: 400, damping: 30 }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
        <div>
          <div style={{ color: "#64748B", fontSize: 11, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.7, marginBottom: 10 }}>
            {label}
          </div>
          <div style={{ fontSize: 34, fontWeight: 700, color: "#0F172A", fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>
            {count}
          </div>
        </div>
        <div style={{ width: 44, height: 44, background: bg, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          {icon}
        </div>
      </div>
    </motion.div>
  );
}

/* ── Course card with 3D tilt ───────────────────────────────── */
function CourseCard({ course, isEnrolled, progress, category, isAssigned, lang, t }) {
  const meta = CATEGORY_META[category?.slug] || { color: "#1E4ED8", glow: "rgba(30,78,216,0.35)" };
  const title = lang === "ar" && course.title_ar ? course.title_ar : course.title;
  const description = lang === "ar" && course.description_ar ? course.description_ar : course.description;
  const catName = category ? (lang === "ar" ? category.name_ar : category.name_en) : null;
  const done = progress >= 100;
  const cover = courseCoverUrl(course);

  return (
    <motion.div variants={cardVariants}>
      <Tilt glowColor={meta.glow} style={{ height: "100%" }}>
        <div
          style={{
            background: "#ffffff",
            border: "1px solid #E5E7EB",
            borderRadius: 14,
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
            height: "100%",
          }}
        >
          {/* Cover image */}
          {cover && (
            <div style={{ position: "relative", overflow: "hidden", flexShrink: 0, aspectRatio: "2 / 1", background: "#F1F5F9" }}>
              <img
                src={cover}
                alt=""
                loading="lazy"
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  display: "block",
                  transition: "transform 0.55s cubic-bezier(0.16,1,0.3,1)",
                }}
                onMouseEnter={(e) => { e.currentTarget.style.transform = "scale(1.06)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.transform = "scale(1)"; }}
              />
              <div style={{
                position: "absolute",
                inset: 0,
                background: `linear-gradient(to top, ${meta.color}22, transparent 55%)`,
                pointerEvents: "none",
              }} />
            </div>
          )}

          {/* Accent bar in category color */}
          <div style={{ height: 4, background: `linear-gradient(90deg, ${meta.color}, ${meta.color}99)`, flexShrink: 0 }} />

          <div style={{ padding: "18px 20px", display: "flex", flexDirection: "column", flex: 1 }}>
            {/* Badges row */}
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 12, flexWrap: "wrap" }}>
              {catName && (
                <span style={{
                  background: `${meta.color}14`,
                  color: meta.color,
                  fontSize: 10.5,
                  fontWeight: 600,
                  padding: "3px 9px",
                  borderRadius: 20,
                }}>
                  {catName}
                </span>
              )}
              <span style={{
                background: course.is_mandatory ? "#FEF2F2" : "#F8FAFC",
                color: course.is_mandatory ? "#DC2626" : "#64748B",
                border: course.is_mandatory ? "1px solid #FECACA" : "1px solid #E5E7EB",
                fontSize: 10.5,
                fontWeight: 600,
                padding: "2px 9px",
                borderRadius: 20,
              }}>
                {course.is_mandatory ? t("mandatory") : t("optional")}
              </span>
              {course.is_external && (
                <span style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 4,
                  background: "#FFFBEB",
                  color: "#B45309",
                  border: "1px solid #FDE68A",
                  fontSize: 10.5,
                  fontWeight: 600,
                  padding: "2px 9px",
                  borderRadius: 20,
                }}>
                  <svg width="9" height="9" viewBox="0 0 13 13" fill="none">
                    <path d="M5 2H2.5A.5.5 0 002 2.5v8a.5.5 0 00.5.5h8a.5.5 0 00.5-.5V8M7.5 1.5H11.5V5.5M11.5 1.5L6 7" stroke="#B45309" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {t("external")}
                </span>
              )}
              {course.requires_certificate_upload && (
                <span style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 4,
                  background: "#F5F3FF",
                  color: "#6D28D9",
                  border: "1px solid #DDD6FE",
                  fontSize: 10.5,
                  fontWeight: 600,
                  padding: "2px 9px",
                  borderRadius: 20,
                }}>
                  <svg width="9" height="9" viewBox="0 0 12 12" fill="none">
                    <path d="M6 1.5V7M3.8 4.8L6 7l2.2-2.2M2 9.5h8" stroke="#6D28D9" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {t("certTag")}
                </span>
              )}
              {isAssigned && (
                <span style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 4,
                  background: "#EEF2FF",
                  color: "#4338CA",
                  border: "1px solid #C7D2FE",
                  fontSize: 10.5,
                  fontWeight: 600,
                  padding: "2px 9px",
                  borderRadius: 20,
                }}>
                  <svg width="9" height="9" viewBox="0 0 10 10" fill="none">
                    <path d="M1.5 5.4l2.3 2.3L8.5 3" stroke="#4338CA" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {t("assignedToYou")}
                </span>
              )}
              {isEnrolled && (
                <span style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                  background: "#F0FDF4",
                  color: "#059669",
                  fontSize: 10.5,
                  fontWeight: 600,
                  padding: "3px 9px",
                  borderRadius: 20,
                }}>
                  <span style={{ width: 5, height: 5, borderRadius: "50%", background: "#059669", display: "inline-block" }} />
                  {done ? t("completed") : t("enrolled")}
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
                marginBottom: 16,
                display: "-webkit-box",
                WebkitLineClamp: 3,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
              }}>
                {description || t("noDescription")}
              </p>
            </div>

            {/* Progress (if enrolled) */}
            {isEnrolled && progress != null && (
              <div style={{ marginBottom: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                  <span style={{ fontSize: 11, color: "#64748B", fontWeight: 500 }}>{t("progress")}</span>
                  <span style={{ fontSize: 11, color: done ? "#059669" : meta.color, fontWeight: 600 }}>{progress}%</span>
                </div>
                <div className="progress-track">
                  <div style={{
                    height: "100%",
                    width: `${progress}%`,
                    borderRadius: 3,
                    background: done
                      ? "linear-gradient(90deg, #059669, #34D399)"
                      : `linear-gradient(90deg, ${meta.color}, ${meta.color}AA)`,
                    transition: "width 0.9s cubic-bezier(0.4,0,0.2,1)",
                  }} />
                </div>
              </div>
            )}

            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>
              <Link
                href={`/course/${course.id}`}
                style={{
                  display: "block",
                  textAlign: "center",
                  padding: "9px 16px",
                  background: isEnrolled ? "transparent" : meta.color,
                  color: isEnrolled ? meta.color : "#ffffff",
                  border: isEnrolled ? `1.5px solid ${meta.color}` : "none",
                  borderRadius: 8,
                  fontSize: 13,
                  fontWeight: 500,
                  textDecoration: "none",
                }}
              >
                {isEnrolled ? t("continueLearning") : t("viewCourse")}
              </Link>
            </motion.div>
          </div>
        </div>
      </Tilt>
    </motion.div>
  );
}

/* ── Page component ─────────────────────────────────────────── */
function Dashboard() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [courseDepts, setCourseDepts] = useState([]);
  const [enrolledIds, setEnrolledIds] = useState(new Set());
  const [progressByCourse, setProgressByCourse] = useState({});
  const [completedIds, setCompletedIds] = useState(new Set());
  const [assignedIds, setAssignedIds] = useState(new Set());
  const [authReady, setAuthReady] = useState(false);
  const [dataLoading, setDataLoading] = useState(true);
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeCatSlug = searchParams.get("cat"); // null = all categories
  const { t, lang } = useLang();

  useEffect(() => {
    const init = async () => {
      const { data } = await supabase.auth.getUser();
      if (!data.user) { router.push("/login"); return; }
      setUser(data.user);
      setAuthReady(true);

      const [coursesR, enrollR, catsR, deptsR, profR, matsR, progR, compR, assignR] = await Promise.all([
        supabase.from("courses").select("*"),
        supabase.from("enrollments").select("course_id").eq("user_id", data.user.id),
        supabase.from("categories").select("*").order("sort_order"),
        supabase.from("course_departments").select("*"),
        supabase.from("profiles").select("*").eq("id", data.user.id).maybeSingle(),
        supabase.from("course_materials").select("id, course_id"),
        supabase.from("material_progress").select("material_id").eq("user_id", data.user.id),
        supabase.from("course_completions").select("course_id").eq("user_id", data.user.id),
        supabase.from("course_assignments").select("*"),
      ]);

      setCourses(coursesR.data || []);
      setEnrolledIds(new Set((enrollR.data || []).map((e) => e.course_id)));
      setCategories(catsR.data || []);
      setCourseDepts(deptsR.data || []);
      setProfile(profR.data || null);
      setCompletedIds(new Set((compR.data || []).map((c) => c.course_id)));

      // Assignments addressed to this user's email
      const myEmail = (data.user.email || "").toLowerCase();
      setAssignedIds(new Set(
        (assignR.data || [])
          .filter((a) => (a.email || "").toLowerCase() === myEmail)
          .map((a) => a.course_id)
      ));

      // Compute per-course progress from materials
      const materials = matsR.data || [];
      const doneSet = new Set((progR.data || []).map((p) => p.material_id));
      const prog = {};
      for (const m of materials) {
        if (!prog[m.course_id]) prog[m.course_id] = { total: 0, done: 0 };
        prog[m.course_id].total += 1;
        if (doneSet.has(m.id)) prog[m.course_id].done += 1;
      }
      const pct = {};
      for (const [cid, v] of Object.entries(prog)) {
        pct[cid] = v.total > 0 ? Math.round((v.done / v.total) * 100) : 0;
      }
      setProgressByCourse(pct);
      setDataLoading(false);
    };
    init();
  }, []);

  /* Phase 1: auth check */
  if (!authReady) {
    return (
      <div style={{ minHeight: "100vh", background: "#F5F7FA", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div className="spinner" />
      </div>
    );
  }

  /* ── Department visibility ─────────────────────────────────
     A course with no department rows is visible to everyone.
     Otherwise it's visible only if the user's department matches
     (admins see everything). */
  const deptMap = {};
  for (const cd of courseDepts) {
    if (!deptMap[cd.course_id]) deptMap[cd.course_id] = [];
    deptMap[cd.course_id].push(cd.department?.toLowerCase().trim());
  }
  const myDept = profile?.department?.toLowerCase().trim();
  const visibleCourses = courses.filter((c) => {
    if (profile?.is_admin) return true;
    // Individually assigned courses are always visible to that person
    if (assignedIds.has(c.id)) return true;
    // Courses restricted to named individuals are hidden from everyone else
    if (c.assign_to_all === false) return false;
    // Department targeting (a course with no departments is open to all)
    const depts = deptMap[c.id];
    if (!depts || depts.length === 0) return true;
    return myDept && depts.includes(myDept);
  });

  const catById = Object.fromEntries(categories.map((c) => [c.id, c]));
  const activeCategory = activeCatSlug ? categories.find((c) => c.slug === activeCatSlug) : null;
  const filteredCourses = activeCategory
    ? visibleCourses.filter((c) => c.category_id === activeCategory.id)
    : visibleCourses;
  const enrolledCount = enrolledIds.size;
  const completedCount = completedIds.size;
  const continueCourse = visibleCourses.find(
    (c) => enrolledIds.has(c.id) && !completedIds.has(c.id)
  );

  const courseProgress = (c) =>
    completedIds.has(c.id) ? 100 : (progressByCourse[c.id] ?? (enrolledIds.has(c.id) ? 0 : null));

  return (
    <DashboardLayout user={user} activeCat={activeCatSlug}>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        {/* ── Page header ────────────────────────────────────── */}
        <AnimatePresence mode="wait">
          {activeCategory ? (
            <motion.div
              key={activeCategory.slug}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              style={{
                position: "relative",
                overflow: "hidden",
                borderRadius: 16,
                padding: "26px 30px",
                marginBottom: 26,
                background: `linear-gradient(120deg, #0B1F3A 0%, ${(CATEGORY_META[activeCategory.slug] || {}).shade || "#1E3A5F"} 62%, ${(CATEGORY_META[activeCategory.slug] || {}).color || "#1E4ED8"} 100%)`,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 24,
                flexWrap: "wrap",
              }}
            >
              {/* Ambient orbs */}
              <div className="orb-1" style={{ position: "absolute", top: -70, insetInlineEnd: "18%", width: 200, height: 200, borderRadius: "50%", background: "rgba(255,255,255,0.06)", pointerEvents: "none" }} />
              <div className="orb-2" style={{ position: "absolute", bottom: -80, insetInlineStart: "38%", width: 170, height: 170, borderRadius: "50%", background: "rgba(255,255,255,0.05)", pointerEvents: "none" }} />

              <div style={{ position: "relative", zIndex: 1, minWidth: 0 }}>
                <div style={{ color: "rgba(255,255,255,0.62)", fontSize: 11, fontWeight: 600, letterSpacing: 1.2, textTransform: "uppercase", marginBottom: 7 }}>
                  {t("categoriesNav")}
                </div>
                <h1 style={{ fontSize: 27, fontWeight: 700, color: "#ffffff", marginBottom: 8, lineHeight: 1.25 }}>
                  {lang === "ar" ? activeCategory.name_ar : activeCategory.name_en}
                </h1>
                <div className="heading-rule" style={{ width: 64, marginBottom: 10, background: "linear-gradient(90deg, rgba(255,255,255,0.85), transparent)" }} />
                <p style={{ color: "rgba(255,255,255,0.66)", fontSize: 13.5 }}>
                  {filteredCourses.length} {t("available")}
                </p>
              </div>

              {/* 3D category cube */}
              <div style={{ position: "relative", zIndex: 1, paddingInlineEnd: 12 }}>
                <GlassIcon3D slug={activeCategory.slug} size={92} />
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="all"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              style={{ marginBottom: 24 }}
            >
              <h1 style={{ fontSize: 24, fontWeight: 700, color: "#0F172A", marginBottom: 8 }}>
                {t("availableCourses")}
              </h1>
              <div className="heading-rule" style={{ width: 58, marginBottom: 10 }} />
              <p style={{ color: "#64748B", fontSize: 14 }}>
                {t("exploreCurriculum")}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Stats row ──────────────────────────────────────── */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16, marginBottom: 28 }}>
          {dataLoading ? (
            <>
              <SkeletonStatCard />
              <SkeletonStatCard />
              <SkeletonStatCard />
            </>
          ) : (
            <>
              <StatCard
                label={t("totalCourses")}
                value={visibleCourses.length}
                delay={0}
                bg="#EFF6FF"
                icon={
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M10 2L3 7v6l7 5 7-5V7L10 2z" stroke="#1E4ED8" strokeWidth="1.5" strokeLinejoin="round" />
                    <path d="M10 2v11M3 7l7 4 7-4" stroke="#1E4ED8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                }
              />
              <StatCard
                label={t("myEnrollments")}
                value={enrolledCount}
                delay={150}
                bg="#F0FDF4"
                icon={
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <circle cx="10" cy="10" r="7.5" stroke="#059669" strokeWidth="1.5" />
                    <path d="M7 10.5l2 2 4-4" stroke="#059669" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                }
              />
              <StatCard
                label={t("completed")}
                value={completedCount}
                delay={300}
                bg="#FEF3C7"
                icon={
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M10 12.5a4.5 4.5 0 100-9 4.5 4.5 0 000 9z" stroke="#D97706" strokeWidth="1.5" />
                    <path d="M7 11.5L5.5 17.5l4.5-2 4.5 2-1.5-6" stroke="#D97706" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                }
              />
            </>
          )}
        </div>

        {/* ── Continue Learning strip ─────────────────────────── */}
        <AnimatePresence>
          {!dataLoading && continueCourse && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              style={{
                background: "linear-gradient(135deg, #0B1F3A 0%, #1a3560 60%, #1E4ED8 100%)",
                borderRadius: 14,
                padding: "20px 24px",
                marginBottom: 28,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 16,
                position: "relative",
                overflow: "hidden",
              }}
            >
              <div style={{
                position: "absolute",
                insetInlineEnd: -40,
                top: -40,
                width: 180,
                height: 180,
                borderRadius: "50%",
                background: "rgba(59,130,246,0.12)",
                pointerEvents: "none",
              }} />

              <div style={{ position: "relative", zIndex: 1 }}>
                <div style={{ color: "#93C5FD", fontSize: 11, fontWeight: 600, letterSpacing: 0.8, textTransform: "uppercase", marginBottom: 4 }}>
                  {t("continueLearning")}
                </div>
                <div style={{ color: "#ffffff", fontSize: 16, fontWeight: 600, marginBottom: 2 }}>
                  {lang === "ar" && continueCourse.title_ar ? continueCourse.title_ar : continueCourse.title}
                </div>
                <div style={{ color: "#94A3B8", fontSize: 13 }}>
                  {t("pickUp")}
                </div>
              </div>

              <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }} style={{ flexShrink: 0, position: "relative", zIndex: 1 }}>
                <Link
                  href={`/course/${continueCourse.id}`}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 8,
                    background: "#ffffff",
                    color: "#0B1F3A",
                    padding: "10px 20px",
                    borderRadius: 8,
                    fontSize: 13,
                    fontWeight: 600,
                    textDecoration: "none",
                  }}
                >
                  {t("resume")}
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{ transform: lang === "ar" ? "scaleX(-1)" : "none" }}>
                    <path d="M3 7h8M7.5 3.5L11 7l-3.5 3.5" stroke="#0B1F3A" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </Link>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Section header ──────────────────────────────────── */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
          <h2 style={{ fontSize: 15, fontWeight: 600, color: "#0F172A" }}>{t("allCourses")}</h2>
          {!dataLoading && (
            <span style={{ background: "#EFF6FF", color: "#1E4ED8", fontSize: 12, fontWeight: 500, padding: "3px 10px", borderRadius: 20 }}>
              {filteredCourses.length} {t("available")}
            </span>
          )}
        </div>

        {/* ── Course grid ─────────────────────────────────────── */}
        {dataLoading ? (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))", gap: 20 }}>
            {[0, 1, 2, 3, 4, 5].map((i) => <SkeletonCard key={i} />)}
          </div>
        ) : filteredCourses.length === 0 ? (
          <div style={{ background: "#ffffff", border: "1px solid #E5E7EB", borderRadius: 12, padding: "56px 32px", textAlign: "center" }}>
            <div style={{ color: "#94A3B8", fontSize: 14 }}>{t("noCourses")}</div>
          </div>
        ) : (
          <motion.div
            key={activeCatSlug || "all"}
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))", gap: 20 }}
          >
            {filteredCourses.map((course) => (
              <CourseCard
                key={course.id}
                course={course}
                isEnrolled={enrolledIds.has(course.id)}
                progress={courseProgress(course)}
                category={catById[course.category_id]}
                isAssigned={assignedIds.has(course.id)}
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

/* useSearchParams requires a Suspense boundary for prerendering */
export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div style={{ minHeight: "100vh", background: "#F5F7FA", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div className="spinner" />
        </div>
      }
    >
      <Dashboard />
    </Suspense>
  );
}
