(function($) {

    $('.multilevel .dropdown-menu > *').on('mouseenter click', function(e) {
        var elem = $(this);
        var isCollapsed = elem.closest('.navbar-collapse').hasClass('show');

        // Ignore hover completely when the mobile/collapsed menu is open
        if (e.type === 'mouseenter' && isCollapsed) {
            return;
        }

        let menu = elem.find('.dropdown-menu').first();
        var isAlreadyOpen = menu.hasClass('show');

        // Hide all other dropdowns
        elem.parent().find('.dropdown-menu').removeClass('show');

        // Show the corresponding menu (or toggle it closed if tapped again on mobile)
        if (menu.length) {
            if (!(e.type === 'click' && isCollapsed && isAlreadyOpen)) {
                menu.addClass('show');
            }
            e.stopPropagation();
        }
    });

    $('body').click(function() {
        // When the body is clicked, hide all multilevel dropdowns.
        $('.multilevel .dropdown-menu').removeClass('show');
    });

})(jQuery);