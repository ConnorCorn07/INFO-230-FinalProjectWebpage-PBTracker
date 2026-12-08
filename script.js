//HomeScript

"use strict";

const STORAGE_KEY = "pbtracker-home-counts";

// Read saved counts. Storage can be blocked (private windows),
// so fall back to an empty object if it fails.
function loadCounts() {
	try {
		return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
	} catch (error) {
		return {};
	}
}

function saveCounts(counts) {
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(counts));
	} catch (error) {
		// Saving is optional; the page still works without it.
	}
}

const counts = loadCounts();

document.querySelectorAll(".card").forEach(function (card) {
	const id = card.dataset.card;
	const output = card.querySelector(".count");
	const plus = card.querySelector(".plus");
	const minus = card.querySelector(".minus");

	function show() {
		output.textContent = counts[id] || 0;
	}

	plus.addEventListener("click", function () {
		counts[id] = (counts[id] || 0) + 1;
		saveCounts(counts);
		show();
	});

	minus.addEventListener("click", function () {
		// You can't own fewer than zero copies.
		counts[id] = Math.max(0, (counts[id] || 0) - 1);
		saveCounts(counts);
		show();
	});

	show();
});
// Dark mode switch

const THEME_KEY = "pbtracker-theme";
const themeButton = document.querySelector(".theme-switch");

function setTheme(dark) {
	if (dark) {
		document.documentElement.dataset.theme = "dark";
	} else {
		delete document.documentElement.dataset.theme;
	}
	themeButton.setAttribute("aria-checked", dark ? "true" : "false");
}

let savedTheme = null;
try {
	savedTheme = localStorage.getItem(THEME_KEY);
} catch (error) {
	// no saved theme
}

setTheme(savedTheme !== "light"); // dark unless light was picked
themeButton.hidden = false; // only show the button when JavaScript works

themeButton.addEventListener("click", function () {
	const dark = themeButton.getAttribute("aria-checked") !== "true";
	setTheme(dark);
	try {
		localStorage.setItem(THEME_KEY, dark ? "dark" : "light");
	} catch (error) {
		// saving is optional
	}
});

// FAQs: open the question a link points to, like faqs.html#install

function openFaqFromHash() {
	if (!location.hash) {
		return;
	}
	const target = document.getElementById(location.hash.slice(1));
	if (target && target.tagName === "DETAILS") {
		target.open = true;
	}
}

openFaqFromHash();
window.addEventListener("hashchange", openFaqFromHash);