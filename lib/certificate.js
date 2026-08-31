"use client";

import { jsPDF } from "jspdf";

/* Load /logo.png as a data URL for embedding; returns null if missing */
async function loadLogo() {
  try {
    const res = await fetch("/logo.png");
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

/**
 * Generates and downloads a landscape A4 completion certificate.
 * Navy & white MZ Academy design with the ADNOC Schools logo.
 * The name line is intentionally left blank for the recipient to fill in.
 */
export async function generateCertificate({ courseTitle, certificateNo, date, email }) {
  const logo = await loadLogo();
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  const W = 297;
  const H = 210;

  /* ── Background ─────────────────────────────────────────── */
  doc.setFillColor(245, 247, 250);
  doc.rect(0, 0, W, H, "F");

  // Outer navy frame
  doc.setFillColor(11, 31, 58);
  doc.rect(0, 0, W, 14, "F");
  doc.rect(0, H - 14, W, 14, "F");
  doc.rect(0, 0, 10, H, "F");
  doc.rect(W - 10, 0, 10, H, "F");

  // Accent blue lines inside the frame
  doc.setDrawColor(30, 78, 216);
  doc.setLineWidth(1.2);
  doc.line(10, 16, W - 10, 16);
  doc.line(10, H - 16, W - 10, H - 16);

  // Inner card
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(22, 26, W - 44, H - 52, 3, 3, "F");
  doc.setDrawColor(229, 231, 235);
  doc.setLineWidth(0.4);
  doc.roundedRect(22, 26, W - 44, H - 52, 3, 3, "S");

  /* ── Emblem ──────────────────────────────────────────────── */
  const cx = W / 2;
  if (logo) {
    doc.addImage(logo, "PNG", cx - 11, 33, 22, 22);
  } else {
    doc.setFillColor(11, 31, 58);
    doc.circle(cx, 44, 9, "F");
    doc.setFillColor(30, 78, 216);
    doc.circle(cx, 44, 6.5, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.text("MZ", cx, 45.6, { align: "center" });
  }

  /* ── Header text ─────────────────────────────────────────── */
  // Note: no charSpace on centered text — jsPDF does not account for it
  // when centering, which skews the line.
  doc.setTextColor(11, 31, 58);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text("M Z   A C A D E M Y", cx, 62, { align: "center" });

  doc.setTextColor(100, 116, 139);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text("C E R T I F I C A T E   O F   C O M P L E T I O N", cx, 70, { align: "center" });

  // Academic year
  doc.setTextColor(30, 78, 216);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.text("Academic Year 2026 - 2027", cx, 76.5, { align: "center" });

  // Divider
  doc.setDrawColor(30, 78, 216);
  doc.setLineWidth(0.6);
  doc.line(cx - 30, 80.5, cx + 30, 80.5);

  /* ── Body ────────────────────────────────────────────────── */
  doc.setTextColor(100, 116, 139);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.text("This is to certify that", cx, 91, { align: "center" });

  // Account email — printed above the line, identifies the recipient
  if (email) {
    doc.setTextColor(0, 0, 0);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.text(email, cx, 101, { align: "center" });
  }

  // Blank line below — the recipient writes their own name
  doc.setDrawColor(148, 163, 184);
  doc.setLineWidth(0.4);
  doc.line(cx - 55, 107, cx + 55, 107);

  doc.setTextColor(100, 116, 139);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.text("has successfully completed the course", cx, 119.5, { align: "center" });

  doc.setTextColor(30, 78, 216);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(17);
  const title = courseTitle.length > 70 ? courseTitle.slice(0, 67) + "…" : courseTitle;
  doc.text(title, cx, 130.5, { align: "center" });

  /* ── Footer row ──────────────────────────────────────────── */
  const footY = 152;

  // Date (left)
  doc.setTextColor(11, 31, 58);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text(date, 70, footY, { align: "center" });
  doc.setDrawColor(192, 199, 209);
  doc.setLineWidth(0.3);
  doc.line(45, footY + 3, 95, footY + 3);
  doc.setTextColor(148, 163, 184);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.text("DATE OF COMPLETION", 70, footY + 8, { align: "center" });

  // Seal (center)
  doc.setDrawColor(30, 78, 216);
  doc.setLineWidth(0.8);
  doc.circle(cx, footY - 1, 10, "S");
  doc.setDrawColor(11, 31, 58);
  doc.setLineWidth(0.3);
  doc.circle(cx, footY - 1, 8, "S");
  doc.setTextColor(11, 31, 58);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(6.5);
  doc.text("MZ", cx, footY - 2.5, { align: "center" });
  doc.text("ACADEMY", cx, footY + 1, { align: "center" });
  doc.setFontSize(5);
  doc.setTextColor(100, 116, 139);
  doc.text("OFFICIAL", cx, footY + 4, { align: "center" });

  // Certificate number (right)
  doc.setTextColor(11, 31, 58);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text(certificateNo, W - 70, footY, { align: "center" });
  doc.setDrawColor(192, 199, 209);
  doc.setLineWidth(0.3);
  doc.line(W - 95, footY + 3, W - 45, footY + 3);
  doc.setTextColor(148, 163, 184);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.text("CERTIFICATE NO.", W - 70, footY + 8, { align: "center" });

  /* ── Bottom strip text ───────────────────────────────────── */
  doc.setTextColor(148, 163, 184);
  doc.setFontSize(7);
  doc.text("© 2026-2027 MZ Academy — All Rights Reserved", cx, H - 20, { align: "center" });

  const safeCourse = courseTitle.replace(/[^a-z0-9]+/gi, "-").slice(0, 40);
  doc.save(`MZ-Academy-Certificate-${safeCourse}.pdf`);
}
