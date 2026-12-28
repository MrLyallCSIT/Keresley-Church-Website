document.addEventListener('DOMContentLoaded', function () {
  const timeline = document.querySelector('.timeline-center');
  if (!timeline) return;

  const rows = Array.from(timeline.querySelectorAll(':scope > .row'));
  const decadesMap = new Map();

  // Group rows by decade using the first card found for each decade
  rows.forEach(function (row) {
    const title = row.querySelector('.card-title');
    if (!title) return;
    const match = title.textContent.match(/\d{4}/);
    if (!match) return;

    const year = parseInt(match[0], 10);
    const decade = Math.floor(year / 10) * 10;
    const id = 'decade-' + decade;

    if (!decadesMap.has(decade)) {
      row.id = id;
      decadesMap.set(decade, { id: id, label: decade + 's' });
    }
  });

  // Add "Present Day" pointing to the last row of the timeline
  if (rows.length > 0) {
    const lastRow = rows[rows.length - 1];
    if (!lastRow.id) {
      lastRow.id = 'decade-present';
    }
    decadesMap.set('present', { id: lastRow.id, label: 'Present Day' });
  }

  if (decadesMap.size === 0) return;

  // Custom smooth scroll helper (works even if CSS scroll-behavior fails)
  function smoothScrollTo(targetEl, offset = 90, duration = 600) {
    const startY = window.pageYOffset;
    const targetY = targetEl.getBoundingClientRect().top + startY - offset;
    const distance = targetY - startY;
    let startTime = null;

    function easeInOutCubic(t) {
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    function step(currentTime) {
      if (!startTime) startTime = currentTime;
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      window.scrollTo(0, startY + distance * easeInOutCubic(progress));
      if (elapsed < duration) {
        requestAnimationFrame(step);
      }
    }

    requestAnimationFrame(step);
  }

  // Build the fixed right-hand navigation menu
  const nav = document.createElement('nav');
  nav.className = 'timeline-decade-nav';
  nav.setAttribute('aria-label', 'Jump to decade');

  const links = [];
  decadesMap.forEach(function (entry) {
    const a = document.createElement('a');
    a.href = '#' + entry.id;
    a.textContent = entry.label;
    a.dataset.target = entry.id;

    a.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      const target = document.getElementById(entry.id);
      if (target) {
        smoothScrollTo(target, 90, 600); // 90px top offset, 600ms glide
      }
    });

    nav.appendChild(a);
    links.push(a);
  });

  document.body.appendChild(nav);

  // Highlight the active decade while scrolling
  const observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          links.forEach(function (link) {
            link.classList.toggle('active', link.dataset.target === entry.target.id);
          });
        }
      });
    },
    { rootMargin: '-25% 0px -65% 0px' }
  );

  decadesMap.forEach(function (entry) {
    const el = document.getElementById(entry.id);
    if (el) observer.observe(el);
  });
});