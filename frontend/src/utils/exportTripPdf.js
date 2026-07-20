import { jsPDF } from "jspdf";
import { ROBOTO_REGULAR_BASE64, ROBOTO_BOLD_BASE64 } from "./fonts/robotoFontData";

/*
  exportTripPdf.js
  ----------------
  Builds a print-ready PDF of a generated trip plan, entirely from
  `tripData` (the same object Dashboard.jsx already renders) - no DOM
  screenshotting involved.

  Why plain jsPDF instead of jsPDF + html2canvas:
  - The dashboard hero photo is loaded from Unsplash on a different
    origin. A canvas that has drawn a cross-origin image without a
    permissive CORS response becomes "tainted" and can't be exported -
    html2canvas would either silently drop that image or throw.
  - html2canvas screenshots are pixel snapshots of whatever happens to
    be laid out in the browser at that moment (font hinting, zoom
    level, accordion open/closed state, viewport width). That's an
    unreliable foundation for "works the same on desktop and mobile".
  - Drawing text directly with jsPDF gives crisp, selectable text,
    precise control over page breaks (never split a heading from its
    body), and identical output regardless of screen size.

  Font: jsPDF's built-in "helvetica" only implements the Base-14 PDF
  fonts' WinAnsi encoding - it cannot draw emoji, and it silently
  mangles any character outside Latin-1 into mojibake. This document
  embeds Roboto (Regular + Bold, OFL-licensed, via Google Fonts) as a
  real Unicode TrueType font instead, so accented and non-English
  characters that may appear in AI-generated place names or
  descriptions render correctly in any PDF reader or Word's PDF
  viewer. No emoji, icons, or decorative Unicode symbols are used
  anywhere in the document - headings and separators are plain
  English text and plain ASCII punctuation only.

  Every field is read defensively (?? [] / || fallback), mirroring the
  same defend-at-the-render-layer approach Dashboard.jsx uses, since
  the AI response can't be 100% guaranteed to include every optional
  field.
*/

// Same palette as frontend/src/styles/theme.css, converted to RGB
// arrays for jsPDF's setTextColor/setFillColor/setDrawColor.
const COLORS = {
  primary: [139, 111, 71], // --color-primary
  primaryDark: [110, 86, 54], // --color-primary-dark
  accent: [143, 175, 157], // --color-accent
  text: [46, 42, 36], // --color-text
  textSecondary: [107, 96, 85], // --color-text-secondary
  textMuted: [156, 145, 134], // --color-text-muted
  border: [225, 216, 203],
  white: [255, 255, 255],
};

const FONT = "Roboto";

const PAGE_WIDTH = 595.28; // A4, points
const PAGE_HEIGHT = 841.89;
const MARGIN = 48;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;
const FOOTER_HEIGHT = 24;

function sanitizeFileName(name) {
  const cleaned = (name || "Trip")
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
  return cleaned.length > 0 ? cleaned : "Trip";
}

// Registers the embedded Roboto TTFs as a real font the rest of this
// module can select with doc.setFont("Roboto", "normal" | "bold").
function registerFont(doc) {
  doc.addFileToVFS("Roboto-Regular.ttf", ROBOTO_REGULAR_BASE64);
  doc.addFont("Roboto-Regular.ttf", FONT, "normal");
  doc.addFileToVFS("Roboto-Bold.ttf", ROBOTO_BOLD_BASE64);
  doc.addFont("Roboto-Bold.ttf", FONT, "bold");
}

// Adds a new page whenever the next block of content wouldn't fit
// above the footer line.
function ensureSpace(doc, cursor, neededHeight) {
  if (cursor.y + neededHeight > PAGE_HEIGHT - MARGIN - FOOTER_HEIGHT) {
    doc.addPage();
    cursor.y = MARGIN;
  }
}

function setColor(doc, mode, color) {
  doc[mode === "fill" ? "setFillColor" : mode === "draw" ? "setDrawColor" : "setTextColor"](
    color[0],
    color[1],
    color[2],
  );
}

function addSectionHeading(doc, cursor, title) {
  ensureSpace(doc, cursor, 34);
  cursor.y += 14;

  // Small accent bar to the left of the heading, echoing the sage
  // accent used for card icons/borders throughout the live dashboard -
  // a plain vector shape, not an icon glyph, so it can't mis-render.
  setColor(doc, "fill", COLORS.accent);
  doc.roundedRect(MARGIN, cursor.y - 11, 4, 16, 2, 2, "F");

  doc.setFont(FONT, "bold");
  doc.setFontSize(14);
  setColor(doc, "text", COLORS.primaryDark);
  doc.text(title, MARGIN + 12, cursor.y);

  cursor.y += 6;
  setColor(doc, "draw", COLORS.border);
  doc.setLineWidth(0.75);
  doc.line(MARGIN, cursor.y, PAGE_WIDTH - MARGIN, cursor.y);
  cursor.y += 16;
}

function addParagraph(doc, cursor, text, { fontSize = 10.5, color = COLORS.text, lineHeight = 14 } = {}) {
  if (!text) return;
  doc.setFont(FONT, "normal");
  doc.setFontSize(fontSize);
  setColor(doc, "text", color);

  const lines = doc.splitTextToSize(text, CONTENT_WIDTH);
  for (const line of lines) {
    ensureSpace(doc, cursor, lineHeight);
    doc.text(line, MARGIN, cursor.y);
    cursor.y += lineHeight;
  }
}

function addBulletList(doc, cursor, items) {
  const bulletIndent = 14;
  const maxWidth = CONTENT_WIDTH - bulletIndent;

  doc.setFont(FONT, "normal");
  doc.setFontSize(10.5);

  for (const item of items) {
    const lines = doc.splitTextToSize(item, maxWidth);
    ensureSpace(doc, cursor, lines.length * 14);

    setColor(doc, "text", COLORS.accent);
    doc.text("-", MARGIN, cursor.y);

    setColor(doc, "text", COLORS.text);
    lines.forEach((line, index) => {
      doc.text(line, MARGIN + bulletIndent, cursor.y + index * 14);
    });
    cursor.y += lines.length * 14 + 2;
  }
  cursor.y += 6;
}

// A "name - meta" title line followed by a wrapped description, used
// for hotels, restaurants and attractions alike (they're structurally
// the same "place" shape, same as InfoCard/AttractionCard on-screen).
function addPlaceEntry(doc, cursor, { title, meta, description }) {
  ensureSpace(doc, cursor, 30);

  doc.setFont(FONT, "bold");
  doc.setFontSize(11);
  setColor(doc, "text", COLORS.text);
  doc.text(title, MARGIN, cursor.y);

  if (meta) {
    const titleWidth = doc.getTextWidth(title);
    doc.setFont(FONT, "normal");
    doc.setFontSize(9.5);
    setColor(doc, "text", COLORS.textSecondary);
    doc.text(`  -  ${meta}`, MARGIN + titleWidth, cursor.y);
  }
  cursor.y += 14;

  addParagraph(doc, cursor, description, { fontSize: 9.5, color: COLORS.textSecondary, lineHeight: 12.5 });
  cursor.y += 10;
}

function addStatRow(doc, cursor, stats) {
  const visibleStats = stats.filter((stat) => stat.value);
  if (visibleStats.length === 0) return;

  const columnWidth = CONTENT_WIDTH / 2;
  const rowHeight = 34;

  visibleStats.forEach((stat, index) => {
    const column = index % 2;
    if (column === 0) ensureSpace(doc, cursor, rowHeight);

    const x = MARGIN + column * columnWidth;
    const y = cursor.y;

    doc.setFont(FONT, "normal");
    doc.setFontSize(8.5);
    setColor(doc, "text", COLORS.textMuted);
    doc.text(stat.label.toUpperCase(), x, y);

    doc.setFont(FONT, "bold");
    doc.setFontSize(10.5);
    setColor(doc, "text", COLORS.text);
    const lines = doc.splitTextToSize(stat.value, columnWidth - 12);
    doc.text(lines[0], x, y + 14);

    if (column === 1 || index === visibleStats.length - 1) {
      cursor.y += rowHeight;
    }
  });
  cursor.y += 4;
}

function drawCoverHeader(doc, destination, dayCount) {
  // A solid taupe banner across the top of page 1 - the same "hero"
  // color used for the live dashboard's primary buttons/gradient,
  // standing in for that hero section without needing to rasterize it.
  setColor(doc, "fill", COLORS.primary);
  doc.rect(0, 0, PAGE_WIDTH, 118, "F");

  setColor(doc, "text", COLORS.white);
  doc.setFont(FONT, "bold");
  doc.setFontSize(24);
  doc.text(destination || "Your Trip", MARGIN, 56);

  doc.setFont(FONT, "normal");
  doc.setFontSize(12);
  doc.text("AI-Generated Travel Plan", MARGIN, 78);

  const generatedOn = new Date().toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const durationLabel = dayCount ? `${dayCount}-Day Itinerary` : "Itinerary";
  doc.setFontSize(10);
  doc.text(`${durationLabel}  -  Generated ${generatedOn}`, MARGIN, 96);

  return 150; // starting y for the rest of page 1's content
}

function drawFooters(doc) {
  const pageCount = doc.getNumberOfPages();
  for (let page = 1; page <= pageCount; page += 1) {
    doc.setPage(page);
    setColor(doc, "draw", COLORS.border);
    doc.setLineWidth(0.5);
    doc.line(MARGIN, PAGE_HEIGHT - MARGIN, PAGE_WIDTH - MARGIN, PAGE_HEIGHT - MARGIN);

    doc.setFont(FONT, "normal");
    doc.setFontSize(8.5);
    setColor(doc, "text", COLORS.textMuted);
    doc.text("Wander - AI Trip Planner", MARGIN, PAGE_HEIGHT - MARGIN + 14);
    doc.text(`Page ${page} of ${pageCount}`, PAGE_WIDTH - MARGIN, PAGE_HEIGHT - MARGIN + 14, {
      align: "right",
    });
  }
}

/**
 * Generates and downloads a PDF summarizing the full trip plan.
 * @param {object} tripData - the exact object Dashboard.jsx receives.
 */
export function exportTripToPdf(tripData) {
  const {
    destination,
    overview,
    bestTimeToVisit,
    estimatedBudget,
    weather,
    currency,
    localLanguage,
    timeZone,
    emergencyNumbers,
    hotels,
    restaurants,
    attractions,
    itinerary,
    packingTips,
    travelTips,
  } = tripData ?? {};

  const doc = new jsPDF({ unit: "pt", format: "a4", compress: true });
  registerFont(doc);

  const dayCount = (itinerary ?? []).length;
  const cursor = { y: drawCoverHeader(doc, destination, dayCount) };

  addStatRow(doc, cursor, [
    { label: "Trip Duration", value: dayCount ? `${dayCount} Day${dayCount === 1 ? "" : "s"}` : null },
    { label: "Estimated Budget", value: estimatedBudget },
    { label: "Best Time to Visit", value: bestTimeToVisit },
    { label: "Weather", value: weather },
    { label: "Currency", value: currency },
    { label: "Local Language", value: localLanguage },
    { label: "Time Zone", value: timeZone },
  ]);

  if (overview) {
    cursor.y += 8;
    addSectionHeading(doc, cursor, "Overview");
    addParagraph(doc, cursor, overview);
  }

  if ((hotels ?? []).length > 0) {
    addSectionHeading(doc, cursor, "Recommended Hotels");
    hotels.forEach((hotel) =>
      addPlaceEntry(doc, cursor, {
        title: hotel.name,
        meta: hotel.priceRange,
        description: hotel.description,
      }),
    );
  }

  if ((restaurants ?? []).length > 0) {
    addSectionHeading(doc, cursor, "Restaurants");
    restaurants.forEach((restaurant) =>
      addPlaceEntry(doc, cursor, {
        title: restaurant.name,
        meta: [restaurant.cuisine, restaurant.priceRange].filter(Boolean).join("  -  "),
        description: restaurant.description,
      }),
    );
  }

  if ((attractions ?? []).length > 0) {
    addSectionHeading(doc, cursor, "Recommended Attractions");
    attractions.forEach((attraction) =>
      addPlaceEntry(doc, cursor, {
        title: attraction.name,
        meta: attraction.category,
        description: attraction.description,
      }),
    );
  }

  if ((itinerary ?? []).length > 0) {
    addSectionHeading(doc, cursor, "Day-Wise Itinerary");
    itinerary.forEach((day) => {
      ensureSpace(doc, cursor, 24);
      doc.setFont(FONT, "bold");
      doc.setFontSize(11.5);
      setColor(doc, "text", COLORS.primaryDark);
      doc.text(`Day ${day.day}: ${day.title}`, MARGIN, cursor.y);
      cursor.y += 16;
      addBulletList(doc, cursor, day.activities ?? []);
    });
  }

  const tipSections = [
    { title: "Travel Tips", tips: travelTips },
    { title: "Packing Tips", tips: packingTips },
    { title: "Emergency Numbers", tips: emergencyNumbers },
  ].filter((section) => (section.tips ?? []).length > 0);

  tipSections.forEach((section) => {
    addSectionHeading(doc, cursor, section.title);
    addBulletList(doc, cursor, section.tips);
  });

  drawFooters(doc);
  doc.save(`${sanitizeFileName(destination)}_Travel_Plan.pdf`);
}
