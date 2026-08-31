"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/DashboardLayout";
import { useToast } from "@/components/ui/ToastProvider";
import { useLang, CATEGORY_META } from "@/lib/i18n";
import { courseCoverUrl } from "@/lib/coverUrl";

const MATERIAL_TYPES = ["video", "ppt", "doc", "pdf", "link", "image", "other"];
/* Split a free-text list into clean, unique email addresses */
function parseEmails(text) {
  return [...new Set(
    (text || "")
      .split(/[\s,;]+/)
      .map((e) => e.trim().toLowerCase())
      .filter((e) => e.includes("@") && e.length > 3)
  )];
}

const EMPTY_QUESTION = {
  question_en: "",
  question_ar: "",
  options: [{ en: "", ar: "" }, { en: "", ar: "" }, { en: "", ar: "" }, { en: "", ar: "" }],
  correct_index: 0,
};

/* ════════════════════════════════════════════════════════════
   Quiz builder (per course, inside the expanded card)
   ════════════════════════════════════════════════════════════ */
function QuizBuilder({ courseId, questions, reload, toast, t, lang }) {
  const [form, setForm] = useState(EMPTY_QUESTION);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  const setOption = (i, field, value) => {
    const options = form.options.map((o, oi) => (oi === i ? { ...o, [field]: value } : o));
    setForm({ ...form, options });
  };

  const addQuestion = async () => {
    if (!form.question_en.trim() || form.options.some((o) => !o.en.trim())) {
      toast(t("answerAll"), "error");
      return;
    }
    setSaving(true);
    const { error } = await supabase.from("quiz_questions").insert({
      course_id: courseId,
      question_en: form.question_en.trim(),
      question_ar: form.question_ar.trim() || null,
      options: form.options.map((o) => ({ en: o.en.trim(), ar: o.ar.trim() || o.en.trim() })),
      correct_index: form.correct_index,
      sort_order: questions.length,
    });
    if (error) toast("Failed: " + error.message, "error");
    else {
      toast(t("emailAdded").replace("Email", "Question"), "success");
      setForm(EMPTY_QUESTION);
      setShowForm(false);
      reload();
    }
    setSaving(false);
  };

  const deleteQuestion = async (qid) => {
    await supabase.from("quiz_questions").delete().eq("id", qid);
    reload();
  };

  return (
    <div style={{ marginTop: 16 }}>
      <div style={{ fontSize: 12, fontWeight: 700, color: "#475569", textTransform: "uppercase", letterSpacing: 0.6, marginBottom: 10 }}>
        {t("quizBuilder")} ({questions.length})
      </div>

      {questions.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 12 }}>
          {questions.map((q, i) => (
            <div key={q.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 12px", background: "#F8FAFC", border: "1px solid #E5E7EB", borderRadius: 8 }}>
              <span style={{ fontSize: 12, color: "#0F172A", flex: 1 }}>
                {i + 1}. {q.question_en}
                <span style={{ color: "#059669", fontSize: 11, marginInlineStart: 8 }}>
                  ✓ {q.options?.[q.correct_index]?.en}
                </span>
              </span>
              <button onClick={() => deleteQuestion(q.id)} style={{ background: "transparent", border: "none", cursor: "pointer", color: "#DC2626", padding: 4 }} title="Delete">
                <svg width="13" height="13" viewBox="0 0 14 14" fill="none"><path d="M2.5 3.5h9M5.5 3V2a.5.5 0 01.5-.5h2a.5.5 0 01.5.5v1M11 3.5v8a1 1 0 01-1 1H4a1 1 0 01-1-1v-8" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" /></svg>
              </button>
            </div>
          ))}
        </div>
      )}

      {!showForm ? (
        <button className="btn-secondary" style={{ padding: "7px 16px", fontSize: 12 }} onClick={() => setShowForm(true)}>
          + {t("addQuestion")}
        </button>
      ) : (
        <div style={{ background: "#F8FAFC", border: "1px dashed #CBD5E1", borderRadius: 10, padding: 14 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 8 }}>
            <input className="form-input" placeholder={t("questionEn")} value={form.question_en} onChange={(e) => setForm({ ...form, question_en: e.target.value })} />
            <input className="form-input" dir="rtl" placeholder={t("questionAr")} value={form.question_ar} onChange={(e) => setForm({ ...form, question_ar: e.target.value })} />
          </div>
          {form.options.map((o, i) => (
            <div key={i} style={{ display: "flex", gap: 8, marginBottom: 6, alignItems: "center" }}>
              <input
                type="radio"
                name={`correct-${courseId}`}
                checked={form.correct_index === i}
                onChange={() => setForm({ ...form, correct_index: i })}
                title={t("correctAnswer")}
                style={{ accentColor: "#059669", flexShrink: 0 }}
              />
              <input className="form-input" style={{ padding: "7px 10px", fontSize: 12 }} placeholder={`${t("option")} ${i + 1} (EN)`} value={o.en} onChange={(e) => setOption(i, "en", e.target.value)} />
              <input className="form-input" dir="rtl" style={{ padding: "7px 10px", fontSize: 12 }} placeholder={`${t("option")} ${i + 1} (AR)`} value={o.ar} onChange={(e) => setOption(i, "ar", e.target.value)} />
            </div>
          ))}
          <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
            <button className="btn-primary" style={{ padding: "7px 18px", fontSize: 12 }} disabled={saving} onClick={addQuestion}>
              {saving ? "…" : t("add")}
            </button>
            <button className="btn-secondary" style={{ padding: "7px 14px", fontSize: 12 }} onClick={() => setShowForm(false)}>✕</button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   Course editor — title, description, category, type, cover
   ════════════════════════════════════════════════════════════ */
function CourseEditor({ course, categories, reload, toast, t, lang }) {
  const [f, setF] = useState({
    title: course.title || "",
    title_ar: course.title_ar || "",
    description: course.description || "",
    description_ar: course.description_ar || "",
    category_id: course.category_id || "",
    is_external: !!course.is_external,
    external_url: course.external_url || "",
    cover_url: course.cover_url || "",
    requires_certificate_upload: !!course.requires_certificate_upload,
  });
  const [coverFile, setCoverFile] = useState(null);
  const [saving, setSaving] = useState(false);

  const existingCover = courseCoverUrl(course);
  const previewCover = coverFile ? URL.createObjectURL(coverFile) : (f.cover_url || existingCover);

  const save = async () => {
    if (!f.title.trim()) { toast("Title is required.", "error"); return; }
    setSaving(true);

    let cover_path = course.cover_path;

    // Upload a new cover if one was chosen
    if (coverFile) {
      if (coverFile.size > 5 * 1024 * 1024) {
        toast(t("fileTooLarge"), "error");
        setSaving(false);
        return;
      }
      const safe = coverFile.name.replace(/[^a-zA-Z0-9._-]+/g, "_");
      const path = `covers/${course.id}/${Date.now()}_${safe}`;
      const { error: upErr } = await supabase.storage
        .from("course-materials")
        .upload(path, coverFile, { upsert: false });
      if (upErr) {
        toast("Upload failed: " + upErr.message, "error");
        setSaving(false);
        return;
      }
      // Clean up the previous file
      if (course.cover_path) {
        await supabase.storage.from("course-materials").remove([course.cover_path]);
      }
      cover_path = path;
    }

    const { error } = await supabase.from("courses").update({
      title: f.title.trim(),
      title_ar: f.title_ar.trim() || null,
      description: f.description.trim() || null,
      description_ar: f.description_ar.trim() || null,
      category_id: f.category_id || null,
      is_external: f.is_external,
      external_url: f.is_external ? (f.external_url.trim() || null) : null,
      requires_certificate_upload: f.requires_certificate_upload,
      cover_path,
      cover_url: coverFile ? null : (f.cover_url.trim() || null),
    }).eq("id", course.id);

    if (error) toast("Failed: " + error.message, "error");
    else { toast(t("courseUpdated"), "success"); setCoverFile(null); }
    setSaving(false);
    reload();
  };

  const removeCover = async () => {
    if (course.cover_path) {
      await supabase.storage.from("course-materials").remove([course.cover_path]);
    }
    await supabase.from("courses").update({ cover_path: null, cover_url: null }).eq("id", course.id);
    setF({ ...f, cover_url: "" });
    setCoverFile(null);
    toast(t("coverUpdated"), "info");
    reload();
  };

  return (
    <div style={{ background: "#ffffff", border: "1px solid #E5E7EB", borderRadius: 10, padding: 16, marginBottom: 16 }}>
      <div style={{ fontSize: 12, fontWeight: 700, color: "#475569", textTransform: "uppercase", letterSpacing: 0.6, marginBottom: 12 }}>
        {t("editCourse")}
      </div>

      {/* Cover image */}
      <div style={{ marginBottom: 14 }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: "#374151", marginBottom: 6 }}>{t("coverImage")}</div>

        {previewCover && (
          <div style={{ position: "relative", marginBottom: 10, borderRadius: 10, overflow: "hidden", border: "1px solid #E5E7EB", maxWidth: 420 }}>
            <img
              src={previewCover}
              alt=""
              style={{ width: "100%", aspectRatio: "2 / 1", objectFit: "cover", display: "block", background: "#F1F5F9" }}
            />
            <button
              onClick={removeCover}
              style={{
                position: "absolute", top: 8, insetInlineEnd: 8,
                background: "rgba(15,23,42,0.78)", color: "#fff", border: "none",
                borderRadius: 7, padding: "5px 12px", fontSize: 11, fontWeight: 600,
                cursor: "pointer", fontFamily: "inherit", backdropFilter: "blur(4px)",
              }}
            >
              {t("removeCover")}
            </button>
          </div>
        )}

        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <label style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "9px 16px", background: "#F8FAFC", border: "1px solid #CBD5E1", borderRadius: 8, fontSize: 13, color: "#374151", cursor: "pointer" }}>
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
              <rect x="2" y="3" width="12" height="10" rx="1.6" stroke="#1E4ED8" strokeWidth="1.3" />
              <circle cx="5.8" cy="6.4" r="1.1" fill="#1E4ED8" />
              <path d="M2.6 11.4l3.3-3 2.3 2.1 2.3-2.3 3.1 3" stroke="#1E4ED8" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {coverFile ? coverFile.name.slice(0, 26) : t("uploadCover")}
            <input
              type="file"
              accept="image/*"
              style={{ display: "none" }}
              onChange={(e) => setCoverFile(e.target.files?.[0] || null)}
            />
          </label>
          <input
            className="form-input"
            style={{ flex: 1, minWidth: 200 }}
            placeholder={t("orCoverUrl")}
            value={f.cover_url}
            onChange={(e) => setF({ ...f, cover_url: e.target.value })}
          />
        </div>
        <div style={{ fontSize: 11, color: "#94A3B8", marginTop: 6 }}>{t("coverHint")}</div>
      </div>

      {/* Titles & descriptions */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 10 }}>
        <input className="form-input" placeholder={t("courseTitleEn")} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} />
        <input className="form-input" dir="rtl" placeholder={t("courseTitleAr")} value={f.title_ar} onChange={(e) => setF({ ...f, title_ar: e.target.value })} />
        <textarea className="form-input" style={{ minHeight: 66, resize: "vertical" }} placeholder={t("courseDescEn")} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} />
        <textarea className="form-input" dir="rtl" style={{ minHeight: 66, resize: "vertical" }} placeholder={t("courseDescAr")} value={f.description_ar} onChange={(e) => setF({ ...f, description_ar: e.target.value })} />
      </div>

      {/* Category */}
      <select className="form-input" style={{ maxWidth: 260, marginBottom: 12 }} value={f.category_id} onChange={(e) => setF({ ...f, category_id: e.target.value })}>
        <option value="">{t("category")}…</option>
        {categories.map((c) => (
          <option key={c.id} value={c.id}>{lang === "ar" ? c.name_ar : c.name_en}</option>
        ))}
      </select>

      {/* Internal / External */}
      <div style={{ background: f.is_external ? "#FFFBEB" : "#F8FAFC", border: `1px solid ${f.is_external ? "#FDE68A" : "#E5E7EB"}`, borderRadius: 10, padding: "12px 14px", marginBottom: 12, transition: "all 0.2s ease" }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: "#475569", textTransform: "uppercase", letterSpacing: 0.6, marginBottom: 9 }}>
          {t("courseType")}
        </div>
        <div style={{ display: "flex", gap: 18, flexWrap: "wrap", marginBottom: f.is_external ? 10 : 0 }}>
          <label style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 13, color: "#374151", cursor: "pointer" }}>
            <input type="radio" name={`type-${course.id}`} checked={!f.is_external} onChange={() => setF({ ...f, is_external: false })} style={{ accentColor: "#1E4ED8" }} />
            {t("internal")}
          </label>
          <label style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 13, color: "#92400E", cursor: "pointer", fontWeight: f.is_external ? 600 : 400 }}>
            <input type="radio" name={`type-${course.id}`} checked={f.is_external} onChange={() => setF({ ...f, is_external: true })} style={{ accentColor: "#D97706" }} />
            {t("external")}
          </label>
        </div>
        {f.is_external && (
          <input
            className="form-input"
            placeholder={`${t("externalUrlLabel")} — https://dub.ai/en/omp/`}
            value={f.external_url}
            onChange={(e) => setF({ ...f, external_url: e.target.value })}
          />
        )}
      </div>

      {/* Completion method — independent of internal/external */}
      <div style={{
        background: f.requires_certificate_upload ? "#F5F3FF" : "#F8FAFC",
        border: `1px solid ${f.requires_certificate_upload ? "#DDD6FE" : "#E5E7EB"}`,
        borderRadius: 10,
        padding: "12px 14px",
        marginBottom: 14,
        transition: "all 0.2s ease",
      }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: "#475569", textTransform: "uppercase", letterSpacing: 0.6, marginBottom: 9 }}>
          {t("completionMethod")}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <label style={{ display: "flex", alignItems: "flex-start", gap: 8, fontSize: 13, color: "#374151", cursor: "pointer" }}>
            <input
              type="radio"
              name={`complete-${course.id}`}
              checked={!f.requires_certificate_upload}
              onChange={() => setF({ ...f, requires_certificate_upload: false })}
              style={{ accentColor: "#1E4ED8", marginTop: 2 }}
            />
            {t("completeByMaterials")}
          </label>
          <label style={{ display: "flex", alignItems: "flex-start", gap: 8, fontSize: 13, color: f.requires_certificate_upload ? "#6D28D9" : "#374151", cursor: "pointer", fontWeight: f.requires_certificate_upload ? 600 : 400 }}>
            <input
              type="radio"
              name={`complete-${course.id}`}
              checked={f.requires_certificate_upload}
              onChange={() => setF({ ...f, requires_certificate_upload: true })}
              style={{ accentColor: "#7C3AED", marginTop: 2 }}
            />
            {t("completeByCertificate")}
          </label>
        </div>
      </div>

      <button className="btn-primary" style={{ padding: "8px 20px", fontSize: 13 }} disabled={saving} onClick={save}>
        {saving ? "…" : t("saveChanges")}
      </button>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   Assignment editor (per existing course)
   ════════════════════════════════════════════════════════════ */
function AssignmentEditor({ course, assigned, reload, toast, t }) {
  const [toAll, setToAll] = useState(course.assign_to_all !== false);
  const [emails, setEmails] = useState(assigned.join("\n"));
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    const list = parseEmails(emails);

    const { error: cErr } = await supabase
      .from("courses")
      .update({ assign_to_all: toAll })
      .eq("id", course.id);

    // Replace the assignment list wholesale
    await supabase.from("course_assignments").delete().eq("course_id", course.id);
    let aErr = null;
    if (list.length > 0) {
      const { error } = await supabase
        .from("course_assignments")
        .insert(list.map((e) => ({ course_id: course.id, email: e })));
      aErr = error;
    }

    if (cErr || aErr) toast("Failed: " + (cErr || aErr).message, "error");
    else toast(t("assignmentSaved"), "success");
    setSaving(false);
    reload();
  };

  return (
    <div style={{ marginTop: 16, background: "#F8FAFC", border: "1px dashed #CBD5E1", borderRadius: 10, padding: 14 }}>
      <div style={{ fontSize: 12, fontWeight: 700, color: "#475569", textTransform: "uppercase", letterSpacing: 0.6, marginBottom: 10 }}>
        {t("assignment")}
      </div>

      <div style={{ display: "flex", gap: 18, marginBottom: 10, flexWrap: "wrap" }}>
        <label style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 13, color: "#374151", cursor: "pointer" }}>
          <input type="radio" name={`assign-${course.id}`} checked={toAll} onChange={() => setToAll(true)} style={{ accentColor: "#1E4ED8" }} />
          {t("assignToAll")}
        </label>
        <label style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 13, color: "#374151", cursor: "pointer" }}>
          <input type="radio" name={`assign-${course.id}`} checked={!toAll} onChange={() => setToAll(false)} style={{ accentColor: "#1E4ED8" }} />
          {t("assignSpecific")}
        </label>
      </div>

      <textarea
        className="form-input"
        style={{ minHeight: 64, resize: "vertical", fontSize: 12.5, marginBottom: 10 }}
        placeholder={t("assignedEmails")}
        value={emails}
        onChange={(e) => setEmails(e.target.value)}
      />

      <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <button className="btn-primary" style={{ padding: "7px 18px", fontSize: 12 }} disabled={saving} onClick={save}>
          {saving ? "…" : t("saveAssignment")}
        </button>
        <span style={{ fontSize: 11.5, color: "#94A3B8" }}>
          {toAll
            ? `${t("assignedTo")}: ${t("everyone")}${assigned.length ? ` + ${assigned.length}` : ""}`
            : `${t("assignedTo")}: ${parseEmails(emails).length} ${t("people")}`}
        </span>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   TAB 1 — Courses & Materials
   ════════════════════════════════════════════════════════════ */
function CoursesTab({ categories, toast, t, lang }) {
  const [courses, setCourses] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [courseDepts, setCourseDepts] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);
  const [showNew, setShowNew] = useState(false);

  const [form, setForm] = useState({
    title: "", title_ar: "", description: "", description_ar: "",
    category_id: "", is_mandatory: false, departments: "",
    is_external: false, external_url: "", assign_to_all: true, assigned_emails: "",
    requires_certificate_upload: false,
  });
  const [saving, setSaving] = useState(false);

  const [mat, setMat] = useState({ title_en: "", title_ar: "", type: "video", external_url: "" });
  const [matFile, setMatFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const load = async () => {
    const [cR, mR, dR, qR, aR] = await Promise.all([
      supabase.from("courses").select("*").order("created_at", { ascending: false }),
      supabase.from("course_materials").select("*").order("sort_order"),
      supabase.from("course_departments").select("*"),
      supabase.from("quiz_questions").select("*").order("sort_order"),
      supabase.from("course_assignments").select("*"),
    ]);
    setCourses(cR.data || []);
    setMaterials(mR.data || []);
    setCourseDepts(dR.data || []);
    setQuizzes(qR.data || []);
    setAssignments(aR.data || []);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const createCourse = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSaving(true);
    const { data, error } = await supabase.from("courses").insert({
      title: form.title.trim(),
      title_ar: form.title_ar.trim() || null,
      description: form.description.trim() || null,
      description_ar: form.description_ar.trim() || null,
      category_id: form.category_id || null,
      is_mandatory: form.is_mandatory,
      is_external: form.is_external,
      external_url: form.is_external ? (form.external_url.trim() || null) : null,
      requires_certificate_upload: form.requires_certificate_upload,
      assign_to_all: form.assign_to_all,
    }).select().single();

    if (error) {
      toast("Failed to create course: " + error.message, "error");
    } else {
      const depts = form.departments.split(",").map((d) => d.trim()).filter(Boolean);
      if (depts.length > 0) {
        await supabase.from("course_departments").insert(depts.map((d) => ({ course_id: data.id, department: d })));
      }
      const emails = parseEmails(form.assigned_emails);
      if (emails.length > 0) {
        await supabase.from("course_assignments").insert(emails.map((e) => ({ course_id: data.id, email: e })));
      }
      toast("Course created.", "success");
      setForm({
        title: "", title_ar: "", description: "", description_ar: "",
        category_id: "", is_mandatory: false, departments: "",
        is_external: false, external_url: "", assign_to_all: true, assigned_emails: "",
        requires_certificate_upload: false,
      });
      setShowNew(false);
      load();
    }
    setSaving(false);
  };

  const toggleMandatory = async (course) => {
    const { error } = await supabase.from("courses").update({ is_mandatory: !course.is_mandatory }).eq("id", course.id);
    if (error) toast("Failed: " + error.message, "error");
    else load();
  };

  const deleteCourse = async (course) => {
    if (!window.confirm(`${t("deleteCourseConfirm")}\n\n"${course.title}"`)) return;
    // Best-effort: clear uploaded files for this course
    try {
      const { data: files } = await supabase.storage.from("course-materials").list(course.id);
      if (files?.length) {
        await supabase.storage.from("course-materials").remove(files.map((f) => `${course.id}/${f.name}`));
      }
    } catch {}
    const { error } = await supabase.from("courses").delete().eq("id", course.id);
    if (error) toast("Failed: " + error.message, "error");
    else { toast(t("courseDeleted"), "info"); setExpanded(null); load(); }
  };

  const addMaterial = async (courseId) => {
    if (!mat.title_en.trim()) { toast("Material title is required.", "error"); return; }
    if (!matFile && !mat.external_url.trim()) { toast("Choose a file or paste a URL.", "error"); return; }
    setUploading(true);

    let storage_path = null;
    if (matFile) {
      const safe = matFile.name.replace(/[^a-zA-Z0-9._-]+/g, "_");
      storage_path = `${courseId}/${Date.now()}_${safe}`;
      const { error: upErr } = await supabase.storage.from("course-materials").upload(storage_path, matFile, { upsert: false });
      if (upErr) { toast("Upload failed: " + upErr.message, "error"); setUploading(false); return; }
    }

    const { error } = await supabase.from("course_materials").insert({
      course_id: courseId,
      title_en: mat.title_en.trim(),
      title_ar: mat.title_ar.trim() || null,
      type: mat.type,
      storage_path,
      external_url: mat.external_url.trim() || null,
      sort_order: materials.filter((m) => m.course_id === courseId).length,
    });

    if (error) toast("Failed to save material: " + error.message, "error");
    else {
      toast("Material added.", "success");
      setMat({ title_en: "", title_ar: "", type: "video", external_url: "" });
      setMatFile(null);
      load();
    }
    setUploading(false);
  };

  const deleteMaterial = async (m) => {
    if (m.storage_path) await supabase.storage.from("course-materials").remove([m.storage_path]);
    await supabase.from("course_materials").delete().eq("id", m.id);
    toast("Material removed.", "info");
    load();
  };

  const inputStyle = { marginBottom: 10 };
  const catById = Object.fromEntries(categories.map((c) => [c.id, c]));

  if (loading) return <div style={{ padding: 40, textAlign: "center" }}><div className="spinner" style={{ margin: "0 auto" }} /></div>;

  return (
    <div>
      {/* New course */}
      <div style={{ marginBottom: 20 }}>
        {!showNew ? (
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} className="btn-primary" onClick={() => setShowNew(true)} style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 2v10M2 7h10" stroke="white" strokeWidth="1.6" strokeLinecap="round" /></svg>
            {t("newCourse")}
          </motion.button>
        ) : (
          <motion.form
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            onSubmit={createCourse}
            style={{ background: "#ffffff", border: "1px solid #E5E7EB", borderRadius: 12, padding: 22 }}
          >
            <h3 style={{ fontSize: 14, fontWeight: 700, color: "#0F172A", marginBottom: 16 }}>{t("newCourse")}</h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <input className="form-input" style={inputStyle} placeholder={t("courseTitleEn")} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
              <input className="form-input" style={inputStyle} dir="rtl" placeholder={t("courseTitleAr")} value={form.title_ar} onChange={(e) => setForm({ ...form, title_ar: e.target.value })} />
              <textarea className="form-input" style={{ ...inputStyle, minHeight: 70, resize: "vertical" }} placeholder={t("courseDescEn")} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              <textarea className="form-input" style={{ ...inputStyle, minHeight: 70, resize: "vertical" }} dir="rtl" placeholder={t("courseDescAr")} value={form.description_ar} onChange={(e) => setForm({ ...form, description_ar: e.target.value })} />
            </div>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center", marginBottom: 14 }}>
              <select className="form-input" style={{ width: 240 }} value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })}>
                <option value="">{t("category")}…</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{lang === "ar" ? c.name_ar : c.name_en}</option>
                ))}
              </select>
              <input className="form-input" style={{ flex: 1, minWidth: 220 }} placeholder={t("departments")} value={form.departments} onChange={(e) => setForm({ ...form, departments: e.target.value })} />
              <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "#374151", cursor: "pointer", whiteSpace: "nowrap" }}>
                <input type="checkbox" checked={form.is_mandatory} onChange={(e) => setForm({ ...form, is_mandatory: e.target.checked })} style={{ width: 15, height: 15, accentColor: "#DC2626" }} />
                {t("mandatory")}
              </label>
              <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "#6D28D9", cursor: "pointer", whiteSpace: "nowrap" }}>
                <input type="checkbox" checked={form.requires_certificate_upload} onChange={(e) => setForm({ ...form, requires_certificate_upload: e.target.checked })} style={{ width: 15, height: 15, accentColor: "#7C3AED" }} />
                {t("requiresCert")}
              </label>
            </div>

            {/* External course */}
            <div style={{ background: "#FFFBEB", border: "1px solid #FDE68A", borderRadius: 10, padding: "12px 14px", marginBottom: 14 }}>
              <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "#92400E", cursor: "pointer", fontWeight: 600 }}>
                <input type="checkbox" checked={form.is_external} onChange={(e) => setForm({ ...form, is_external: e.target.checked })} style={{ width: 15, height: 15, accentColor: "#D97706" }} />
                {t("externalCourse")}
              </label>
              {form.is_external && (
                <>
                  <p style={{ fontSize: 11.5, color: "#A16207", margin: "8px 0 10px", lineHeight: 1.5 }}>
                    {t("externalIntro")}
                  </p>
                  <input
                    className="form-input"
                    placeholder="https://www.onemillionprompters.ae/"
                    value={form.external_url}
                    onChange={(e) => setForm({ ...form, external_url: e.target.value })}
                  />
                </>
              )}
            </div>

            {/* Assignment */}
            <div style={{ background: "#F8FAFC", border: "1px solid #E5E7EB", borderRadius: 10, padding: "12px 14px", marginBottom: 14 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: "#475569", textTransform: "uppercase", letterSpacing: 0.6, marginBottom: 10 }}>
                {t("assignment")}
              </div>
              <div style={{ display: "flex", gap: 18, marginBottom: 10, flexWrap: "wrap" }}>
                <label style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 13, color: "#374151", cursor: "pointer" }}>
                  <input type="radio" checked={form.assign_to_all} onChange={() => setForm({ ...form, assign_to_all: true })} style={{ accentColor: "#1E4ED8" }} />
                  {t("assignToAll")}
                </label>
                <label style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 13, color: "#374151", cursor: "pointer" }}>
                  <input type="radio" checked={!form.assign_to_all} onChange={() => setForm({ ...form, assign_to_all: false })} style={{ accentColor: "#1E4ED8" }} />
                  {t("assignSpecific")}
                </label>
              </div>
              <textarea
                className="form-input"
                style={{ minHeight: 60, resize: "vertical", fontSize: 12.5 }}
                placeholder={t("assignedEmails")}
                value={form.assigned_emails}
                onChange={(e) => setForm({ ...form, assigned_emails: e.target.value })}
              />
            </div>

            <div style={{ display: "flex", gap: 10 }}>
              <button type="submit" className="btn-primary" disabled={saving}>{saving ? "…" : t("createCourse")}</button>
              <button type="button" className="btn-secondary" onClick={() => setShowNew(false)}>✕</button>
            </div>
          </motion.form>
        )}
      </div>

      {/* Course list */}
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {courses.map((c) => {
          const cat = catById[c.category_id];
          const meta = CATEGORY_META[cat?.slug] || { color: "#1E4ED8" };
          const courseMats = materials.filter((m) => m.course_id === c.id);
          const courseQuiz = quizzes.filter((q) => q.course_id === c.id);
          const depts = courseDepts.filter((d) => d.course_id === c.id).map((d) => d.department);
          const courseAssigned = assignments.filter((a) => a.course_id === c.id).map((a) => a.email);
          const isOpen = expanded === c.id;

          return (
            <div key={c.id} style={{ background: "#ffffff", border: "1px solid #E5E7EB", borderRadius: 12, overflow: "hidden" }}>
              {/* Header row */}
              <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "16px 20px" }}>
                <div
                  onClick={() => setExpanded(isOpen ? null : c.id)}
                  style={{ display: "flex", alignItems: "center", gap: 12, flex: 1, minWidth: 0, cursor: "pointer" }}
                >
                  <div style={{ width: 8, height: 36, borderRadius: 4, background: meta.color, flexShrink: 0 }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 14, fontWeight: 600, color: "#0F172A", display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                      {c.title}
                      {c.is_external && (
                        <span style={{ fontSize: 10, fontWeight: 700, color: "#B45309", background: "#FFFBEB", border: "1px solid #FDE68A", padding: "1px 8px", borderRadius: 10, textTransform: "uppercase" }}>
                          {t("external")}
                        </span>
                      )}
                      {c.requires_certificate_upload && (
                        <span style={{ fontSize: 10, fontWeight: 700, color: "#6D28D9", background: "#F5F3FF", border: "1px solid #DDD6FE", padding: "1px 8px", borderRadius: 10, textTransform: "uppercase" }}>
                          {t("certTag")}
                        </span>
                      )}
                      {c.assign_to_all === false && (
                        <span style={{ fontSize: 10, fontWeight: 700, color: "#4338CA", background: "#EEF2FF", border: "1px solid #C7D2FE", padding: "1px 8px", borderRadius: 10, textTransform: "uppercase" }}>
                          {courseAssigned.length} {t("people")}
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: 12, color: "#94A3B8", marginTop: 2, display: "flex", gap: 10, flexWrap: "wrap" }}>
                      {cat && <span style={{ color: meta.color, fontWeight: 500 }}>{lang === "ar" ? cat.name_ar : cat.name_en}</span>}
                      <span>{courseMats.length} {t("materials").toLowerCase()}</span>
                      <span>{courseQuiz.length} quiz</span>
                      {depts.length > 0 && <span>{t("department")}: {depts.join(", ")}</span>}
                    </div>
                  </div>
                </div>

                {/* Mandatory toggle */}
                <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: c.is_mandatory ? "#DC2626" : "#64748B", cursor: "pointer", whiteSpace: "nowrap", fontWeight: 600 }}>
                  <input
                    type="checkbox"
                    checked={!!c.is_mandatory}
                    onChange={() => toggleMandatory(c)}
                    style={{ width: 14, height: 14, accentColor: "#DC2626" }}
                  />
                  {t("mandatory")}
                </label>

                {/* Delete */}
                <button
                  onClick={() => deleteCourse(c)}
                  title={t("deleteCourse")}
                  style={{ background: "#FEF2F2", border: "1px solid #FECACA", borderRadius: 7, cursor: "pointer", color: "#DC2626", padding: "6px 10px", display: "flex", alignItems: "center", flexShrink: 0 }}
                >
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2.5 3.5h9M5.5 3V2a.5.5 0 01.5-.5h2a.5.5 0 01.5.5v1M11 3.5v8a1 1 0 01-1 1H4a1 1 0 01-1-1v-8" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" /></svg>
                </button>

                <svg
                  onClick={() => setExpanded(isOpen ? null : c.id)}
                  width="14" height="14" viewBox="0 0 14 14" fill="none"
                  style={{ transform: isOpen ? "rotate(180deg)" : "none", transition: "transform 0.2s ease", flexShrink: 0, cursor: "pointer" }}
                >
                  <path d="M3 5l4 4 4-4" stroke="#64748B" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>

              {/* Expanded */}
              <AnimatePresence>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    style={{ overflow: "hidden", borderTop: "1px solid #F1F5F9" }}
                  >
                    <div style={{ padding: "16px 20px" }}>
                      {/* Course editor: cover, titles, category, internal/external */}
                      <CourseEditor course={c} categories={categories} reload={load} toast={toast} t={t} lang={lang} />

                      {/* Materials */}
                      {courseMats.length > 0 && (
                        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 16 }}>
                          {courseMats.map((m) => (
                            <div key={m.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 14px", background: "#F8FAFC", border: "1px solid #E5E7EB", borderRadius: 8 }}>
                              <span style={{ fontSize: 10, fontWeight: 700, color: "#1E4ED8", background: "#EFF6FF", padding: "2px 8px", borderRadius: 4, textTransform: "uppercase", flexShrink: 0 }}>{m.type}</span>
                              <span style={{ fontSize: 13, color: "#0F172A", flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{m.title_en}</span>
                              <button onClick={() => deleteMaterial(m)} style={{ background: "transparent", border: "none", cursor: "pointer", color: "#DC2626", fontSize: 12, padding: 4 }} title="Delete">
                                <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2.5 3.5h9M5.5 3V2a.5.5 0 01.5-.5h2a.5.5 0 01.5.5v1M11 3.5v8a1 1 0 01-1 1H4a1 1 0 01-1-1v-8" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" /></svg>
                              </button>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Add material */}
                      <div style={{ background: "#F8FAFC", border: "1px dashed #CBD5E1", borderRadius: 10, padding: 16 }}>
                        <div style={{ fontSize: 12, fontWeight: 700, color: "#475569", textTransform: "uppercase", letterSpacing: 0.6, marginBottom: 12 }}>
                          {t("uploadMaterial")}
                        </div>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 130px", gap: 10, marginBottom: 10 }}>
                          <input className="form-input" placeholder={`${t("materialTitle")} (EN)`} value={mat.title_en} onChange={(e) => setMat({ ...mat, title_en: e.target.value })} />
                          <input className="form-input" dir="rtl" placeholder={`${t("materialTitle")} (AR)`} value={mat.title_ar} onChange={(e) => setMat({ ...mat, title_ar: e.target.value })} />
                          <select className="form-input" value={mat.type} onChange={(e) => setMat({ ...mat, type: e.target.value })}>
                            {MATERIAL_TYPES.map((tp) => <option key={tp} value={tp}>{tp.toUpperCase()}</option>)}
                          </select>
                        </div>
                        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                          <label style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "9px 16px", background: "#ffffff", border: "1px solid #CBD5E1", borderRadius: 8, fontSize: 13, color: "#374151", cursor: "pointer" }}>
                            <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 9.5V2M4 5l3-3 3 3M2.5 12h9" stroke="#1E4ED8" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
                            {matFile ? matFile.name.slice(0, 28) : t("chooseFile")}
                            <input type="file" style={{ display: "none" }} onChange={(e) => setMatFile(e.target.files?.[0] || null)} />
                          </label>
                          <input className="form-input" style={{ flex: 1, minWidth: 200 }} placeholder={t("orExternalUrl")} value={mat.external_url} onChange={(e) => setMat({ ...mat, external_url: e.target.value })} />
                          <button className="btn-primary" disabled={uploading} onClick={() => addMaterial(c.id)}>
                            {uploading ? t("uploading") : t("add")}
                          </button>
                        </div>
                      </div>

                      {/* Quiz builder */}
                      <QuizBuilder courseId={c.id} questions={courseQuiz} reload={load} toast={toast} t={t} lang={lang} />

                      {/* Assignment */}
                      <AssignmentEditor course={c} assigned={courseAssigned} reload={load} toast={toast} t={t} />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   TAB 2 — Users, Logins & Roster
   ════════════════════════════════════════════════════════════ */
function UsersTab({ toast, t, currentUserId }) {
  const [rows, setRows] = useState([]);
  const [roster, setRoster] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editDept, setEditDept] = useState({});
  const [newEmail, setNewEmail] = useState("");

  const load = async () => {
    const [profR, loginR, rosterR] = await Promise.all([
      supabase.from("profiles").select("*").order("created_at"),
      supabase.from("login_events").select("user_id, logged_in_at").order("logged_in_at", { ascending: false }),
      supabase.from("allowed_emails").select("*").order("email"),
    ]);
    const byUser = {};
    for (const l of loginR.data || []) {
      if (!byUser[l.user_id]) byUser[l.user_id] = { count: 0, last: l.logged_in_at };
      byUser[l.user_id].count += 1;
    }
    setRows((profR.data || []).map((p) => ({
      ...p,
      loginCount: byUser[p.id]?.count || 0,
      lastLogin: byUser[p.id]?.last || null,
    })));
    setRoster(rosterR.data || []);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const saveDept = async (p) => {
    const dept = (editDept[p.id] ?? p.department ?? "").trim();
    const { error } = await supabase.from("profiles").update({ department: dept || null }).eq("id", p.id);
    if (error) toast("Failed: " + error.message, "error");
    else { toast("Saved.", "success"); load(); }
  };

  const toggleFlag = async (p, flag) => {
    const { error } = await supabase.from("profiles").update({ [flag]: !p[flag] }).eq("id", p.id);
    if (error) toast("Failed: " + error.message, "error");
    else load();
  };

  const addToRoster = async () => {
    const email = newEmail.trim().toLowerCase();
    if (!email || !email.includes("@")) return;
    const { error } = await supabase.from("allowed_emails").insert({ email });
    if (error) toast(error.code === "23505" ? "Already on the roster." : "Failed: " + error.message, "error");
    else { toast(t("emailAdded"), "success"); setNewEmail(""); load(); }
  };

  const removeFromRoster = async (email) => {
    await supabase.from("allowed_emails").delete().eq("email", email);
    toast(t("emailRemoved"), "info");
    load();
  };

  if (loading) return <div style={{ padding: 40, textAlign: "center" }}><div className="spinner" style={{ margin: "0 auto" }} /></div>;

  const th = { textAlign: "start", padding: "10px 14px", fontSize: 11, fontWeight: 700, color: "#64748B", textTransform: "uppercase", letterSpacing: 0.6, borderBottom: "1px solid #E5E7EB" };
  const td = { padding: "12px 14px", fontSize: 13, color: "#0F172A", borderBottom: "1px solid #F1F5F9" };

  const registeredEmails = new Set(rows.map((r) => (r.email || "").toLowerCase()));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Users table */}
      <div style={{ background: "#ffffff", border: "1px solid #E5E7EB", borderRadius: 12, overflow: "hidden" }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#F8FAFC" }}>
                <th style={th}>{t("user")}</th>
                <th style={th}>{t("department")}</th>
                <th style={th}>{t("lastLogin")}</th>
                <th style={th}>{t("totalLogins")}</th>
                <th style={th}>{t("adminFlag")}</th>
                <th style={th}>{t("guestFlag")}</th>
                <th style={th}></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.id}>
                  <td style={td}>
                    <div style={{ fontWeight: 500 }}>{p.email || t("guest")}</div>
                    {p.full_name && <div style={{ fontSize: 11, color: "#94A3B8" }}>{p.full_name}</div>}
                  </td>
                  <td style={td}>
                    <input
                      className="form-input"
                      style={{ padding: "6px 10px", fontSize: 12, width: 150 }}
                      placeholder={t("setDepartment")}
                      value={editDept[p.id] ?? p.department ?? ""}
                      onChange={(e) => setEditDept({ ...editDept, [p.id]: e.target.value })}
                    />
                  </td>
                  <td style={td}>
                    {p.lastLogin
                      ? new Date(p.lastLogin).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })
                      : <span style={{ color: "#DC2626", fontSize: 12 }}>{t("never")}</span>}
                  </td>
                  <td style={{ ...td, fontVariantNumeric: "tabular-nums" }}>{p.loginCount}</td>
                  <td style={td}>
                    <input
                      type="checkbox"
                      checked={!!p.is_admin}
                      disabled={p.id === currentUserId}
                      onChange={() => toggleFlag(p, "is_admin")}
                      style={{ width: 15, height: 15, accentColor: "#1E4ED8", cursor: p.id === currentUserId ? "not-allowed" : "pointer" }}
                      title={p.id === currentUserId ? "You cannot demote yourself" : t("adminFlag")}
                    />
                  </td>
                  <td style={td}>
                    <input
                      type="checkbox"
                      checked={!!p.is_guest}
                      onChange={() => toggleFlag(p, "is_guest")}
                      style={{ width: 15, height: 15, accentColor: "#D97706", cursor: "pointer" }}
                      title={t("guestFlag")}
                    />
                  </td>
                  <td style={td}>
                    <button className="btn-secondary" style={{ padding: "5px 14px", fontSize: 12 }} onClick={() => saveDept(p)}>{t("save")}</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Roster */}
      <div style={{ background: "#ffffff", border: "1px solid #E5E7EB", borderRadius: 12, padding: 20 }}>
        <h3 style={{ fontSize: 14, fontWeight: 700, color: "#0F172A", marginBottom: 4 }}>{t("roster")} ({roster.length})</h3>
        <p style={{ fontSize: 12, color: "#94A3B8", marginBottom: 14 }}>{t("rosterHint")}</p>

        <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
          <input
            className="form-input"
            style={{ maxWidth: 320 }}
            type="email"
            placeholder="name@adnoc.sch.ae"
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addToRoster()}
          />
          <button className="btn-primary" style={{ padding: "9px 18px", fontSize: 13 }} onClick={addToRoster}>
            + {t("addEmail")}
          </button>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, maxHeight: 260, overflowY: "auto" }}>
          {roster.map((r) => {
            const registered = registeredEmails.has(r.email.toLowerCase());
            return (
              <span
                key={r.email}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  fontSize: 12,
                  padding: "4px 6px 4px 12px",
                  borderRadius: 20,
                  background: registered ? "#F0FDF4" : "#F8FAFC",
                  border: `1px solid ${registered ? "#BBF7D0" : "#E5E7EB"}`,
                  color: registered ? "#065F46" : "#475569",
                }}
                title={registered ? "Registered" : "Not registered yet"}
              >
                {registered && <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#059669" }} />}
                {r.email}
                <button
                  onClick={() => removeFromRoster(r.email)}
                  style={{ background: "transparent", border: "none", cursor: "pointer", color: "#94A3B8", padding: 2, lineHeight: 1 }}
                  title={t("emailRemoved")}
                >
                  ✕
                </button>
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   TAB 3 — Progress Tracking (grouped per user)
   ════════════════════════════════════════════════════════════ */
function ProgressTab({ t }) {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const [profR, enrR, courseR, matR, progR, compR, quizR] = await Promise.all([
        supabase.from("profiles").select("id, email, full_name, department"),
        supabase.from("enrollments").select("user_id, course_id"),
        supabase.from("courses").select("id, title, is_mandatory"),
        supabase.from("course_materials").select("id, course_id"),
        supabase.from("material_progress").select("user_id, material_id"),
        supabase.from("course_completions").select("user_id, course_id, completed_at, certificate_no"),
        supabase.from("quiz_attempts").select("user_id, course_id, passed, score, total"),
      ]);

      const profById = Object.fromEntries((profR.data || []).map((p) => [p.id, p]));
      const courseById = Object.fromEntries((courseR.data || []).map((c) => [c.id, c]));
      const matsByCourse = {};
      for (const m of matR.data || []) (matsByCourse[m.course_id] ||= []).push(m.id);
      const doneByUser = {};
      for (const p of progR.data || []) (doneByUser[p.user_id] ||= new Set()).add(p.material_id);
      const compKey = new Set((compR.data || []).map((c) => `${c.user_id}|${c.course_id}`));
      const passKey = new Set((quizR.data || []).filter((a) => a.passed).map((a) => `${a.user_id}|${a.course_id}`));

      const byUser = {};
      for (const e of enrR.data || []) {
        const prof = profById[e.user_id];
        const course = courseById[e.course_id];
        if (!prof || !course) continue;
        const mats = matsByCourse[e.course_id] || [];
        const done = mats.filter((mid) => doneByUser[e.user_id]?.has(mid)).length;
        const isComplete = compKey.has(`${e.user_id}|${e.course_id}`);
        const quizPassed = passKey.has(`${e.user_id}|${e.course_id}`);
        const pct = isComplete ? 100 : mats.length > 0 ? Math.round((done / mats.length) * 100) : 0;
        (byUser[e.user_id] ||= { user: prof, courses: [] }).courses.push({ course, pct, isComplete, quizPassed });
      }

      const list = Object.values(byUser).sort((a, b) => (a.user.email || "").localeCompare(b.user.email || ""));
      for (const g of list) g.courses.sort((a, b) => b.pct - a.pct);
      setGroups(list);
      setLoading(false);
    };
    load();
  }, []);

  if (loading) return <div style={{ padding: 40, textAlign: "center" }}><div className="spinner" style={{ margin: "0 auto" }} /></div>;

  if (groups.length === 0) {
    return (
      <div style={{ background: "#ffffff", border: "1px solid #E5E7EB", borderRadius: 12, padding: "48px 24px", textAlign: "center", color: "#94A3B8", fontSize: 13 }}>
        No enrollments yet.
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {groups.map((g) => {
        const completedCount = g.courses.filter((c) => c.isComplete).length;
        return (
          <div key={g.user.id} style={{ background: "#ffffff", border: "1px solid #E5E7EB", borderRadius: 12, overflow: "hidden" }}>
            {/* User header */}
            <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 20px", background: "#F8FAFC", borderBottom: "1px solid #E5E7EB" }}>
              <div style={{ width: 32, height: 32, borderRadius: "50%", background: "linear-gradient(135deg,#0B1F3A,#1E4ED8)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700, fontSize: 13, flexShrink: 0 }}>
                {(g.user.email || "G")[0].toUpperCase()}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: "#0F172A" }}>{g.user.email || t("guest")}</div>
                <div style={{ fontSize: 11, color: "#94A3B8" }}>{g.user.department || "—"}</div>
              </div>
              <span style={{ fontSize: 12, color: "#64748B" }}>
                {completedCount}/{g.courses.length} {t("completed").toLowerCase()}
              </span>
            </div>

            {/* Course rows */}
            <div>
              {g.courses.map((r, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, padding: "11px 20px", borderBottom: i < g.courses.length - 1 ? "1px solid #F1F5F9" : "none" }}>
                  <span style={{ fontSize: 13, color: "#0F172A", flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {r.course.title}
                    {r.course.is_mandatory && (
                      <span style={{ marginInlineStart: 8, fontSize: 10, fontWeight: 700, color: "#DC2626", background: "#FEF2F2", padding: "2px 7px", borderRadius: 10 }}>
                        {t("mandatory").toUpperCase()}
                      </span>
                    )}
                  </span>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, width: 200, flexShrink: 0 }}>
                    <div className="progress-track" style={{ flex: 1 }}>
                      <div style={{
                        height: "100%",
                        width: `${r.pct}%`,
                        borderRadius: 3,
                        background: r.isComplete ? "linear-gradient(90deg,#059669,#34D399)" : "linear-gradient(90deg,#1E4ED8,#3B82F6)",
                      }} />
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 600, color: r.isComplete ? "#059669" : "#1E4ED8", fontVariantNumeric: "tabular-nums", width: 36 }}>
                      {r.pct}%
                    </span>
                  </div>
                  <span style={{
                    fontSize: 11,
                    fontWeight: 600,
                    padding: "3px 10px",
                    borderRadius: 20,
                    flexShrink: 0,
                    background: r.isComplete ? "#F0FDF4" : r.pct > 0 ? "#EFF6FF" : "#F8FAFC",
                    color: r.isComplete ? "#059669" : r.pct > 0 ? "#1E4ED8" : "#94A3B8",
                  }}>
                    {r.isComplete ? `${t("completed")}${r.quizPassed ? " · " + t("passedBadge") : ""}` : r.pct > 0 ? t("inProgress") : t("notStarted")}
                  </span>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   TAB 4 — External certificate review
   ════════════════════════════════════════════════════════════ */
function ExternalCertsTab({ toast, t, adminId }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(null);

  const load = async () => {
    const [certR, profR, courseR] = await Promise.all([
      supabase.from("external_certificates").select("*").order("uploaded_at", { ascending: false }),
      supabase.from("profiles").select("id, email, full_name, department"),
      supabase.from("courses").select("id, title"),
    ]);
    const profById = Object.fromEntries((profR.data || []).map((p) => [p.id, p]));
    const courseById = Object.fromEntries((courseR.data || []).map((c) => [c.id, c]));
    setRows((certR.data || []).map((c) => ({
      ...c,
      user: profById[c.user_id],
      course: courseById[c.course_id],
    })));
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const viewFile = async (row) => {
    const { data, error } = await supabase.storage
      .from("user-certificates")
      .createSignedUrl(row.storage_path, 300);
    if (error || !data?.signedUrl) { toast("Could not open file: " + (error?.message || ""), "error"); return; }
    window.open(data.signedUrl, "_blank", "noopener");
  };

  const setStatus = async (row, status) => {
    setBusy(row.id);
    const { error } = await supabase
      .from("external_certificates")
      .update({ status, reviewed_at: new Date().toISOString(), reviewed_by: adminId })
      .eq("id", row.id);
    if (error) toast("Failed: " + error.message, "error");
    else toast(status === "approved" ? t("certApprovedToast") : t("certRejectedToast"), status === "approved" ? "success" : "info");
    setBusy(null);
    load();
  };

  if (loading) return <div style={{ padding: 40, textAlign: "center" }}><div className="spinner" style={{ margin: "0 auto" }} /></div>;

  if (rows.length === 0) {
    return (
      <div style={{ background: "#ffffff", border: "1px solid #E5E7EB", borderRadius: 12, padding: "48px 24px", textAlign: "center", color: "#94A3B8", fontSize: 13 }}>
        {t("noSubmissions")}
      </div>
    );
  }

  const STATUS_STYLE = {
    pending:  { bg: "#FFFBEB", fg: "#B45309", border: "#FDE68A", label: "certPending" },
    approved: { bg: "#F0FDF4", fg: "#059669", border: "#BBF7D0", label: "certApproved" },
    rejected: { bg: "#FEF2F2", fg: "#DC2626", border: "#FECACA", label: "certRejected" },
  };

  const pending = rows.filter((r) => r.status === "pending");
  const reviewed = rows.filter((r) => r.status !== "pending");

  const Row = ({ r }) => {
    const s = STATUS_STYLE[r.status];
    return (
      <motion.div
        layout
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="lift"
        style={{
          display: "flex",
          alignItems: "center",
          gap: 14,
          padding: "14px 18px",
          background: "#ffffff",
          border: "1px solid #E5E7EB",
          borderRadius: 12,
          flexWrap: "wrap",
        }}
      >
        <div style={{ width: 36, height: 36, borderRadius: 9, background: s.bg, border: `1px solid ${s.border}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M3 2h7l4 4v9a1 1 0 01-1 1H3a1 1 0 01-1-1V3a1 1 0 011-1z" stroke={s.fg} strokeWidth="1.3" />
            <path d="M10 2v4h4" stroke={s.fg} strokeWidth="1.3" />
          </svg>
        </div>

        <div style={{ flex: 1, minWidth: 180 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: "#0F172A" }}>
            {r.user?.email || "—"}
          </div>
          <div style={{ fontSize: 11.5, color: "#94A3B8", marginTop: 2 }}>
            {r.course?.title || "—"} · {t("uploadedOn")} {new Date(r.uploaded_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
          </div>
        </div>

        <span style={{
          fontSize: 11,
          fontWeight: 700,
          padding: "3px 11px",
          borderRadius: 20,
          background: s.bg,
          color: s.fg,
          border: `1px solid ${s.border}`,
          flexShrink: 0,
          textTransform: "uppercase",
        }}>
          {t(s.label)}
        </span>

        <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
          <button className="btn-secondary" style={{ padding: "6px 14px", fontSize: 12 }} onClick={() => viewFile(r)}>
            {t("view")}
          </button>
          {r.status !== "approved" && (
            <button
              className="btn-primary"
              style={{ padding: "6px 14px", fontSize: 12, background: "#059669" }}
              disabled={busy === r.id}
              onClick={() => setStatus(r, "approved")}
            >
              {t("approve")}
            </button>
          )}
          {r.status !== "rejected" && (
            <button
              style={{ padding: "6px 14px", fontSize: 12, background: "#FEF2F2", color: "#DC2626", border: "1px solid #FECACA", borderRadius: 8, cursor: "pointer", fontWeight: 500, fontFamily: "inherit" }}
              disabled={busy === r.id}
              onClick={() => setStatus(r, "rejected")}
            >
              {t("reject")}
            </button>
          )}
        </div>
      </motion.div>
    );
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {pending.length > 0 && (
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
            <span className="glow-pulse" style={{ width: 8, height: 8, borderRadius: "50%", background: "#D97706", display: "inline-block" }} />
            <h3 style={{ fontSize: 13, fontWeight: 700, color: "#0F172A" }}>{t("certPending")} ({pending.length})</h3>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {pending.map((r) => <Row key={r.id} r={r} />)}
          </div>
        </div>
      )}

      {reviewed.length > 0 && (
        <div>
          <h3 style={{ fontSize: 13, fontWeight: 700, color: "#64748B", marginBottom: 10 }}>
            {t("tabExternalCerts")} ({reviewed.length})
          </h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {reviewed.map((r) => <Row key={r.id} r={r} />)}
          </div>
        </div>
      )}
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   Page
   ════════════════════════════════════════════════════════════ */
export default function AdminPage() {
  const [user, setUser] = useState(null);
  const [categories, setCategories] = useState([]);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [tab, setTab] = useState("courses");
  const router = useRouter();
  const { toast } = useToast();
  const { t, lang } = useLang();

  useEffect(() => {
    const init = async () => {
      const { data } = await supabase.auth.getUser();
      if (!data.user) { router.push("/login"); return; }
      setUser(data.user);

      const [{ data: prof }, { data: cats }] = await Promise.all([
        supabase.from("profiles").select("is_admin").eq("id", data.user.id).maybeSingle(),
        supabase.from("categories").select("*").order("sort_order"),
      ]);

      if (!prof?.is_admin) { router.push("/dashboard"); return; }
      setIsAdmin(true);
      setCategories(cats || []);
      setAuthReady(true);
    };
    init();
  }, []);

  if (!authReady || !isAdmin) {
    return (
      <div style={{ minHeight: "100vh", background: "#F5F7FA", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div className="spinner" />
      </div>
    );
  }

  const tabs = [
    { key: "courses", label: t("tabCourses") },
    { key: "users", label: t("tabUsers") },
    { key: "progress", label: t("tabProgress") },
    { key: "extcerts", label: t("tabExternalCerts") },
  ];

  return (
    <DashboardLayout user={user}>
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
        <div style={{ marginBottom: 24 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
            <div style={{ width: 34, height: 34, background: "linear-gradient(135deg,#0B1F3A,#1E4ED8)", borderRadius: 9, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width="17" height="17" viewBox="0 0 16 16" fill="none">
                <path d="M8 1.5l5.5 2v4c0 3.2-2.3 5.7-5.5 7-3.2-1.3-5.5-3.8-5.5-7v-4L8 1.5z" stroke="white" strokeWidth="1.4" strokeLinejoin="round" />
              </svg>
            </div>
            <h1 style={{ fontSize: 24, fontWeight: 700, color: "#0F172A" }}>{t("adminTitle")}</h1>
          </div>
          <p style={{ color: "#64748B", fontSize: 14 }}>{t("adminSub")}</p>
        </div>

        <div className="tab-nav" style={{ maxWidth: 720 }}>
          {tabs.map((tb) => (
            <button key={tb.key} onClick={() => setTab(tb.key)} className={`tab-btn${tab === tb.key ? " active" : ""}`}>
              {tb.label}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
          >
            {tab === "courses" && <CoursesTab categories={categories} toast={toast} t={t} lang={lang} />}
            {tab === "users" && <UsersTab toast={toast} t={t} currentUserId={user?.id} />}
            {tab === "progress" && <ProgressTab t={t} />}
            {tab === "extcerts" && <ExternalCertsTab toast={toast} t={t} adminId={user?.id} />}
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </DashboardLayout>
  );
}
