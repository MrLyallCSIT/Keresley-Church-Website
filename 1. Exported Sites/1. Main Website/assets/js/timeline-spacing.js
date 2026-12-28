document.addEventListener('DOMContentLoaded', function () {
  const rows = Array.from(document.querySelectorAll('.timeline-center > .row'));

  // Tweak these numbers to adjust the feel of the timeline:
  const pxPerYear = 22;      // Vertical space added per year of difference
  const baseOverlap = -140;  // Negative offset so 0-1 year gaps overlap vertically
  const minGap = -160;       // Closest two consecutive opposite-side cards can get
  const maxGap = 180;        // Maximum gap so large jumps (e.g. 16 yrs) aren't too empty

  function extractYear(row) {
    const title = row.querySelector('.card-title');
    if (!title) return null;
    const match = title.textContent.match(/\d{4}/);
    return match ? parseInt(match[0], 10) : null;
  }

  for (let i = 0; i < rows.length - 1; i++) {
    const currentYear = extractYear(rows[i]);
    const nextYear = extractYear(rows[i + 1]);

    if (currentYear !== null && nextYear !== null) {
      const diff = Math.max(0, nextYear - currentYear);
      const rawGap = baseOverlap + (diff * pxPerYear);
      const clampedGap = Math.max(minGap, Math.min(maxGap, rawGap));
      rows[i].style.setProperty('--year-gap', clampedGap + 'px');
    }
  }

  // Keep clean breathing room before the "Present Day" badge
  if (rows.length > 0) {
    rows[rows.length - 1].style.setProperty('--year-gap', '3rem');
  }
});