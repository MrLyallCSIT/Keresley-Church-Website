document.addEventListener('DOMContentLoaded', function () {
  const modalEl = document.getElementById('timelineLightbox');
  if (!modalEl) return;

  const lightboxModal = new bootstrap.Modal(modalEl);
  const lightboxImg = document.getElementById('lightboxImage');
  const lightboxYear = document.getElementById('lightboxYear');
  const lightboxDescription = document.getElementById('lightboxDescription');

  document.querySelectorAll('.timeline-card-img').forEach(function (img) {
    img.addEventListener('click', function () {
      const card = img.closest('.card');
      const titleEl = card ? card.querySelector('.card-title') : null;
      const textEl = card ? card.querySelector('.card-text') : null;

      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt || '';
      lightboxYear.textContent = titleEl ? titleEl.textContent : '';
      lightboxDescription.textContent = textEl ? textEl.textContent : (img.alt || '');

      lightboxModal.show();
    });
  });
});