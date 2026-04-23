console.log("Welcome to Bharathraj's Portfolio!");

// Unified handler for Demo buttons
document.addEventListener('DOMContentLoaded', function () {
	var demoButtons = document.querySelectorAll('.btn.secondary');
	demoButtons.forEach(function (btn) {
		btn.addEventListener('click', function (e) {
			e.preventDefault();
			// If the button provides a data-img, open that image in a new tab
			var imgPath = btn.getAttribute('data-img');
			if (imgPath && !btn.getAttribute('data-toggle')) {
				window.open(imgPath, '_blank');
				return;
			}

			// If the button toggles a class on its project image, do that
			var toggleClass = btn.getAttribute('data-toggle');
			if (toggleClass) {
				var card = btn.closest('.project-card');
				var img = card ? card.querySelector('img') : null;
				if (img) img.classList.toggle(toggleClass);
			}
		});
	});
});
