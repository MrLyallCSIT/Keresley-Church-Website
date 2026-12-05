document.addEventListener('DOMContentLoaded', function() {
    var pdfModal = document.getElementById('pdfModal');
    var pdfContainer = document.getElementById('pdfCanvasContainer');
    var pdfSpinner = document.getElementById('pdfSpinner');
    var modalTitle = document.getElementById('pdfModalTitle');

    // Buttons
    var pdfDownloadBtn = document.getElementById('pdfDownloadBtn');
    var pdfPrintBtn = document.getElementById('pdfPrintBtn');
    var btnZoomIn = document.getElementById('btnZoomIn');
    var btnZoomOut = document.getElementById('btnZoomOut');

    // Global state
    var currentPdf = null;
    var currentScale = 1.5;
    var currentUrl = '';
    var currentFilename = 'document.pdf';

    function renderPages(pdf, scale) {
        if (pdfSpinner) pdfSpinner.classList.remove('d-none');
        if (pdfContainer) {
            pdfContainer.classList.add('invisible');
            pdfContainer.innerHTML = '';
        }

        var pagePromises = [];
        for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
            pagePromises.push(pdf.getPage(pageNum).then(function(page) {
                var viewport = page.getViewport({ scale: scale });

                var canvas = document.createElement('canvas');
                canvas.className = 'mb-3 shadow-sm';
                canvas.style.maxWidth = '100%';
                canvas.style.height = 'auto';
                canvas.height = viewport.height;
                canvas.width = viewport.width;

                var context = canvas.getContext('2d');
                var renderContext = {
                    canvasContext: context,
                    viewport: viewport
                };

                pdfContainer.appendChild(canvas);
                return page.render(renderContext).promise;
            }));
        }

        Promise.all(pagePromises).then(function() {
            if (pdfSpinner) pdfSpinner.classList.add('d-none');
            if (pdfContainer) pdfContainer.classList.remove('invisible');
        });
    }

    // Zoom Controls
    if (btnZoomIn) {
        btnZoomIn.addEventListener('click', function() {
            if (currentPdf && currentScale < 3.0) {
                currentScale += 0.5;
                renderPages(currentPdf, currentScale);
            }
        });
    }

    if (btnZoomOut) {
        btnZoomOut.addEventListener('click', function() {
            if (currentPdf && currentScale > 0.5) {
                currentScale -= 0.5;
                renderPages(currentPdf, currentScale);
            }
        });
    }

    // Direct Download
    if (pdfDownloadBtn) {
        pdfDownloadBtn.addEventListener('click', function(e) {
            e.preventDefault();
            if (!currentUrl) return;

            var originalText = pdfDownloadBtn.innerHTML;
            pdfDownloadBtn.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Downloading...';
            pdfDownloadBtn.disabled = true;

            fetch(currentUrl)
                .then(response => response.blob())
                .then(blob => {
                    var blobUrl = window.URL.createObjectURL(blob);
                    var a = document.createElement('a');
                    a.style.display = 'none';
                    a.href = blobUrl;
                    a.download = currentFilename;
                    document.body.appendChild(a);
                    a.click();

                    window.URL.revokeObjectURL(blobUrl);
                    document.body.removeChild(a);
                    pdfDownloadBtn.innerHTML = originalText;
                    pdfDownloadBtn.disabled = false;
                })
                .catch(err => {
                    console.error('Download failed', err);
                    pdfDownloadBtn.innerHTML = 'Download Failed';
                    setTimeout(() => {
                        pdfDownloadBtn.innerHTML = originalText;
                        pdfDownloadBtn.disabled = false;
                    }, 3000);
                });
        });
    }

    // Direct Print via Hidden Iframe
    if (pdfPrintBtn) {
        pdfPrintBtn.addEventListener('click', function(e) {
            e.preventDefault();
            if (!currentUrl) return;

            var originalText = pdfPrintBtn.innerHTML;
            pdfPrintBtn.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Preparing...';
            pdfPrintBtn.disabled = true;

            fetch(currentUrl)
                .then(response => response.blob())
                .then(blob => {
                    var blobUrl = window.URL.createObjectURL(blob);

                    var iframe = document.createElement('iframe');
                    iframe.style.display = 'none';
                    iframe.src = blobUrl;
                    document.body.appendChild(iframe);

                    iframe.onload = function() {
                        setTimeout(function() {
                            iframe.contentWindow.focus();
                            iframe.contentWindow.print();

                            pdfPrintBtn.innerHTML = originalText;
                            pdfPrintBtn.disabled = false;

                            setTimeout(function() {
                                window.URL.revokeObjectURL(blobUrl);
                                document.body.removeChild(iframe);
                            }, 5000);
                        }, 250);
                    };
                })
                .catch(err => {
                    console.error('Print failed', err);
                    pdfPrintBtn.innerHTML = 'Print Failed';
                    setTimeout(() => {
                        pdfPrintBtn.innerHTML = originalText;
                        pdfPrintBtn.disabled = false;
                    }, 3000);
                });
        });
    }

    // Modal Trigger Handler
    function handleModalShow(event) {
        var triggerLink = event.relatedTarget;
        if (!triggerLink) {
            console.error('Modal was opened without a trigger element (event.relatedTarget is null).');
            return;
        }

        // Update title first so it always changes even if PDF loading fails
        var newTitle = triggerLink.getAttribute('data-pdf-title');
        if (modalTitle) {
            modalTitle.textContent = newTitle || 'Document';
        }

        currentUrl = triggerLink.getAttribute('data-pdf-url');
        if (!currentUrl) {
            console.error('Missing data-pdf-url attribute on trigger element:', triggerLink);
            if (pdfSpinner) pdfSpinner.classList.add('d-none');
            if (pdfContainer) {
                pdfContainer.innerHTML = '<div class="alert alert-danger m-3">No PDF URL provided.</div>';
                pdfContainer.classList.remove('invisible');
            }
            return;
        }

        currentScale = 1.5;
        currentPdf = null;
        currentFilename = currentUrl.substring(currentUrl.lastIndexOf('/') + 1) || 'document.pdf';

        if (pdfSpinner) pdfSpinner.classList.remove('d-none');
        if (pdfContainer) {
            pdfContainer.classList.add('invisible');
            pdfContainer.innerHTML = '';
        }

        if (typeof pdfjsLib === 'undefined') {
            if (pdfSpinner) pdfSpinner.classList.add('d-none');
            if (pdfContainer) {
                pdfContainer.innerHTML = '<div class="alert alert-danger m-3">PDF viewer library failed to load.</div>';
                pdfContainer.classList.remove('invisible');
            }
            return;
        }

        // Ensure workerSrc is set even if pdf.min.js loaded after DOMContentLoaded
        if (!pdfjsLib.GlobalWorkerOptions.workerSrc) {
            pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        }

        var loadingTask = pdfjsLib.getDocument(currentUrl);
        loadingTask.promise.then(function(pdf) {
            currentPdf = pdf;
            renderPages(currentPdf, currentScale);
        }).catch(function(error) {
            console.error('Error loading PDF:', error);
            if (pdfSpinner) pdfSpinner.classList.add('d-none');
            if (pdfContainer) {
                pdfContainer.innerHTML = '<div class="alert alert-danger m-3">Failed to load document.</div>';
                pdfContainer.classList.remove('invisible');
            }
        });
    }

    // Attach listener (supports both Bootstrap 5 and Bootstrap 4)
    if (pdfModal) {
        if (typeof window.jQuery !== 'undefined' && typeof window.bootstrap === 'undefined') {
            window.jQuery(pdfModal).on('show.bs.modal', handleModalShow);
        } else {
            pdfModal.addEventListener('show.bs.modal', handleModalShow);
        }
    }
});

window.addEventListener('load', function () {
  const modalEl = document.getElementById('seasonal-popup');
  if (modalEl && !modalEl.classList.contains('d-none')) {
    const myModal = new bootstrap.Modal(modalEl);
    setTimeout(function () {
      myModal.show();
    }, 150);
  }
});