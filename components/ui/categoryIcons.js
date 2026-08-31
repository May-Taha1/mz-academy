/* Shared category glyphs — used by the 3D glass icons and anywhere else
   a category needs its mark. Strokes inherit `currentColor` except the
   UAE flag, which carries its own official colours. */

export const CATEGORY_ICONS = {
  chip: (
    <svg width="100%" height="100%" viewBox="0 0 24 24" fill="none">
      <rect x="7" y="7" width="10" height="10" rx="2.2" stroke="currentColor" strokeWidth="1.5" />
      <rect x="10.6" y="10.6" width="2.8" height="2.8" rx="0.6" fill="currentColor" />
      <path d="M10 7V3.8M14 7V3.8M10 20.2V17M14 20.2V17M7 10H3.8M7 14H3.8M20.2 10H17M20.2 14H17"
        stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ),

  /* UAE flag — red hoist band, then green / white / black stripes */
  flag: (
    <svg width="100%" height="100%" viewBox="0 0 24 24" fill="none">
      <path d="M5.1 3.4v17.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <g>
        <rect x="5.9" y="5.1" width="3.6" height="7.2" fill="#CE1126" />
        <rect x="9.5" y="5.1" width="10.8" height="2.4" fill="#00732F" />
        <rect x="9.5" y="7.5" width="10.8" height="2.4" fill="#FFFFFF" />
        <rect x="9.5" y="9.9" width="10.8" height="2.4" fill="#0A0A0A" />
        <rect x="5.9" y="5.1" width="14.4" height="7.2" fill="none" stroke="currentColor" strokeWidth="0.8" />
      </g>
    </svg>
  ),

  star: (
    <svg width="100%" height="100%" viewBox="0 0 24 24" fill="none">
      <path d="M12 3.4l2.65 5.37 5.93.86-4.29 4.18 1.01 5.9L12 16.93l-5.3 2.78 1.01-5.9L3.42 9.63l5.93-.86L12 3.4z"
        stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  ),

  heart: (
    <svg width="100%" height="100%" viewBox="0 0 24 24" fill="none">
      <path d="M12 20.4s-7.2-4.6-7.2-9.55A4.1 4.1 0 0112 8.62a4.1 4.1 0 017.2 2.23c0 4.95-7.2 9.55-7.2 9.55z"
        stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  ),

  book: (
    <svg width="100%" height="100%" viewBox="0 0 24 24" fill="none">
      <path d="M3.9 5.4A1.5 1.5 0 015.4 3.9H10a2 2 0 012 2v13.2a2 2 0 00-2-1.5H5.4a1.5 1.5 0 01-1.5-1.5V5.4z"
        stroke="currentColor" strokeWidth="1.45" strokeLinejoin="round" />
      <path d="M20.1 5.4a1.5 1.5 0 00-1.5-1.5H14a2 2 0 00-2 2v13.2a2 2 0 012-1.5h4.6a1.5 1.5 0 001.5-1.5V5.4z"
        stroke="currentColor" strokeWidth="1.45" strokeLinejoin="round" />
    </svg>
  ),

  shield: (
    <svg width="100%" height="100%" viewBox="0 0 24 24" fill="none">
      <path d="M12 3.1l7.1 2.6v5.3c0 4.35-3.03 7.7-7.1 9.3-4.07-1.6-7.1-4.95-7.1-9.3V5.7L12 3.1z"
        stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M12 8.6v5.3M9.35 11.25h5.3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  ),
};

export const ICON_BY_SLUG = {
  "ai-technology": "chip",
  "national-identity": "flag",
  "leadership": "star",
  "pastoral-care": "heart",
  "teaching-learning": "book",
  "health-safety": "shield",
};

export function iconForSlug(slug) {
  return CATEGORY_ICONS[ICON_BY_SLUG[slug]] || CATEGORY_ICONS.chip;
}
