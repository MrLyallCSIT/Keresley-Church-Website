document.addEventListener('DOMContentLoaded', function () {
  const BASE_URL = 'https://archives.keresley.church/magazines';
  const DATA_URL = `${BASE_URL}/magazines.json`;
  const THUMB_BASE_URL = '/assets/img/history/magazines';

  const MONTH_NAMES = {
    '01': 'January', '02': 'February', '03': 'March', '04': 'April',
    '05': 'May', '06': 'June', '07': 'July', '08': 'August',
    '09': 'September', '10': 'October', '11': 'November', '12': 'December'
  };

  // Special issue labels for non-standard month codes
  const SPECIAL_ISSUES = {
    '201503': 'Easter 2015'
  };

  // Actual gaps based on your magazines.json inventory
  const GAP_ITEMS = [
    {
      decade: '1900s',
      decades: ['1900s', '1910s'],
      year: '1909-1913',
      sortKey: 190901,
      pillLabel: '1909-1913',
      title: '1909 - 1913 (Missing)',
      text: 'Currently missing from our archive. Do you have a copy? Contact us.',
      badge: 'Missing',
      search: '1909 1910 1911 1912 1913 missing'
    },
    {
      decade: '1920s',
      year: '1920',
      sortKey: 192001,
      pillLabel: '1920',
      title: '1920 (Missing)',
      text: 'Currently missing from our archive. Contact us if you have copies.',
      badge: 'Missing',
      search: '1920 missing'
    },
    {
      decade: '1920s',
      year: '1923',
      sortKey: 192301,
      pillLabel: '1923',
      title: '1923 (Missing)',
      text: 'Currently missing from our archive. Contact us if you have copies.',
      badge: 'Missing',
      search: '1923 missing'
    },
    {
      decade: '1930s',
      year: '1931',
      sortKey: 193101,
      pillLabel: '1931',
      title: '1931 (Missing)',
      text: 'No digitised issues available for 1931.',
      badge: 'Missing',
      search: '1931 missing'
    },
    {
      decade: '1930s',
      year: '1933',
      sortKey: 193301,
      pillLabel: '1933',
      title: '1933 (Missing)',
      text: 'No digitised issues available for 1933.',
      badge: 'Missing',
      search: '1933 missing'
    },
    {
      decade: '1940s',
      year: '1941-2005',
      sortKey: 194101,
      pillLabel: '1941-2005',
      title: 'Dec 1940 - Nov 2006',
      text: 'No digitised issues currently available for this period.',
      badge: 'Gap',
      search: '1941 1950 1960 1970 1980 1990 2000 2005 gap'
    }
  ];

  const grid = document.getElementById('magGrid');
  const pillsContainer = document.getElementById('decadePills');
  const searchInput = document.getElementById('magSearch');
  if (!grid || !pillsContainer) return;

  pillsContainer.style.display = '';

  // Create the sliding year-drawer right below #decadePills
  let yearDrawer = document.getElementById('magYearDrawer');
  if (!yearDrawer) {
    yearDrawer = document.createElement('div');
    yearDrawer.id = 'magYearDrawer';
    yearDrawer.className = 'mag-year-drawer mb-4';
    yearDrawer.innerHTML = '<div class="mag-year-drawer-inner"><ul class="nav nav-pills flex-wrap gap-2 mb-0" id="magYearPills"></ul></div>';
    pillsContainer.insertAdjacentElement('afterend', yearDrawer);
  }
  const yearPillsContainer = yearDrawer.querySelector('#magYearPills');

  // Create pagination controls bar right below #magGrid
  let paginationBar = document.getElementById('magPaginationBar');
  if (!paginationBar) {
    paginationBar = document.createElement('div');
    paginationBar.id = 'magPaginationBar';
    paginationBar.className = 'd-flex flex-column flex-md-row align-items-center justify-content-between gap-3 mt-4 pt-3 border-top';
    paginationBar.innerHTML = `
      <div class="small text-body-secondary" id="magPageInfo"></div>
      <nav aria-label="Magazine archive pages">
        <ul class="pagination pagination-sm mb-0 flex-wrap justify-content-center" id="magPagination"></ul>
      </nav>
      <div class="d-flex align-items-center gap-2">
        <label for="magPerPage" class="small text-body-secondary mb-0 text-nowrap">Per page:</label>
        <select id="magPerPage" class="form-select form-select-sm w-auto">
          <option value="6">6</option>
          <option value="12" selected>12</option>
          <option value="18">18</option>
          <option value="24">24</option>
          <option value="48">48</option>
          <option value="all">All</option>
        </select>
      </div>
    `;
    grid.insertAdjacentElement('afterend', paginationBar);
  }

  const pageInfoEl = paginationBar.querySelector('#magPageInfo');
  const paginationEl = paginationBar.querySelector('#magPagination');
  const perPageSelect = paginationBar.querySelector('#magPerPage');

  function renderArchive(magazineIssues) {
    const cards = [];
    // Map decade -> Map(yearKey -> { label, isGap, sortVal })
    const decadeMap = new Map();

    function ensureDecade(dec) {
      if (!decadeMap.has(dec)) decadeMap.set(dec, new Map());
    }

    // 1. Build issue cards wired to your existing lightbox-modal.js (#pdfModal)
    Object.keys(magazineIssues).sort((a, b) => Number(a) - Number(b)).forEach(function (year) {
      const decade = Math.floor(parseInt(year, 10) / 10) * 10 + 's';
      ensureDecade(decade);
      decadeMap.get(decade).set(year, { label: year, isGap: false, sortVal: Number(year) });

      magazineIssues[year].forEach(function (mm) {
        const paddedMonth = String(mm).padStart(2, '0');
        const key = `${year}${paddedMonth}`;
        const monthName = MONTH_NAMES[paddedMonth] || paddedMonth;
        const displayTitle = SPECIAL_ISSUES[key] || `${monthName} ${year}`;
        const pdfUrl = `${BASE_URL}/${year}/${key}-Magazine.pdf`;
        const thumbUrl = `${THUMB_BASE_URL}/${year}/${key}.webp`;

        const col = document.createElement('div');
        col.className = 'col-6 col-md-4 col-lg-3 mag-item';
        col.dataset.decade = decade;
        col.dataset.year = year;
        col.dataset.sortKey = key;
        col.dataset.search = `${year} ${monthName.toLowerCase()} ${displayTitle.toLowerCase()} ${key}`;
        col.innerHTML = `
          <div class="card h-100 shadow-sm text-center overflow-hidden">
            <img src="${thumbUrl}"
                 alt="${displayTitle} cover"
                 class="card-img-top mag-cover-img bg-body-tertiary mag-open-pdf"
                 data-pdf-title="Parish Magazine - ${displayTitle}"
                 data-pdf-url="${pdfUrl}"
                 loading="lazy"
                 onerror="this.style.display='none'">
            <div class="card-body d-flex flex-column justify-content-between">
              <div>
                <span class="badge bg-secondary-subtle text-secondary-emphasis mb-2">${year}</span>
                <h3 class="h6 card-title fw-bold mb-3">${displayTitle}</h3>
              </div>
              <button type="button"
                      class="btn btn-sm btn-primary w-100 mag-open-pdf"
                      data-pdf-title="Parish Magazine - ${displayTitle}"
                      data-pdf-url="${pdfUrl}">
                Read Issue
              </button>
            </div>
          </div>
        `;
        cards.push(col);
      });
    });

    // 2. Build missing/gap cards inside their matching decades
    GAP_ITEMS.forEach(function (gap) {
      const targetDecades = gap.decades || [gap.decade];
      const startYear = parseInt(gap.year.match(/\d{4}/)[0], 10);

      targetDecades.forEach(function (dec) {
        ensureDecade(dec);
        decadeMap.get(dec).set(gap.year, {
          label: `${gap.pillLabel} (${gap.badge})`,
          isGap: true,
          sortVal: startYear
        });
      });

      const col = document.createElement('div');
      col.className = 'col-6 col-md-4 col-lg-3 mag-item';
      col.dataset.decade = gap.decade;
      col.dataset.decades = targetDecades.join(',');
      col.dataset.year = gap.year;
      col.dataset.sortKey = String(gap.sortKey);
      col.dataset.search = gap.search.toLowerCase();
      col.innerHTML = `
        <div class="card h-100 bg-warning-subtle border-warning-subtle text-center">
          <div class="card-body d-flex flex-column justify-content-center">
            <span class="badge bg-warning text-dark mb-2 mx-auto">${gap.badge}</span>
            <h3 class="h6 fw-bold mb-1 text-body-emphasis">${gap.title}</h3>
            <p class="small text-body-secondary mb-0">${gap.text}</p>
          </div>
        </div>
      `;
      cards.push(col);
    });

    // Sort all cards chronologically by YYYYMM so missing/gap cards appear in place
    cards.sort(function (a, b) {
      return Number(a.dataset.sortKey) - Number(b.dataset.sortKey);
    });

    cards.forEach(c => grid.appendChild(c));

    // State
    let activeDecade = 'all';
    let activeYear = 'all';
    let currentPage = 1;
    let itemsPerPage = 12;

    function triggerFade(el) {
      el.classList.remove('mag-animate');
      void el.offsetWidth;
      el.classList.add('mag-animate');
    }

    function renderPaginationControls(totalMatches, totalPages) {
      paginationEl.innerHTML = '';

      if (totalMatches === 0) {
        pageInfoEl.textContent = 'No matching items found.';
        return;
      }

      if (itemsPerPage === 'all') {
        pageInfoEl.textContent = `Showing all ${totalMatches} items`;
        return;
      }

      const startIdx = (currentPage - 1) * itemsPerPage + 1;
      const endIdx = Math.min(currentPage * itemsPerPage, totalMatches);
      pageInfoEl.textContent = `Showing ${startIdx}-${endIdx} of ${totalMatches} items`;

      if (totalPages <= 1) return;

      function createPageItem(label, targetPage, isDisabled, isActive, ariaLabel) {
        const li = document.createElement('li');
        li.className = 'page-item' + (isDisabled ? ' disabled' : '') + (isActive ? ' active' : '');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'page-link';
        btn.textContent = label;
        if (ariaLabel) btn.setAttribute('aria-label', ariaLabel);
        if (isActive) btn.setAttribute('aria-current', 'page');

        if (!isDisabled && !isActive && targetPage !== null) {
          btn.addEventListener('click', function () {
            currentPage = targetPage;
            filterMagazines(false);
            // Smoothly scroll back to the top of the filter/grid area
            pillsContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
          });
        }
        li.appendChild(btn);
        return li;
      }

      // Previous
      paginationEl.appendChild(createPageItem('Previous', currentPage - 1, currentPage === 1, false, 'Previous page'));

      // Page numbers with compact ellipses
      const pageNumbers = new Set([1, totalPages, currentPage, currentPage - 1, currentPage + 1]);
      const sortedPages = Array.from(pageNumbers)
        .filter(p => p >= 1 && p <= totalPages)
        .sort((a, b) => a - b);

      let prevPage = 0;
      sortedPages.forEach(function (p) {
        if (p - prevPage > 1) {
          const ellipsis = document.createElement('li');
          ellipsis.className = 'page-item disabled';
          ellipsis.innerHTML = '<span class="page-link">&hellip;</span>';
          paginationEl.appendChild(ellipsis);
        }
        paginationEl.appendChild(createPageItem(String(p), p, false, p === currentPage, `Page ${p}`));
        prevPage = p;
      });

      // Next
      paginationEl.appendChild(createPageItem('Next', currentPage + 1, currentPage === totalPages, false, 'Next page'));
    }

    function filterMagazines(resetPage = true) {
      if (resetPage) currentPage = 1;

      const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
      const matched = [];

      cards.forEach(function (item) {
        const itemDecades = item.dataset.decades ? item.dataset.decades.split(',') : [item.dataset.decade];
        const matchesDecade = activeDecade === 'all' || itemDecades.includes(activeDecade);
        const matchesYear = activeYear === 'all' || item.dataset.year === activeYear;
        const matchesSearch = !query || item.dataset.search.includes(query);

        if (matchesDecade && matchesYear && matchesSearch) {
          matched.push(item);
        } else {
          item.style.display = 'none';
        }
      });

      const totalMatches = matched.length;
      const totalPages = itemsPerPage === 'all' ? 1 : Math.max(1, Math.ceil(totalMatches / itemsPerPage));
      if (currentPage > totalPages) currentPage = totalPages;

      const start = itemsPerPage === 'all' ? 0 : (currentPage - 1) * itemsPerPage;
      const end = itemsPerPage === 'all' ? totalMatches : start + itemsPerPage;

      matched.forEach(function (item, idx) {
        if (idx >= start && idx < end) {
          const wasHidden = item.style.display === 'none';
          item.style.display = '';
          if (wasHidden) triggerFade(item);
        } else {
          item.style.display = 'none';
        }
      });

      renderPaginationControls(totalMatches, totalPages);
    }

    function populateYearDrawer(decade) {
      yearPillsContainer.innerHTML = '';

      // "All in decade" pill
      const allLi = document.createElement('li');
      allLi.className = 'nav-item';
      const allBtn = document.createElement('button');
      allBtn.type = 'button';
      allBtn.className = 'btn btn-sm btn-primary mag-year-btn';
      allBtn.textContent = `All ${decade}`;
      allBtn.addEventListener('click', function () {
        activeYear = 'all';
        highlightYearBtn(allBtn);
        filterMagazines(true);
      });
      allLi.appendChild(allBtn);
      yearPillsContainer.appendChild(allLi);

      const yearsInDecade = Array.from(decadeMap.get(decade).entries())
        .sort((a, b) => a[1].sortVal - b[1].sortVal);

      yearsInDecade.forEach(function ([yearKey, meta]) {
        const li = document.createElement('li');
        li.className = 'nav-item';
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `btn btn-sm ${meta.isGap ? 'btn-outline-warning text-body-emphasis is-gap' : 'btn-outline-secondary'} mag-year-btn`;
        btn.textContent = meta.label;
        btn.addEventListener('click', function () {
          activeYear = yearKey;
          highlightYearBtn(btn);
          filterMagazines(true);
        });
        li.appendChild(btn);
        yearPillsContainer.appendChild(li);
      });
    }

    function highlightYearBtn(selectedBtn) {
      yearPillsContainer.querySelectorAll('.mag-year-btn').forEach(function (b) {
        if (b === selectedBtn) {
          b.classList.remove('btn-outline-secondary', 'btn-outline-warning');
          b.classList.add('btn-primary', 'text-white');
        } else {
          b.classList.remove('btn-primary', 'text-white');
          b.classList.add(b.classList.contains('is-gap') ? 'btn-outline-warning' : 'btn-outline-secondary');
        }
      });
    }

    // 3. Build Decade Pills (click to expand the year drawer)
    const sortedDecades = ['all', ...Array.from(decadeMap.keys()).sort()];
    pillsContainer.innerHTML = '';

    sortedDecades.forEach(function (dec) {
      const li = document.createElement('li');
      li.className = 'nav-item';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'nav-link mag-decade-btn' + (dec === 'all' ? ' active' : '');
      btn.dataset.decade = dec;
      btn.textContent = dec === 'all' ? 'All Decades' : dec;

      btn.addEventListener('click', function () {
        pillsContainer.querySelectorAll('.mag-decade-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        activeDecade = dec;
        activeYear = 'all';

        if (dec === 'all') {
          yearDrawer.classList.remove('is-open');
        } else {
          populateYearDrawer(dec);
          yearDrawer.classList.add('is-open');
        }

        filterMagazines(true);
      });

      li.appendChild(btn);
      pillsContainer.appendChild(li);
    });

    if (searchInput) {
      searchInput.addEventListener('input', function () {
        filterMagazines(true);
      });
    }

    if (perPageSelect) {
      perPageSelect.addEventListener('change', function () {
        itemsPerPage = this.value === 'all' ? 'all' : parseInt(this.value, 10);
        filterMagazines(true);
      });
    }

    // 4. Safely open your existing #pdfModal when clicking either the cover image or the button
    grid.addEventListener('click', function (e) {
      const trigger = e.target.closest('.mag-open-pdf');
      if (!trigger) return;

      const pdfModalEl = document.getElementById('pdfModal');
      if (!pdfModalEl) {
        console.error('Could not find #pdfModal on this page. Add your PDF modal HTML to this page.');
        return;
      }

      const modal = bootstrap.Modal.getOrCreateInstance(pdfModalEl);
      modal.show(trigger);
    });

    // Initial render
    filterMagazines(true);
  }

  // Fetch the external JSON file
  grid.innerHTML = '<div class="col-12 text-center py-4 text-muted">Loading magazine archive...</div>';

  fetch(DATA_URL)
    .then(function (response) {
      if (!response.ok) throw new Error('Network response was not ok');
      return response.json();
    })
    .then(function (data) {
      grid.innerHTML = '';
      renderArchive(data);
    })
    .catch(function (err) {
      console.error('Failed to load magazines.json:', err);
      grid.innerHTML = '<div class="col-12"><div class="alert alert-danger">Unable to load the magazine archive list. Please try again later.</div></div>';
    });
});