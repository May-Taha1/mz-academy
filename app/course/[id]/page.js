"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/lib/supabaseClient";
import Link from "next/link";
import DashboardLayout from "@/components/DashboardLayout";
import { useToast } from "@/components/ui/ToastProvider";
import { useLang, CATEGORY_META } from "@/lib/i18n";
import { generateCertificate } from "@/lib/certificate";
import { courseCoverUrl } from "@/lib/coverUrl";
import VideoPlayer, { getYouTubeId } from "@/components/ui/VideoPlayer";

const PASS_MARK = 0.7;

/* ── Material type meta ─────────────────────────────────────── */
const TYPE_META = {
  video: { color: "#DC2626", bg: "#FEF2F2", label: { en: "Video", ar: "فيديو" } },
  ppt:   { color: "#D97706", bg: "#FFFBEB", label: { en: "Presentation", ar: "عرض تقديمي" } },
  doc:   { color: "#1E4ED8", bg: "#EFF6FF", label: { en: "Document", ar: "مستند" } },
  pdf:   { color: "#DC2626", bg: "#FEF2F2", label: { en: "PDF", ar: "PDF" } },
  link:  { color: "#059669", bg: "#F0FDF4", label: { en: "Link", ar: "رابط" } },
  image: { color: "#7C3AED", bg: "#F5F3FF", label: { en: "Image", ar: "صورة" } },
  other: { color: "#64748B", bg: "#F8FAFC", label: { en: "File", ar: "ملف" } },
};

function TypeIcon({ type }) {
  const c = (TYPE_META[type] || TYPE_META.other).color;
  if (type === "video") {
    return (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <rect x="1.5" y="3" width="13" height="10" rx="2" stroke={c} strokeWidth="1.3" />
        <path d="M6.5 6l3.5 2-3.5 2V6z" fill={c} />
      </svg>
    );
  }
  if (type === "link") {
    return (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path d="M6.5 9.5l3-3M7 4.5l1-1a2.5 2.5 0 013.5 3.5l-1 1M9 11.5l-1 1a2.5 2.5 0 01-3.5-3.5l1-1" stroke={c} strokeWidth="1.3" strokeLinecap="round" />
      </svg>
    );
  }
  if (type === "image") {
    return (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <rect x="2" y="3" width="12" height="10" rx="1.6" stroke={c} strokeWidth="1.3" />
        <circle cx="5.8" cy="6.4" r="1.1" fill={c} />
        <path d="M2.6 11.4l3.3-3 2.3 2.1 2.3-2.3 3.1 3" stroke={c} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="M3 2h7l4 4v9a1 1 0 01-1 1H3a1 1 0 01-1-1V3a1 1 0 011-1z" stroke={c} strokeWidth="1.3" />
      <path d="M10 2v4h4" stroke={c} strokeWidth="1.3" />
    </svg>
  );
}

function AnimatedCheckmark() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
      <circle cx="11" cy="11" r="10" fill="#059669" opacity="0.15" />
      <path className="check-path" d="M6 11.5l3.5 3.5 7-7" stroke="#059669" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ── Material row (with inline video player + gating) ───────── */
function MaterialRow({ material, done, canTrack, unlocked, expanded, onExpand, onToggle, onOpened, onWatched, lang, t }) {
  const meta = TYPE_META[material.type] || TYPE_META.other;
  const title = lang === "ar" && material.title_ar ? material.title_ar : material.title_en;

  const url = material.external_url
    ? material.external_url
    : material.storage_path
      ? supabase.storage.from("course-materials").getPublicUrl(material.storage_path).data.publicUrl
      : null;

  const isPlayable = material.type === "video" && url && (getYouTubeId(url) || material.storage_path || /\.(mp4|webm|mov|m4v)(\?|$)/i.test(url));
  const isImage = material.type === "image" && !!url;
  const expandable = isPlayable || isImage;
  const actionLabel = material.type === "video" ? t("watch") : material.type === "link" ? t("open") : material.type === "image" ? t("view") : t("download");
  const checkboxEnabled = done || unlocked;

  return (
    <div
      style={{
        background: done ? "#F0FDF4" : "#FFFFFF",
        border: `1px solid ${done ? "#BBF7D0" : "#E5E7EB"}`,
        borderRadius: 10,
        transition: "background 0.25s ease, border-color 0.25s ease",
        overflow: "hidden",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 18px" }}>
        <div style={{ width: 36, height: 36, background: meta.bg, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <TypeIcon type={material.type} />
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 500, color: "#0F172A", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {title}
          </div>
          <div style={{ fontSize: 11, color: meta.color, marginTop: 2, fontWeight: 500 }}>
            {meta.label[lang] || meta.label.en}
          </div>
        </div>

        {expandable ? (
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => { onExpand(expanded ? null : material.id); if (isImage) onOpened(material.id); }}
            style={{
              fontSize: 12,
              fontWeight: 600,
              color: "#ffffff",
              border: "none",
              cursor: "pointer",
              padding: "7px 16px",
              borderRadius: 7,
              background: expanded ? "#0B1F3A" : meta.color,
              flexShrink: 0,
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              fontFamily: "inherit",
            }}
          >
            <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
              {expanded
                ? <path d="M2.5 2.5l6 6M8.5 2.5l-6 6" stroke="white" strokeWidth="1.6" strokeLinecap="round" />
                : isImage
                  ? <path d="M0.8 5.5S2.5 2.2 5.5 2.2 10.2 5.5 10.2 5.5 8.5 8.8 5.5 8.8 0.8 5.5 0.8 5.5z" stroke="white" strokeWidth="1.2" />
                  : <path d="M3.5 2l5 3.5-5 3.5V2z" fill="white" />}
            </svg>
            {expanded ? "" : actionLabel}
          </motion.button>
        ) : url ? (
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => onOpened(material.id)}
            style={{
              fontSize: 12,
              fontWeight: 600,
              color: "#1E4ED8",
              textDecoration: "none",
              padding: "6px 14px",
              border: "1px solid #BFDBFE",
              borderRadius: 7,
              background: "#EFF6FF",
              flexShrink: 0,
            }}
          >
            {actionLabel}
          </a>
        ) : null}

        {canTrack && (
          <motion.button
            whileTap={checkboxEnabled ? { scale: 0.92 } : {}}
            onClick={() => checkboxEnabled && onToggle(material)}
            title={
              done ? t("completedItem")
                : !unlocked
                  ? (material.type === "video" && isPlayable ? t("watchToComplete") : t("openToComplete"))
                  : t("markComplete")
            }
            style={{
              width: 26,
              height: 26,
              borderRadius: "50%",
              border: done ? "none" : `1.5px ${checkboxEnabled ? "solid #CBD5E1" : "dashed #E2E8F0"}`,
              background: done ? "#059669" : "transparent",
              cursor: checkboxEnabled ? "pointer" : "not-allowed",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              transition: "all 0.2s ease",
              opacity: checkboxEnabled ? 1 : 0.55,
            }}
          >
            {done ? (
              <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                <path d="M3 6.8l2.3 2.3L10 4.5" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ) : !unlocked ? (
              <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
                <rect x="2" y="4.5" width="7" height="5" rx="1" stroke="#94A3B8" strokeWidth="1.2" />
                <path d="M3.5 4.5V3.5a2 2 0 014 0v1" stroke="#94A3B8" strokeWidth="1.2" />
              </svg>
            ) : null}
          </motion.button>
        )}
      </div>

      {/* Inline viewer (video or image) */}
      <AnimatePresence>
        {expanded && expandable && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28 }}
            style={{ overflow: "hidden" }}
          >
            <div style={{ padding: "0 18px 16px" }}>
              {isImage ? (
                <motion.a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3 }}
                  style={{ display: "block", borderRadius: 10, overflow: "hidden", border: "1px solid #E5E7EB" }}
                >
                  <img
                    src={url}
                    alt={title}
                    style={{ width: "100%", maxHeight: 460, objectFit: "contain", display: "block", background: "#F8FAFC" }}
                  />
                </motion.a>
              ) : (
                <VideoPlayer url={url} onWatched={() => onWatched(material)} />
              )}
              {!done && canTrack && !isImage && (
                <div style={{ fontSize: 11.5, color: "#64748B", marginTop: 8, display: "flex", alignItems: "center", gap: 6 }}>
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <circle cx="6" cy="6" r="5" stroke="#94A3B8" strokeWidth="1.2" />
                    <path d="M6 3.5V6l1.8 1.2" stroke="#94A3B8" strokeWidth="1.2" strokeLinecap="round" />
                  </svg>
                  {t("watchToComplete")}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ── Exit quiz ──────────────────────────────────────────────── */
function ExitQuiz({ questions, courseId, user, onPassed, existingPass, lang, t, toast }) {
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(existingPass ? { passed: true, score: null } : null);
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    if (Object.keys(answers).length < questions.length) {
      toast(t("answerAll"), "info");
      return;
    }
    setSubmitting(true);
    let score = 0;
    for (const q of questions) {
      if (answers[q.id] === q.correct_index) score += 1;
    }
    const passed = score / questions.length >= PASS_MARK;

    await supabase.from("quiz_attempts").insert({
      user_id: user.id,
      course_id: courseId,
      score,
      total: questions.length,
      passed,
    });

    setResult({ passed, score });
    if (passed) {
      await onPassed();
    }
    setSubmitting(false);
  };

  if (result?.passed) {
    return (
      <div style={{ textAlign: "center", padding: "24px 0" }}>
        <div style={{ width: 64, height: 64, borderRadius: "50%", background: "#F0FDF4", border: "2px solid #86EFAC", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
          <svg width="30" height="30" viewBox="0 0 30 30" fill="none">
            <path className="check-path" d="M8 15.5l5 5 9-10" stroke="#059669" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <h3 style={{ fontSize: 17, fontWeight: 700, color: "#065F46", marginBottom: 6 }}>{t("quizPassed")}</h3>
        {result.score != null && (
          <p style={{ color: "#64748B", fontSize: 13 }}>
            {t("yourScore")}: {result.score}/{questions.length}
          </p>
        )}
      </div>
    );
  }

  return (
    <div>
      <p style={{ color: "#64748B", fontSize: 13, lineHeight: 1.6, marginBottom: 20 }}>{t("quizIntro")}</p>

      {result && !result.passed && (
        <div style={{ background: "#FEF2F2", border: "1px solid #FECACA", borderRadius: 10, padding: "12px 16px", marginBottom: 20, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
          <span style={{ color: "#DC2626", fontSize: 13, fontWeight: 500 }}>
            {t("quizFailed")} — {t("yourScore")}: {result.score}/{questions.length}
          </span>
          <button
            className="btn-secondary"
            style={{ padding: "6px 16px", fontSize: 12 }}
            onClick={() => { setResult(null); setAnswers({}); }}
          >
            {t("tryAgain")}
          </button>
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        {questions.map((q, qi) => {
          const qText = lang === "ar" && q.question_ar ? q.question_ar : q.question_en;
          return (
            <div key={q.id} style={{ border: "1px solid #E5E7EB", borderRadius: 10, padding: "16px 18px" }}>
              <div style={{ fontSize: 13.5, fontWeight: 600, color: "#0F172A", marginBottom: 12 }}>
                {qi + 1}. {qText}
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {(q.options || []).map((opt, oi) => {
                  const oText = lang === "ar" && opt.ar ? opt.ar : opt.en;
                  const selected = answers[q.id] === oi;
                  return (
                    <label
                      key={oi}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                        padding: "9px 14px",
                        borderRadius: 8,
                        border: `1.5px solid ${selected ? "#1E4ED8" : "#E5E7EB"}`,
                        background: selected ? "#EFF6FF" : "#FFFFFF",
                        cursor: result ? "default" : "pointer",
                        fontSize: 13,
                        color: "#334155",
                        transition: "all 0.15s ease",
                      }}
                    >
                      <input
                        type="radio"
                        name={q.id}
                        checked={selected}
                        disabled={!!result}
                        onChange={() => setAnswers({ ...answers, [q.id]: oi })}
                        style={{ accentColor: "#1E4ED8" }}
                      />
                      {oText}
                    </label>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {!result && (
        <motion.button
          className="btn-primary"
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          disabled={submitting}
          onClick={submit}
          style={{ width: "100%", padding: 12, marginTop: 24 }}
        >
          {submitting ? "…" : t("submitAnswers")}
        </motion.button>
      )}
    </div>
  );
}

/* ── Page ───────────────────────────────────────────────────── */
export default function CoursePage() {
  const { id } = useParams();
  const { toast } = useToast();
  const { t, lang } = useLang();

  const [course, setCourse] = useState(null);
  const [category, setCategory] = useState(null);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [materials, setMaterials] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [passedQuiz, setPassedQuiz] = useState(false);
  const [doneIds, setDoneIds] = useState(new Set());
  const [unlockedIds, setUnlockedIds] = useState(new Set()); // watched videos / opened links
  const [expandedVideo, setExpandedVideo] = useState(null);
  const [completion, setCompletion] = useState(null);
  const [enrolled, setEnrolled] = useState(false);
  const [enrolling, setEnrolling] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [authReady, setAuthReady] = useState(false);
  const [dataLoading, setDataLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [extCert, setExtCert] = useState(null);
  const [certFile, setCertFile] = useState(null);
  const [uploadingCert, setUploadingCert] = useState(false);

  const isGuest = !!user?.is_anonymous || !!profile?.is_guest;

  useEffect(() => {
    const init = async () => {
      if (!id) return;
      const { data: userData } = await supabase.auth.getUser();
      const u = userData?.user;
      setUser(u);
      setAuthReady(true);

      const [courseR, enrollR, matsR, progR, compR, profR, quizR, attemptsR, extR] = await Promise.all([
        supabase.from("courses").select("*").eq("id", id).single(),
        u ? supabase.from("enrollments").select("id").eq("user_id", u.id).eq("course_id", id).maybeSingle() : Promise.resolve({ data: null }),
        supabase.from("course_materials").select("*").eq("course_id", id).order("sort_order"),
        u ? supabase.from("material_progress").select("material_id").eq("user_id", u.id) : Promise.resolve({ data: [] }),
        u ? supabase.from("course_completions").select("*").eq("user_id", u.id).eq("course_id", id).maybeSingle() : Promise.resolve({ data: null }),
        u ? supabase.from("profiles").select("*").eq("id", u.id).maybeSingle() : Promise.resolve({ data: null }),
        supabase.from("quiz_questions").select("*").eq("course_id", id).order("sort_order"),
        u ? supabase.from("quiz_attempts").select("passed").eq("user_id", u.id).eq("course_id", id).eq("passed", true).limit(1) : Promise.resolve({ data: [] }),
        u ? supabase.from("external_certificates").select("*").eq("user_id", u.id).eq("course_id", id).maybeSingle() : Promise.resolve({ data: null }),
      ]);

      if (!courseR.error) {
        setCourse(courseR.data);
        if (courseR.data?.category_id) {
          const { data: cat } = await supabase.from("categories").select("*").eq("id", courseR.data.category_id).maybeSingle();
          setCategory(cat);
        }
      }
      if (enrollR.data) setEnrolled(true);
      setMaterials(matsR.data || []);
      setDoneIds(new Set((progR.data || []).map((p) => p.material_id)));
      setCompletion(compR.data || null);
      setProfile(profR.data || null);
      setQuestions(quizR.data || []);
      setPassedQuiz((attemptsR.data || []).length > 0);
      setExtCert(extR.data || null);
      setDataLoading(false);
    };
    init();
  }, [id]);

  const meta = CATEGORY_META[category?.slug] || { color: "#1E4ED8", glow: "rgba(30,78,216,0.35)" };
  const isExternal = !!course?.is_external;
  const requiresCert = !!course?.requires_certificate_upload;
  const total = materials.length;
  const doneCount = materials.filter((m) => doneIds.has(m.id)).length;
  const allMaterialsDone = total > 0 && doneCount === total;
  const hasQuiz = questions.length > 0 && !requiresCert;
  const quizUnlocked = enrolled && allMaterialsDone && !isGuest;
  const progress = completion
    ? 100
    : requiresCert
      ? (extCert?.status === "pending" ? 50 : 0)
      : total > 0
        ? Math.round((doneCount / total) * (hasQuiz ? 90 : 100))
        : 0;

  const enroll = async () => {
    if (!user || enrolled || enrolling || isGuest) return;
    setEnrolling(true);
    const { error } = await supabase.from("enrollments").insert({ user_id: user.id, course_id: id });
    if (error?.code === "23505") {
      setEnrolled(true);
      toast("You're already enrolled in this course.", "info");
    } else if (error) {
      toast("Enrollment failed. Please try again.", "error");
    } else {
      setEnrolled(true);
      toast("Successfully enrolled! Welcome to the course.", "success");
    }
    setEnrolling(false);
  };

  const recordCompletion = async () => {
    const { data } = await supabase
      .from("course_completions")
      .upsert({ user_id: user.id, course_id: id }, { onConflict: "user_id,course_id" })
      .select()
      .single();
    if (data) {
      setCompletion(data);
      toast(t("courseComplete"), "success");
    }
  };

  const markComplete = async (material) => {
    if (!user || isGuest || doneIds.has(material.id)) return;
    const next = new Set(doneIds);
    next.add(material.id);
    setDoneIds(next);
    await supabase.from("material_progress").upsert(
      { user_id: user.id, material_id: material.id },
      { onConflict: "user_id,material_id" }
    );
    // No quiz? materials completion finishes the course.
    const allDone = materials.every((m) => next.has(m.id));
    if (allDone && !hasQuiz && !completion) {
      await recordCompletion();
    }
  };

  const toggleMaterial = async (material) => {
    if (!user || isGuest) return;
    if (!doneIds.has(material.id)) {
      await markComplete(material);
      return;
    }
    // Uncheck
    const next = new Set(doneIds);
    next.delete(material.id);
    setDoneIds(next);
    await supabase.from("material_progress").delete().eq("user_id", user.id).eq("material_id", material.id);
    if (completion) {
      await supabase.from("course_completions").delete().eq("user_id", user.id).eq("course_id", id);
      setCompletion(null);
    }
  };

  const onVideoWatched = async (material) => {
    setUnlockedIds((prev) => new Set(prev).add(material.id));
    if (enrolled && !isGuest && !doneIds.has(material.id)) {
      await markComplete(material);
      toast(t("videoWatched"), "success");
    }
  };

  const onOpened = (materialId) => {
    setUnlockedIds((prev) => new Set(prev).add(materialId));
  };

  const downloadCertificate = async () => {
    if (!completion) return;
    setGenerating(true);
    await generateCertificate({
      courseTitle: course.title,
      certificateNo: completion.certificate_no,
      date: new Date(completion.completed_at).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }),
      email: user?.email || "",
    });
    setGenerating(false);
  };

  /* ── External certificate upload ─────────────────────────── */
  const uploadExternalCert = async () => {
    if (!certFile || !user || isGuest) return;
    if (certFile.size > 10 * 1024 * 1024) { toast(t("fileTooLarge"), "error"); return; }
    setUploadingCert(true);

    const safe = certFile.name.replace(/[^a-zA-Z0-9._-]+/g, "_");
    const path = `${user.id}/${id}/${Date.now()}_${safe}`;

    const { error: upErr } = await supabase.storage
      .from("user-certificates")
      .upload(path, certFile, { upsert: false });

    if (upErr) {
      toast("Upload failed: " + upErr.message, "error");
      setUploadingCert(false);
      return;
    }

    const { data, error } = await supabase
      .from("external_certificates")
      .insert({ user_id: user.id, course_id: id, storage_path: path, file_name: certFile.name })
      .select()
      .single();

    if (error) {
      toast("Failed: " + error.message, "error");
    } else {
      setExtCert(data);
      setCertFile(null);
      toast(t("certPendingMsg"), "success");
    }
    setUploadingCert(false);
  };

  const withdrawSubmission = async () => {
    if (!extCert || extCert.status === "approved") return;
    await supabase.storage.from("user-certificates").remove([extCert.storage_path]);
    await supabase.from("external_certificates").delete().eq("id", extCert.id);
    setExtCert(null);
  };

  if (!authReady) {
    return (
      <div style={{ minHeight: "100vh", background: "#F5F7FA", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div className="spinner" />
      </div>
    );
  }

  if (!dataLoading && !course) {
    return (
      <DashboardLayout user={user}>
        <div style={{ background: "#fff", border: "1px solid #E5E7EB", borderRadius: 12, padding: "56px 32px", textAlign: "center" }}>
          <div style={{ color: "#94A3B8", fontSize: 14, marginBottom: 20 }}>Course not found.</div>
          <Link href="/dashboard" className="btn-primary">{t("browseCourses")}</Link>
        </div>
      </DashboardLayout>
    );
  }

  const title = course && lang === "ar" && course.title_ar ? course.title_ar : course?.title;
  const description = course && lang === "ar" && course.description_ar ? course.description_ar : course?.description;
  const catName = category ? (lang === "ar" ? category.name_ar : category.name_en) : null;
  const cover = courseCoverUrl(course);

  const tabs = [
    { key: "overview", label: t("overview") },
    { key: "materials", label: t("materials"), count: total },
    ...(hasQuiz ? [{ key: "quiz", label: t("exitQuiz"), locked: !quizUnlocked && !completion && !passedQuiz }] : []),
  ];

  return (
    <DashboardLayout user={user}>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        {/* Breadcrumb */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 20, fontSize: 13, color: "#64748B" }}>
          <Link href="/dashboard" style={{ color: "#64748B", textDecoration: "none" }}>{t("courses")}</Link>
          <span style={{ color: "#CBD5E1" }}>›</span>
          <span style={{ color: "#0F172A", fontWeight: 500 }}>
            {dataLoading ? "…" : title}
          </span>
        </div>

        {/* Guest banner */}
        {isGuest && (
          <div style={{ display: "flex", alignItems: "center", gap: 10, background: "#FFFBEB", border: "1px solid #FDE68A", borderRadius: 10, padding: "12px 16px", marginBottom: 20, color: "#92400E", fontSize: 13 }}>
            <svg width="15" height="15" viewBox="0 0 15 15" fill="none" style={{ flexShrink: 0 }}>
              <circle cx="7.5" cy="5" r="2.5" stroke="#D97706" strokeWidth="1.3" />
              <path d="M2.5 13c.5-2.5 2.5-4 5-4s4.5 1.5 5 4" stroke="#D97706" strokeWidth="1.3" strokeLinecap="round" />
            </svg>
            {t("guestNote")}
          </div>
        )}

        {dataLoading ? (
          <div style={{ background: "#0B1F3A", borderRadius: 14, padding: "36px 36px", marginBottom: 24 }}>
            <div className="skel" style={{ height: 14, width: "30%", borderRadius: 20, marginBottom: 16, background: "rgba(255,255,255,0.12)" }} />
            <div className="skel" style={{ height: 28, width: "65%", borderRadius: 8, marginBottom: 14, background: "rgba(255,255,255,0.1)" }} />
            <div className="skel" style={{ height: 14, width: "90%", borderRadius: 4, background: "rgba(255,255,255,0.07)" }} />
          </div>
        ) : (
          <div
            style={{
              background: "linear-gradient(135deg, #0B1F3A 0%, #1a3560 55%, #1E4ED8 100%)",
              borderRadius: 14,
              padding: "36px 36px 32px",
              marginBottom: 24,
              position: "relative",
              overflow: "hidden",
            }}
          >
            {/* Cover image behind the gradient */}
            {cover && (
              <>
                <motion.img
                  src={cover}
                  alt=""
                  initial={{ opacity: 0, scale: 1.06 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
                  style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", pointerEvents: "none" }}
                />
                <div style={{
                  position: "absolute",
                  inset: 0,
                  background: "linear-gradient(100deg, rgba(11,31,58,0.94) 0%, rgba(11,31,58,0.80) 45%, rgba(30,78,216,0.55) 100%)",
                  pointerEvents: "none",
                }} />
              </>
            )}
            <div style={{ position: "absolute", top: -60, insetInlineEnd: -60, width: 240, height: 240, borderRadius: "50%", background: "rgba(59,130,246,0.12)", pointerEvents: "none" }} />
            <div style={{ position: "absolute", bottom: -30, insetInlineStart: "40%", width: 160, height: 160, borderRadius: "50%", background: "rgba(30,78,216,0.1)", pointerEvents: "none" }} />

            <div style={{ position: "relative", zIndex: 1 }}>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
                {catName && (
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "rgba(59,130,246,0.2)", border: "1px solid rgba(59,130,246,0.3)", color: "#93C5FD", fontSize: 11, fontWeight: 600, letterSpacing: 0.8, textTransform: "uppercase", padding: "4px 12px", borderRadius: 20 }}>
                    <span style={{ width: 6, height: 6, borderRadius: "50%", background: meta.color, display: "inline-block" }} />
                    {catName}
                  </span>
                )}
                <span style={{
                  display: "inline-flex",
                  alignItems: "center",
                  background: course.is_mandatory ? "rgba(220,38,38,0.18)" : "rgba(255,255,255,0.08)",
                  border: course.is_mandatory ? "1px solid rgba(248,113,113,0.4)" : "1px solid rgba(255,255,255,0.14)",
                  color: course.is_mandatory ? "#FCA5A5" : "#C0C7D1",
                  fontSize: 11,
                  fontWeight: 600,
                  letterSpacing: 0.8,
                  textTransform: "uppercase",
                  padding: "4px 12px",
                  borderRadius: 20,
                }}>
                  {course.is_mandatory ? t("mandatory") : t("optional")}
                </span>
                {course.is_external && (
                  <span style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    background: "rgba(217,119,6,0.2)",
                    border: "1px solid rgba(251,191,36,0.45)",
                    color: "#FCD34D",
                    fontSize: 11,
                    fontWeight: 600,
                    letterSpacing: 0.8,
                    textTransform: "uppercase",
                    padding: "4px 12px",
                    borderRadius: 20,
                  }}>
                    <svg width="10" height="10" viewBox="0 0 13 13" fill="none">
                      <path d="M5 2H2.5A.5.5 0 002 2.5v8a.5.5 0 00.5.5h8a.5.5 0 00.5-.5V8M7.5 1.5H11.5V5.5M11.5 1.5L6 7" stroke="#FCD34D" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    {t("external")}
                  </span>
                )}
                {course.requires_certificate_upload && (
                  <span style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    background: "rgba(124,58,237,0.22)",
                    border: "1px solid rgba(167,139,250,0.45)",
                    color: "#DDD6FE",
                    fontSize: 11,
                    fontWeight: 600,
                    letterSpacing: 0.8,
                    textTransform: "uppercase",
                    padding: "4px 12px",
                    borderRadius: 20,
                  }}>
                    <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
                      <path d="M6 1.5V7M3.8 4.8L6 7l2.2-2.2M2 9.5h8" stroke="#DDD6FE" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    {t("certTag")}
                  </span>
                )}
              </div>
              <h1 style={{ fontSize: 26, fontWeight: 700, color: "#ffffff", lineHeight: 1.3, marginBottom: 14 }}>
                {title}
              </h1>
              <p style={{ color: "#94A3B8", fontSize: 14, lineHeight: 1.7, maxWidth: 600 }}>
                {description?.slice(0, 160) || t("noDescription")}
                {description?.length > 160 ? "…" : ""}
              </p>
            </div>
          </div>
        )}

        {/* Two-column layout */}
        <div className="course-detail-grid">
          {/* Main content */}
          <div className="course-detail-main">
            {/* Tabs */}
            <div className="tab-nav">
              {tabs.map((tb) => (
                <button
                  key={tb.key}
                  onClick={() => setActiveTab(tb.key)}
                  className={`tab-btn${activeTab === tb.key ? " active" : ""}`}
                >
                  {tb.locked && (
                    <svg width="11" height="11" viewBox="0 0 11 11" fill="none" style={{ marginInlineEnd: 5, verticalAlign: -1 }}>
                      <rect x="2" y="4.5" width="7" height="5" rx="1" stroke="currentColor" strokeWidth="1.2" />
                      <path d="M3.5 4.5V3.5a2 2 0 014 0v1" stroke="currentColor" strokeWidth="1.2" />
                    </svg>
                  )}
                  {tb.label}
                  {tb.count > 0 && (
                    <span style={{ marginInlineStart: 6, fontSize: 11, opacity: 0.6 }}>({tb.count})</span>
                  )}
                </button>
              ))}
            </div>

            {/* Tab content */}
            <div style={{ background: "#ffffff", border: "1px solid #E5E7EB", borderRadius: 14, padding: "24px 28px" }}>
              {dataLoading ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="skel" style={{ height: 13, width: `${90 - i * 10}%`, borderRadius: 4 }} />
                  ))}
                </div>
              ) : (
                <AnimatePresence mode="wait">
                  {activeTab === "overview" && (
                    <motion.div key="overview" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                      {isExternal && (
                        <div style={{
                          display: "flex",
                          alignItems: "flex-start",
                          gap: 12,
                          background: "linear-gradient(135deg, #FFFBEB, #FEF9C3)",
                          border: "1px solid #FDE68A",
                          borderRadius: 12,
                          padding: "14px 16px",
                          marginBottom: 20,
                        }}>
                          <div className="float-soft" style={{ width: 34, height: 34, borderRadius: 9, background: "#D97706", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                            <svg width="16" height="16" viewBox="0 0 13 13" fill="none">
                              <path d="M5 2H2.5A.5.5 0 002 2.5v8a.5.5 0 00.5.5h8a.5.5 0 00.5-.5V8M7.5 1.5H11.5V5.5M11.5 1.5L6 7" stroke="white" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          </div>
                          <div style={{ flex: 1 }}>
                            <div style={{ fontSize: 13, fontWeight: 700, color: "#92400E", marginBottom: 3 }}>{t("externalCourse")}</div>
                            <p style={{ fontSize: 12.5, color: "#A16207", lineHeight: 1.6, margin: 0 }}>{t("externalIntro")}</p>
                          </div>
                          {course.external_url && (
                            <a
                              href={course.external_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="lift"
                              style={{ background: "#D97706", color: "#fff", fontSize: 12, fontWeight: 600, padding: "8px 14px", borderRadius: 8, textDecoration: "none", whiteSpace: "nowrap", flexShrink: 0 }}
                            >
                              {t("openExternal")}
                            </a>
                          )}
                        </div>
                      )}
                      <h3 style={{ fontSize: 15, fontWeight: 600, color: "#0F172A", marginBottom: 10 }}>{t("aboutCourse")}</h3>
                      <div className="heading-rule" style={{ width: 54, marginBottom: 14 }} />
                      <p style={{ color: "#475569", fontSize: 14, lineHeight: 1.75, whiteSpace: "pre-line" }}>
                        {description || t("noDescription")}
                      </p>
                    </motion.div>
                  )}

                  {activeTab === "materials" && (
                    <motion.div key="materials" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                      {total === 0 ? (
                        <div style={{ textAlign: "center", padding: "32px 0", color: "#94A3B8", fontSize: 13 }}>
                          {t("noMaterials")}
                        </div>
                      ) : (
                        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                          {materials.map((m) => (
                            <MaterialRow
                              key={m.id}
                              material={m}
                              done={doneIds.has(m.id)}
                              canTrack={enrolled && !isGuest}
                              unlocked={unlockedIds.has(m.id)}
                              expanded={expandedVideo === m.id}
                              onExpand={setExpandedVideo}
                              onToggle={toggleMaterial}
                              onOpened={onOpened}
                              onWatched={onVideoWatched}
                              lang={lang}
                              t={t}
                            />
                          ))}
                        </div>
                      )}
                    </motion.div>
                  )}

                  {activeTab === "quiz" && (
                    <motion.div key="quiz" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                      {isGuest ? (
                        <div style={{ textAlign: "center", padding: "32px 0", color: "#94A3B8", fontSize: 13 }}>
                          {t("quizGuestMsg")}
                        </div>
                      ) : !quizUnlocked && !completion && !passedQuiz ? (
                        <div style={{ textAlign: "center", padding: "40px 0" }}>
                          <div style={{ width: 52, height: 52, borderRadius: "50%", background: "#F1F5F9", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 14px" }}>
                            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                              <rect x="4" y="8.5" width="12" height="8.5" rx="1.5" stroke="#64748B" strokeWidth="1.5" />
                              <path d="M6.5 8.5v-2a3.5 3.5 0 017 0v2" stroke="#64748B" strokeWidth="1.5" />
                            </svg>
                          </div>
                          <p style={{ color: "#64748B", fontSize: 13 }}>{t("quizLockedMsg")}</p>
                          {total > 0 && (
                            <p style={{ color: "#94A3B8", fontSize: 12, marginTop: 6 }}>{doneCount}/{total}</p>
                          )}
                        </div>
                      ) : (
                        <ExitQuiz
                          questions={questions}
                          courseId={id}
                          user={user}
                          existingPass={passedQuiz || !!completion}
                          onPassed={recordCompletion}
                          lang={lang}
                          t={t}
                          toast={toast}
                        />
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              )}
            </div>
          </div>

          {/* Enrollment sidebar */}
          <div className="course-detail-sidebar">
            <div style={{ background: "#ffffff", border: "1px solid #E5E7EB", borderRadius: 14, overflow: "hidden" }}>
              <div style={{ height: 4, background: completion ? "linear-gradient(90deg,#059669,#34D399)" : `linear-gradient(90deg,${meta.color},${meta.color}99)` }} />
              <div style={{ padding: "22px 22px 24px" }}>
                <h3 style={{ fontSize: 14, fontWeight: 600, color: "#0F172A", marginBottom: 16 }}>
                  {t("courseEnrollment")}
                </h3>

                {isGuest ? (
                  <p style={{ color: "#64748B", fontSize: 13, lineHeight: 1.6 }}>
                    {t("guestNote")}
                  </p>
                ) : (
                  <AnimatePresence mode="wait">
                    {enrolled ? (
                      <motion.div
                        key="enrolled"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                      >
                        {/* Progress */}
                        <div style={{ marginBottom: 16 }}>
                          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                            <span style={{ fontSize: 11, color: "#64748B", fontWeight: 500 }}>{t("progress")}</span>
                            <span style={{ fontSize: 11, color: completion ? "#059669" : meta.color, fontWeight: 700 }}>{progress}%</span>
                          </div>
                          <div className="progress-track">
                            <div style={{
                              height: "100%",
                              width: `${progress}%`,
                              borderRadius: 3,
                              background: completion
                                ? "linear-gradient(90deg, #059669, #34D399)"
                                : `linear-gradient(90deg, ${meta.color}, ${meta.color}AA)`,
                              transition: "width 0.7s cubic-bezier(0.4,0,0.2,1)",
                            }} />
                          </div>
                          {requiresCert ? (
                            <div style={{ fontSize: 11, color: "#94A3B8", marginTop: 6 }}>
                              {completion ? t("certApproved") : extCert?.status === "pending" ? t("certPending") : t("requiresCert")}
                            </div>
                          ) : total > 0 && (
                            <div style={{ fontSize: 11, color: "#94A3B8", marginTop: 6 }}>
                              {doneCount}/{total} {hasQuiz && `· ${t("exitQuiz")}${completion ? " ✓" : ""}`}
                            </div>
                          )}
                        </div>

                        {/* External platform link — shown whenever the course is hosted elsewhere */}
                        {isExternal && course.external_url && (
                          <motion.a
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            href={course.external_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              gap: 8,
                              padding: "11px 16px",
                              background: meta.color,
                              color: "#ffffff",
                              borderRadius: 9,
                              fontSize: 13,
                              fontWeight: 600,
                              textDecoration: "none",
                              marginBottom: 16,
                            }}
                          >
                            {t("openExternal")}
                            <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                              <path d="M5 2H2.5A.5.5 0 002 2.5v8a.5.5 0 00.5.5h8a.5.5 0 00.5-.5V8M7.5 1.5H11.5V5.5M11.5 1.5L6 7" stroke="white" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          </motion.a>
                        )}

                        {completion ? (
                          <>
                            <div style={{ display: "flex", alignItems: "center", gap: 10, background: "#F0FDF4", border: "1px solid #86EFAC", borderRadius: 10, padding: "12px 14px", marginBottom: 14 }}>
                              <AnimatedCheckmark />
                              <span style={{ color: "#065F46", fontSize: 13, fontWeight: 600 }}>
                                {t("courseComplete")}
                              </span>
                            </div>

                            <motion.button
                              className="btn-primary"
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.97 }}
                              onClick={downloadCertificate}
                              disabled={generating}
                              style={{ width: "100%", padding: "12px", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, background: "#059669" }}
                            >
                              <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
                                <path d="M7.5 2v7M4.5 6.5l3 3 3-3M2.5 12.5h10" stroke="white" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                              </svg>
                              {generating ? t("generatingCert") : t("downloadCertificate")}
                            </motion.button>
                            {completion.certificate_no && (
                              <div style={{ fontSize: 11, color: "#94A3B8", textAlign: "center", marginTop: 10 }}>
                                No. {completion.certificate_no}
                              </div>
                            )}
                          </>
                        ) : requiresCert ? (
                          /* ── Completion by certificate upload ── */
                          <div>
                            <AnimatePresence mode="wait">
                              {extCert?.status === "pending" ? (
                                <motion.div
                                  key="pending"
                                  initial={{ opacity: 0, y: 6 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  exit={{ opacity: 0 }}
                                  style={{ background: "#FFFBEB", border: "1px solid #FDE68A", borderRadius: 10, padding: "13px 15px" }}
                                >
                                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                                    <span className="glow-pulse" style={{ width: 8, height: 8, borderRadius: "50%", background: "#D97706", display: "inline-block" }} />
                                    <span style={{ color: "#92400E", fontSize: 13, fontWeight: 700 }}>{t("certPending")}</span>
                                  </div>
                                  <p style={{ color: "#92400E", fontSize: 12, lineHeight: 1.55, marginBottom: 10 }}>
                                    {t("certPendingMsg")}
                                  </p>
                                  <div style={{ fontSize: 11, color: "#A16207", marginBottom: 10, wordBreak: "break-all" }}>
                                    {extCert.file_name}
                                  </div>
                                  <button
                                    onClick={withdrawSubmission}
                                    style={{ background: "transparent", border: "1px solid #FDE68A", borderRadius: 7, color: "#92400E", fontSize: 12, fontWeight: 600, padding: "6px 14px", cursor: "pointer", fontFamily: "inherit" }}
                                  >
                                    {t("replaceSubmission")}
                                  </button>
                                </motion.div>
                              ) : extCert?.status === "rejected" ? (
                                <motion.div
                                  key="rejected"
                                  initial={{ opacity: 0, y: 6 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  exit={{ opacity: 0 }}
                                  style={{ background: "#FEF2F2", border: "1px solid #FECACA", borderRadius: 10, padding: "13px 15px" }}
                                >
                                  <div style={{ color: "#DC2626", fontSize: 13, fontWeight: 700, marginBottom: 6 }}>{t("certRejected")}</div>
                                  <p style={{ color: "#B91C1C", fontSize: 12, lineHeight: 1.55, marginBottom: 10 }}>
                                    {extCert.note || t("certRejectedMsg")}
                                  </p>
                                  <button
                                    onClick={withdrawSubmission}
                                    className="btn-primary"
                                    style={{ padding: "7px 16px", fontSize: 12 }}
                                  >
                                    {t("replaceSubmission")}
                                  </button>
                                </motion.div>
                              ) : (
                                <motion.div key="upload" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                                  <div style={{ fontSize: 12.5, fontWeight: 700, color: "#0F172A", marginBottom: 6 }}>
                                    {t("uploadCertificate")}
                                  </div>
                                  <p style={{ color: "#64748B", fontSize: 12, lineHeight: 1.55, marginBottom: 12 }}>
                                    {t("uploadCertHint")}
                                  </p>

                                  <label
                                    style={{
                                      display: "flex",
                                      alignItems: "center",
                                      justifyContent: "center",
                                      gap: 8,
                                      padding: "14px 12px",
                                      border: `1.5px dashed ${certFile ? meta.color : "#CBD5E1"}`,
                                      borderRadius: 10,
                                      background: certFile ? `${meta.color}0D` : "#F8FAFC",
                                      cursor: "pointer",
                                      fontSize: 12,
                                      color: certFile ? meta.color : "#64748B",
                                      textAlign: "center",
                                      marginBottom: 12,
                                      transition: "all 0.2s ease",
                                      wordBreak: "break-all",
                                    }}
                                  >
                                    <svg width="15" height="15" viewBox="0 0 15 15" fill="none" style={{ flexShrink: 0 }}>
                                      <path d="M7.5 10V2.5M4.5 5.5l3-3 3 3M2.5 12.5h10" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                    {certFile ? certFile.name : t("chooseCertFile")}
                                    <input
                                      type="file"
                                      accept=".pdf,image/*"
                                      style={{ display: "none" }}
                                      onChange={(e) => setCertFile(e.target.files?.[0] || null)}
                                    />
                                  </label>

                                  <motion.button
                                    className="btn-primary"
                                    whileHover={certFile ? { scale: 1.02 } : {}}
                                    whileTap={certFile ? { scale: 0.97 } : {}}
                                    disabled={!certFile || uploadingCert}
                                    onClick={uploadExternalCert}
                                    style={{ width: "100%", padding: "11px" }}
                                  >
                                    {uploadingCert ? t("uploading") : t("submitForReview")}
                                  </motion.button>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        ) : quizUnlocked && hasQuiz ? (
                          <>
                            <p style={{ color: "#64748B", fontSize: 13, lineHeight: 1.6, marginBottom: 14 }}>
                              {t("quizIntro")}
                            </p>
                            <motion.button
                              className="btn-primary"
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.97 }}
                              onClick={() => setActiveTab("quiz")}
                              style={{ width: "100%", padding: "12px" }}
                            >
                              {t("exitQuiz")} →
                            </motion.button>
                          </>
                        ) : (
                          <>
                            <div style={{ display: "flex", alignItems: "center", gap: 10, background: "#F0FDF4", border: "1px solid #86EFAC", borderRadius: 10, padding: "12px 14px", marginBottom: 16 }}>
                              <AnimatedCheckmark />
                              <span style={{ color: "#065F46", fontSize: 13, fontWeight: 500 }}>
                                {t("enrolledBanner")}
                              </span>
                            </div>
                            <p style={{ color: "#64748B", fontSize: 13, lineHeight: 1.6, marginBottom: 16 }}>
                              {t("enrolledDesc")}
                            </p>
                            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}>
                              <Link href="/my-courses" className="btn-primary" style={{ display: "block", textAlign: "center" }}>
                                {t("goToMyCourses")}
                              </Link>
                            </motion.div>
                          </>
                        )}
                      </motion.div>
                    ) : (
                      <motion.div key="not-enrolled" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                        <p style={{ color: "#64748B", fontSize: 13, lineHeight: 1.6, marginBottom: 20 }}>
                          {t("enrollDesc")}
                        </p>

                        <motion.button
                          className="btn-primary"
                          onClick={enroll}
                          disabled={enrolling}
                          whileHover={enrolling ? {} : { scale: 1.02 }}
                          whileTap={enrolling ? {} : { scale: 0.97 }}
                          style={{ width: "100%", padding: "12px", textAlign: "center", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}
                        >
                          {enrolling ? (
                            <>
                              <span style={{ width: 14, height: 14, border: "2px solid rgba(255,255,255,0.4)", borderTopColor: "#fff", borderRadius: "50%", display: "inline-block", animation: "spin 0.75s linear infinite" }} />
                              {t("processing")}
                            </>
                          ) : t("enrollNow")}
                        </motion.button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                )}

                <div style={{ marginTop: 20, paddingTop: 16, borderTop: "1px solid #F1F5F9" }}>
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {[t("fullAccess"), t("certificateOnCompletion"), t("lifetimeAccess")].map((txt) => (
                      <div key={txt} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                          <circle cx="7" cy="7" r="6" fill="#059669" opacity="0.15" />
                          <path d="M4 7.5l2 2 4-4" stroke="#059669" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        <span style={{ fontSize: 12, color: "#64748B" }}>{txt}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </DashboardLayout>
  );
}
