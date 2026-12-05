document.addEventListener('DOMContentLoaded', function() {

	const scrollToTopButtons = document.querySelectorAll(".scroll-top-btn");

	for (let scrollToTopButton of scrollToTopButtons) {
		scrollToTopButton.addEventListener("click", scrollToTop);
	}

	function scrollToTop() {
		window.scrollTo({
			top: 0,
			left: 0,
			behavior: "smooth"
		});
	}

	function updateScrollToTopButtonsVisibility() {

		for (const scrollToTopButton of scrollToTopButtons) {
			let scrollThreshold = parseInt(scrollToTopButton.getAttribute("data-scroll-threshold"), 10);
			scrollThreshold = isNaN(scrollThreshold) ? -1 : scrollThreshold;

			if (window.scrollY > scrollThreshold) {
				scrollToTopButton.classList.add("scroll-top-btn-show");
			} else {
				scrollToTopButton.classList.remove("scroll-top-btn-show");
			}
		}
	}

	updateScrollToTopButtonsVisibility();
	window.addEventListener("scroll", updateScrollToTopButtonsVisibility);
}, false);