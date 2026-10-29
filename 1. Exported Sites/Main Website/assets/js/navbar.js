document.addEventListener('DOMContentLoaded', function() {
    // Get the full URL and the specific path, ignoring any # anchors or ? queries
    var currentUrl = window.location.href.split('?')[0].split('#')[0]; 
    var currentPath = window.location.pathname.toLowerCase(); 
    
    // Normalize the homepage path
    if (currentPath === '' || currentPath === '/index.html') {
        currentPath = '/';
    }

    var navLinks = document.querySelectorAll('#mainNav .nav-link');
    
    navLinks.forEach(function(link) {
        var activePath = link.getAttribute('data-active-path');
        var linkHref = link.getAttribute('href');
        
        // 1. Check custom dropdown folder paths first
        if (activePath && currentPath.includes(activePath.toLowerCase())) {
            link.classList.add('active');
            return; // Move to the next link
        }
        
        // 2. Check exact full URL match (Handles Contact perfectly)
        if (link.href && link.href.split('?')[0].split('#')[0] === currentUrl) {
            link.classList.add('active');
            return;
        }

        // 3. Strict fallback for the Homepage root '/'
        if (linkHref === '/' && currentPath === '/') {
            link.classList.add('active');
        }
    });
});