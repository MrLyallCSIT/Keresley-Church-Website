document.addEventListener('DOMContentLoaded', function() {
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

    var pdfModal = document.getElementById('pdfModal');
    var pdfContainer = document.getElementById('pdfCanvasContainer');
    var pdfSpinner = document.getElementById('pdfSpinner');
    var modalTitle = document.getElementById('pdfModalTitle');
    
    // Buttons
    var pdfDownloadBtn = document.getElementById('pdfDownloadBtn');
    var pdfPrintBtn = document.getElementById('pdfPrintBtn'); // New print button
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
                var viewport = page.getViewport({scale: scale}); 
                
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
                    // Create a local blob URL
                    var blobUrl = window.URL.createObjectURL(blob);
                    
                    // Inject an invisible iframe
                    var iframe = document.createElement('iframe');
                    iframe.style.display = 'none';
                    iframe.src = blobUrl;
                    document.body.appendChild(iframe);

                    // Wait for the iframe to load the PDF natively, then trigger print
                    iframe.onload = function() {
                        setTimeout(function() {
                            iframe.contentWindow.focus();
                            iframe.contentWindow.print();
                            
                            // Restore UI
                            pdfPrintBtn.innerHTML = originalText;
                            pdfPrintBtn.disabled = false;
                            
                            // Cleanup DOM after print dialog
                            setTimeout(function() {
                                window.URL.revokeObjectURL(blobUrl);
                                document.body.removeChild(iframe);
                            }, 5000);
                        }, 250); // Small buffer ensures the browser's PDF plugin is ready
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

    // Modal Trigger
    if (pdfModal) {
        pdfModal.addEventListener('show.bs.modal', function (event) {
            var triggerLink = event.relatedTarget;
            var newTitle = triggerLink.getAttribute('data-pdf-title');
            
            currentUrl = triggerLink.getAttribute('data-pdf-url');
            currentScale = 1.5; 
            currentPdf = null;
            
            currentFilename = currentUrl.substring(currentUrl.lastIndexOf('/') + 1) || 'document.pdf';
            
            if (modalTitle) modalTitle.textContent = newTitle;

            if (pdfSpinner) pdfSpinner.classList.remove('d-none');
            if (pdfContainer) {
                pdfContainer.classList.add('invisible');
                pdfContainer.innerHTML = ''; 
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
        });
    }
});