"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { useRouter } from "next/navigation";
import { useLang, LangToggle, CATEGORY_META } from "@/lib/i18n";
import dynamic from "next/dynamic";
import GlassIcon3D from "@/components/ui/GlassIcon3D";

/* WebGL scene is browser-only and code-split out of the initial bundle. */
const GlassHero = dynamic(() => import("@/components/ui/GlassHero"), {
  ssr: false,
  loading: () => null,
});
import Reveal from "@/components/ui/Reveal";
import { ImagesBadge } from "@/components/ui/images-badge";
import { iconForSlug } from "@/components/ui/categoryIcons";
import { useAnimatedCounter } from "@/hooks/useAnimatedCounter";

const ease = [0.16, 1, 0.3, 1];

/* Public copy — the landing page renders before sign-in, so it does not
   depend on any authenticated database read. */
const LANDING_CATEGORIES = [
  { slug: "ai-technology",     en: "AI and Technology",     ar: "الذكاء الاصطناعي والتكنولوجيا",
    dEn: "Understand what AI is, how it learns, and how to bring it into the classroom with judgement.",
    dAr: "افهم ماهية الذكاء الاصطناعي وكيف يتعلّم وكيفية توظيفه في الفصل بوعي." },
  { slug: "national-identity", en: "National Identity",     ar: "الهوية الوطنية",
    dEn: "The heritage, values and national vision that shape the UAE — and our role in carrying them forward.",
    dAr: "التراث والقيم والرؤية الوطنية التي تشكّل الإمارات ودورنا في حملها إلى المستقبل." },
  { slug: "leadership",        en: "Leadership",            ar: "القيادة",
    dEn: "Inspire purpose, build trust and lead change across a school community.",
    dAr: "ألهم الهدف وابنِ الثقة وقُد التغيير في المجتمع المدرسي." },
  { slug: "pastoral-care",     en: "Pastoral Care",         ar: "الرعاية الطلابية",
    dEn: "Recognise, support and safeguard student wellbeing throughout the school day.",
    dAr: "تعرّف على رفاهية الطلاب وادعمها واحمِها طوال اليوم الدراسي." },
  { slug: "teaching-learning", en: "Teaching and Learning", ar: "التدريس والتعلم",
    dEn: "Differentiation, active learning and assessment that make progress visible.",
    dAr: "التمايز والتعلم النشط والتقييم الذي يجعل التقدّم مرئياً." },
  { slug: "health-safety",     en: "Health & Safety",       ar: "الصحة والسلامة",
    dEn: "Fire safety, first aid and risk assessment — the essentials of a safe school.",
    dAr: "السلامة من الحرائق والإسعافات الأولية وتقييم المخاطر — أساسيات المدرسة الآمنة." },
];

/* Tiles that live inside the hero folder badge — three category marks,
   generated from the palette so they never depend on uploaded artwork. */
const BADGE_TILES = [
  "ai-technology",
  "national-identity",
  "leadership",
  "pastoral-care",
  "teaching-learning",
  "health-safety",
].map((slug) => {
  const m = CATEGORY_META[slug] || {};
  return (
    <span
      key={slug}
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: `linear-gradient(146deg, ${m.color} 0%, ${m.shade} 100%)`,
      }}
    >
      <span style={{ width: "40%", height: "40%", color: "#fff", display: "block", opacity: 0.95 }}>
        {iconForSlug(slug)}
      </span>
    </span>
  );
});

/* ── Animated stat ──────────────────────────────────────────── */
function Stat({ value, suffix = "", label, delay }) {
  const hostRef = useRef(null);
  const [armed, setArmed] = useState(false);
  // Only start counting once the band actually scrolls into view
  useEffect(() => {
    const el = hostRef.current;
    if (!el || typeof IntersectionObserver === "undefined") { setArmed(true); return; }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setArmed(true); io.disconnect(); }
    }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const count = useAnimatedCounter(armed ? value : 0, 1200, delay);

  return (
    <Reveal delay={delay} style={{ textAlign: "center", flex: "1 1 140px" }}>
      <div
        ref={hostRef}
        style={{
          fontSize: "clamp(2rem, 4.6vw, 3.2rem)",
          fontWeight: 800,
          letterSpacing: "-0.03em",
          lineHeight: 1,
          color: "#ffffff",
          fontVariantNumeric: "tabular-nums",
          marginBottom: 10,
        }}
      >
        {count}{suffix}
      </div>
      <div style={{ color: "#64748B", fontSize: 12.5, letterSpacing: "0.08em", textTransform: "uppercase", fontWeight: 600 }}>
        {label}
      </div>
    </Reveal>
  );
}

/* ── Category card ──────────────────────────────────────────── */
function CategoryCard({ cat, lang, t, delay, onEnter }) {
  const [hovered, setHovered] = useState(false);
  const meta = CATEGORY_META[cat.slug] || {};

  return (
    <Reveal delay={delay}>
      <motion.button
        onClick={onEnter}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        whileTap={{ scale: 0.985 }}
        transition={{ type: "spring", bounce: 0, duration: 0.4 }}
        className="glass-panel glass-sweep"
        style={{
          width: "100%",
          height: "100%",
          textAlign: lang === "ar" ? "right" : "left",
          cursor: "pointer",
          fontFamily: "inherit",
          padding: "30px 28px 26px",
          display: "flex",
          flexDirection: "column",
          gap: 18,
          transform: hovered ? "translateY(-6px)" : "translateY(0)",
        }}
      >
        <span className="sweep-band" />
        <GlassIcon3D slug={cat.slug} size={74} interactive={false} float />

        <div style={{ flex: 1 }}>
          <h3 style={{ color: "#ffffff", fontSize: 17.5, fontWeight: 700, letterSpacing: "-0.015em", marginBottom: 9, lineHeight: 1.3 }}>
            {lang === "ar" ? cat.ar : cat.en}
          </h3>
          <p style={{ color: "#8FA3BF", fontSize: 13.5, lineHeight: 1.68, margin: 0 }}>
            {lang === "ar" ? cat.dAr : cat.dEn}
          </p>
        </div>

        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            color: hovered ? "#93C5FD" : "#6B85A6",
            fontSize: 12.5,
            fontWeight: 650,
            letterSpacing: "0.05em",
            textTransform: "uppercase",
            transition: "color var(--duration-fast) var(--ease-out)",
          }}
        >
          {t("exploreCategory")}
          <svg
            width="14" height="14" viewBox="0 0 14 14" fill="none"
            style={{
              transform: `${lang === "ar" ? "scaleX(-1) " : ""}translateX(${hovered ? 4 : 0}px)`,
              transition: "transform var(--duration-fast) var(--ease-smooth-out)",
            }}
          >
            <path d="M3 7h8M7.5 3.5L11 7l-3.5 3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </motion.button>
    </Reveal>
  );
}

/* ── Step card ──────────────────────────────────────────────── */
function Step({ n, title, desc, delay, lang }) {
  return (
    <Reveal delay={delay}>
      <div
        className="glass-panel"
        style={{
          display: "flex",
          gap: 20,
          alignItems: "flex-start",
          padding: "24px 26px",
          borderRadius: 18,
          height: "100%",
        }}
      >
        <div
          style={{
            width: 44,
            height: 44,
            flexShrink: 0,
            borderRadius: 13,
            background: "linear-gradient(140deg, #1E4ED8, #3B82F6)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#ffffff",
            fontWeight: 800,
            fontSize: 16,
            boxShadow: "0 8px 22px rgba(30,78,216,0.42)",
          }}
        >
          {n}
        </div>
        <div>
          <h4 style={{ color: "#ffffff", fontSize: 15.5, fontWeight: 680, marginBottom: 7, letterSpacing: "-0.012em" }}>
            {title}
          </h4>
          <p style={{ color: "#8FA3BF", fontSize: 13.5, lineHeight: 1.68, margin: 0 }}>{desc}</p>
        </div>
      </div>
    </Reveal>
  );
}

/* ── Page ───────────────────────────────────────────────────── */
export default function IntroPage() {
  const router = useRouter();
  const { t, lang } = useLang();
  const [exiting, setExiting] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const LOGO_SOURCES = [
    "/logo.png",
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcScMf1zrwh-x09rugTL2DqLKyXXL0bpOcHqJOpeJixKnATHo_NALj5MPwAX&s=10",
  ];
  const [logoIdx, setLogoIdx] = useState(0);
  const imgError = logoIdx >= LOGO_SOURCES.length;

  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 26, restDelta: 0.001 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleEnter = () => {
    if (exiting) return;
    setExiting(true);
    setTimeout(() => router.push("/dashboard"), 620);
  };

  const STEPS = [
    { n: 1, title: t("step1Title"), desc: t("step1Desc") },
    { n: 2, title: t("step2Title"), desc: t("step2Desc") },
    { n: 3, title: t("step3Title"), desc: t("step3Desc") },
    { n: 4, title: t("step4Title"), desc: t("step4Desc") },
  ];

  const sectionPad = "clamp(72px, 11vw, 132px) clamp(20px, 5vw, 40px)";

  return (
    <motion.div
      animate={{ opacity: exiting ? 0 : 1, filter: exiting ? "blur(6px)" : "blur(0px)" }}
      transition={{ duration: 0.6, ease: "easeInOut" }}
      style={{ background: "#040D1A", minHeight: "100vh", overflowX: "hidden" }}
    >
      {/* ── Scroll progress ─────────────────────────────────── */}
      <motion.div className="scroll-progress" style={{ scaleX: progress, width: "100%" }} />

      {/* ── Sticky nav ──────────────────────────────────────── */}
      <motion.header
        initial={{ y: -24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.7, delay: 0.15, ease }}
        className={scrolled ? "glass-dark" : ""}
        style={{
          position: "fixed",
          top: 0,
          insetInline: 0,
          zIndex: 120,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
          padding: "14px clamp(18px, 5vw, 40px)",
          borderBottom: scrolled ? undefined : "1px solid transparent",
          transition: "background var(--duration-fast) var(--ease-out), border-color var(--duration-fast) var(--ease-out)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 11, minWidth: 0 }}>
          <div style={{ width: 34, height: 34, borderRadius: 10, background: "#fff", padding: 4, display: "flex", flexShrink: 0 }}>
            {!imgError && (
              <img
                key={`nav-${logoIdx}`}
                src={LOGO_SOURCES[logoIdx]}
                alt="ADNOC Schools"
                style={{ width: "100%", height: "100%", objectFit: "contain" }}
                onError={() => setLogoIdx(logoIdx + 1)}
              />
            )}
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ color: "#fff", fontWeight: 700, fontSize: 14, letterSpacing: "-0.01em", whiteSpace: "nowrap" }}>
              {t("academyName")}
            </div>
            <div className="nav-tagline" style={{ color: "#4A6488", fontSize: 9.5, letterSpacing: "0.14em", textTransform: "uppercase", fontWeight: 600, whiteSpace: "nowrap" }}>
              {t("tagline")}
            </div>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 12, flexShrink: 0 }}>
          <LangToggle dark />
          <button
            onClick={handleEnter}
            className="lift"
            style={{
              background: "rgba(255,255,255,0.07)",
              border: "1px solid rgba(192,199,209,0.24)",
              borderRadius: 9,
              color: "#E2E8F0",
              fontSize: 12.5,
              fontWeight: 650,
              padding: "8px 20px",
              cursor: "pointer",
              fontFamily: "inherit",
              whiteSpace: "nowrap",
            }}
          >
            {t("signIn")}
          </button>
        </div>
      </motion.header>

      {/* ══ HERO ═══════════════════════════════════════════════ */}
      <section
        style={{
          minHeight: "100svh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          overflow: "hidden",
          padding: "104px 24px 56px",
          background: "linear-gradient(145deg, #040D1A 0%, #0B1F3A 35%, #0E2650 68%, #0B1F3A 100%)",
        }}
      >
        {/* Grid + vignette */}
        <div style={{
          position: "absolute", inset: 0, pointerEvents: "none",
          backgroundImage:
            "linear-gradient(rgba(59,130,246,0.04) 1px, transparent 1px)," +
            "linear-gradient(90deg, rgba(59,130,246,0.04) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }} />
        <div style={{
          position: "absolute", inset: 0, pointerEvents: "none",
          background: "radial-gradient(ellipse at 50% 46%, transparent 20%, rgba(4,13,26,0.78) 100%)",
        }} />
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 2.4, delay: 0.1 }}
          className="orb-1"
          style={{ position: "absolute", top: "-10%", insetInlineStart: "-6%", width: 620, height: 620, borderRadius: "50%",
            background: "radial-gradient(circle, rgba(30,78,216,0.16) 0%, transparent 65%)", filter: "blur(40px)", pointerEvents: "none" }}
        />
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 2.4, delay: 0.3 }}
          className="orb-2"
          style={{ position: "absolute", bottom: "-14%", insetInlineEnd: "-7%", width: 540, height: 540, borderRadius: "50%",
            background: "radial-gradient(circle, rgba(59,130,246,0.13) 0%, transparent 65%)", filter: "blur(52px)", pointerEvents: "none" }}
        />

        <div style={{ position: "relative", zIndex: 10, display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", maxWidth: 720, width: "100%" }}>
          <motion.div
            initial={{ opacity: 0, scale: 0.84 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.3, delay: 0.35, ease }}
          >
            <GlassHero size={352}>
              <div className="float-soft" style={{
                width: 96, height: 96, borderRadius: 22, background: "rgba(255,255,255,0.97)",
                display: "flex", alignItems: "center", justifyContent: "center", padding: 10,
                boxShadow: "0 0 0 1px rgba(255,255,255,0.07), 0 8px 32px rgba(30,78,216,0.6), 0 0 80px rgba(59,130,246,0.25), 0 2px 8px rgba(0,0,0,0.4)",
              }}>
                {!imgError ? (
                  <img
                    key={logoIdx}
                    src={LOGO_SOURCES[logoIdx]}
                    alt="ADNOC Schools"
                    style={{ width: "100%", height: "100%", objectFit: "contain" }}
                    onError={() => setLogoIdx(logoIdx + 1)}
                  />
                ) : (
                  <div style={{
                    width: "100%", height: "100%", background: "linear-gradient(135deg, #0B1F3A, #1E4ED8)", borderRadius: 14,
                    display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 38, fontWeight: 800,
                  }}>M</div>
                )}
              </div>
            </GlassHero>
          </motion.div>

          <motion.div
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 1, opacity: 1 }}
            transition={{ duration: 0.85, delay: 0.85, ease }}
            style={{ width: 68, height: 1, background: "linear-gradient(90deg, transparent, rgba(192,199,209,0.45), transparent)", margin: "6px 0 22px" }}
          />

          <motion.h1
            className="display-xl text-sheen font-display"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.95, delay: 1.0, ease }}
            style={{ marginBottom: 18, textTransform: "uppercase", letterSpacing: lang === "ar" ? "0" : "0.045em" }}
          >
            {t("academyName")}
          </motion.h1>

          <motion.p
            className="lede"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.95, delay: 1.28, ease }}
            style={{ color: "#7C90AD", maxWidth: 460, marginBottom: 26 }}
          >
            {t("introSubtitle")}
          </motion.p>

          {/* Folder badge — fans out the category tiles on hover */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 1.42, ease }}
            style={{ marginBottom: 34, display: "flex", justifyContent: "center" }}
          >
            <ImagesBadge
              text={t("badgeCourses")}
              onClick={handleEnter}
              nodes={BADGE_TILES}
              folderSize={{ width: 46, height: 34 }}
              teaserImageSize={{ width: 38, height: 27 }}
              hoverImageSize={{ width: 84, height: 63 }}
              hoverTranslateY={-100}
              hoverSpread={62}
              hoverOffsetX={112}
              accent="#3B82F6"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 1.62, ease }}
            style={{ display: "flex", gap: 14, flexWrap: "wrap", justifyContent: "center" }}
          >
            <EnterButton onClick={handleEnter} exiting={exiting} />
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.2, delay: 2.0 }}
            style={{ marginTop: 30, display: "flex", alignItems: "center", flexWrap: "wrap", justifyContent: "center" }}
          >
            {["Secure", "Enterprise-Grade", "AI-Native"].map((tag, i) => (
              <span key={tag} style={{ display: "flex", alignItems: "center", color: "#4A6488", fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontWeight: 650 }}>
                {i > 0 && <span style={{ display: "inline-block", width: 3, height: 3, borderRadius: "50%", background: "#4A6488", margin: "0 12px" }} />}
                {tag}
              </span>
            ))}
          </motion.div>
        </div>

        {/* Scroll cue */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: scrolled ? 0 : 1 }}
          transition={{ duration: 0.9, delay: 2.3 }}
          className="scroll-cue"
          style={{
            position: "absolute", bottom: 26, insetInline: 0, zIndex: 10,
            display: "flex", flexDirection: "column", alignItems: "center", gap: 8,
            color: "#5C7799", fontSize: 10, letterSpacing: "0.16em", textTransform: "uppercase", fontWeight: 650,
            pointerEvents: "none",
          }}
        >
          {t("scrollCue")}
          <span className="float-soft" style={{ display: "block" }}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M7 2.5v9M3.5 8L7 11.5 10.5 8" stroke="#5C7799" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </motion.div>
      </section>

      {/* ══ CATEGORIES ═════════════════════════════════════════ */}
      <section style={{ padding: sectionPad, background: "linear-gradient(180deg, #0B1F3A 0%, #081729 100%)", position: "relative" }}>
        <div style={{ maxWidth: 1180, margin: "0 auto" }}>
          <Reveal style={{ textAlign: "center", marginBottom: 54 }}>
            <div className="eyebrow" style={{ color: "#1E4ED8", marginBottom: 14 }}>{t("landingCatEyebrow")}</div>
            <h2 className="display-lg text-sheen font-display" style={{ marginBottom: 16 }}>{t("landingCatTitle")}</h2>
            <p className="lede" style={{ color: "#7C90AD", maxWidth: 560, margin: "0 auto" }}>{t("landingCatLede")}</p>
          </Reveal>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))", gap: 20 }}>
            {LANDING_CATEGORIES.map((cat, i) => (
              <CategoryCard key={cat.slug} cat={cat} lang={lang} t={t} delay={i * 70} onEnter={handleEnter} />
            ))}
          </div>
        </div>
      </section>

      {/* ══ STATS ══════════════════════════════════════════════ */}
      <section style={{ padding: "clamp(56px, 8vw, 92px) clamp(20px, 5vw, 40px)", background: "#050F1E", borderBlock: "1px solid rgba(255,255,255,0.06)" }}>
        <div style={{ maxWidth: 940, margin: "0 auto" }}>
          <Reveal style={{ textAlign: "center", marginBottom: 44 }}>
            <div className="eyebrow" style={{ color: "#1E4ED8" }}>{t("landingStatsEyebrow")}</div>
          </Reveal>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 32, justifyContent: "center" }}>
            <Stat value={6}   label={t("statCategories")} delay={0} />
            <Stat value={14}  suffix="+" label={t("statCourses")} delay={90} />
            <Stat value={2}   label={t("statLanguages")} delay={180} />
            <Stat value={100} suffix="%" label={t("statTracked")} delay={270} />
          </div>
        </div>
      </section>

      {/* ══ HOW IT WORKS ═══════════════════════════════════════ */}
      <section style={{ padding: sectionPad, background: "linear-gradient(180deg, #081729 0%, #0B1F3A 100%)", position: "relative", overflow: "hidden" }}>
        <div className="orb-2" style={{
          position: "absolute", top: "18%", insetInlineEnd: "-10%", width: 460, height: 460, borderRadius: "50%",
          background: "radial-gradient(circle, rgba(30,78,216,0.11) 0%, transparent 68%)", filter: "blur(44px)", pointerEvents: "none",
        }} />
        <div style={{ maxWidth: 1000, margin: "0 auto", position: "relative", zIndex: 1 }}>
          <Reveal style={{ textAlign: "center", marginBottom: 50 }}>
            <div className="eyebrow" style={{ color: "#1E4ED8", marginBottom: 14 }}>{t("landingHowEyebrow")}</div>
            <h2 className="display-lg text-sheen font-display">{t("landingHowTitle")}</h2>
          </Reveal>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))", gap: 18 }}>
            {STEPS.map((s, i) => (
              <Step key={s.n} n={s.n} title={s.title} desc={s.desc} delay={i * 80} lang={lang} />
            ))}
          </div>
        </div>
      </section>

      {/* ══ CLOSING CTA ════════════════════════════════════════ */}
      <section style={{ padding: sectionPad, background: "linear-gradient(150deg, #0B1F3A 0%, #16326B 55%, #1E4ED8 100%)", position: "relative", overflow: "hidden", textAlign: "center" }}>
        <div className="orb-1" style={{
          position: "absolute", top: "-30%", insetInlineStart: "20%", width: 520, height: 520, borderRadius: "50%",
          background: "radial-gradient(circle, rgba(255,255,255,0.07) 0%, transparent 66%)", pointerEvents: "none",
        }} />
        <div style={{ maxWidth: 640, margin: "0 auto", position: "relative", zIndex: 1 }}>
          <Reveal>
            <h2 className="display-lg font-display" style={{ color: "#ffffff", marginBottom: 16 }}>{t("landingCtaTitle")}</h2>
          </Reveal>
          <Reveal delay={90}>
            <p className="lede" style={{ color: "rgba(255,255,255,0.68)", marginBottom: 36 }}>{t("landingCtaLede")}</p>
          </Reveal>
          <Reveal delay={180} style={{ display: "flex", justifyContent: "center" }}>
            <EnterButton onClick={handleEnter} exiting={exiting} light />
          </Reveal>
        </div>
      </section>

      {/* ══ FOOTER ═════════════════════════════════════════════ */}
      <footer style={{
        background: "#040D1A",
        padding: "34px clamp(20px, 5vw, 40px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 16,
        flexWrap: "wrap",
        borderTop: "1px solid rgba(255,255,255,0.05)",
      }}>
        <div style={{ color: "#5C7799", fontSize: 11.5, letterSpacing: "0.06em" }}>{t("rights")}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 14, color: "#5C7799", fontSize: 11.5, letterSpacing: "0.06em" }}>
          <span>{t("builtFor")}</span>
          <span style={{ width: 3, height: 3, borderRadius: "50%", background: "#5C7799", display: "inline-block" }} />
          <span>{t("edition")}</span>
        </div>
      </footer>
    </motion.div>
  );
}

/* ── Enter button ───────────────────────────────────────────── */
function EnterButton({ onClick, exiting, light = false }) {
  const { t, lang } = useLang();
  const [hovered, setHovered] = useState(false);

  return (
    <motion.button
      onClick={onClick}
      disabled={exiting}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      whileTap={{ scale: 0.97 }}
      transition={{ type: "spring", bounce: 0, duration: 0.35 }}
      style={{
        background: light
          ? (hovered ? "#ffffff" : "rgba(255,255,255,0.94)")
          : (hovered ? "linear-gradient(135deg, rgba(30,78,216,0.18), rgba(59,130,246,0.10))" : "transparent"),
        border: light
          ? "1px solid rgba(255,255,255,0.9)"
          : `1px solid ${hovered ? "rgba(59,130,246,0.68)" : "rgba(192,199,209,0.24)"}`,
        borderRadius: 11,
        color: light ? "#0B1F3A" : "#ffffff",
        fontSize: 11.5,
        fontWeight: 700,
        letterSpacing: "0.2em",
        textTransform: "uppercase",
        padding: "16px 46px",
        cursor: exiting ? "default" : "pointer",
        display: "flex",
        alignItems: "center",
        gap: 15,
        transition: "background var(--duration-fast) var(--ease-out), border-color var(--duration-fast) var(--ease-out), box-shadow var(--duration-fast) var(--ease-out)",
        boxShadow: hovered
          ? (light ? "0 14px 40px rgba(0,0,0,0.28)" : "0 0 0 1px rgba(59,130,246,0.18), 0 10px 36px rgba(30,78,216,0.32)")
          : "none",
        fontFamily: "inherit",
        minWidth: 232,
        justifyContent: "center",
      }}
    >
      {exiting ? (
        <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{
            width: 12, height: 12,
            border: `1.5px solid ${light ? "rgba(11,31,58,0.25)" : "rgba(255,255,255,0.25)"}`,
            borderTopColor: light ? "#0B1F3A" : "rgba(255,255,255,0.78)",
            borderRadius: "50%", display: "inline-block", animation: "spin 0.75s linear infinite",
          }} />
          {t("entering")}
        </span>
      ) : (
        <>
          {t("enterAcademy")}
          <span style={{
            display: "flex", alignItems: "center",
            transform: `${lang === "ar" ? "scaleX(-1) " : ""}translateX(${hovered ? 5 : 0}px)`,
            transition: "transform var(--duration-fast) var(--ease-smooth-out)",
          }}>
            <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
              <path
                d="M3 7.5h9M8.5 4l3.5 3.5L8.5 11"
                stroke={light ? "#0B1F3A" : (hovered ? "#3B82F6" : "#3D5070")}
                strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"
                style={{ transition: "stroke var(--duration-fast) var(--ease-out)" }}
              />
            </svg>
          </span>
        </>
      )}
    </motion.button>
  );
}
