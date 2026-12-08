// PBTracker script, shared by every page

"use strict";

const COUNTS_KEY = "pbtracker-home-counts";
const THEME_KEY = "pbtracker-theme";

// Storage can be blocked (private windows), so reading and saving never throw.
function load(key) {
	try {
		return JSON.parse(localStorage.getItem(key));
	} catch (error) {
		return null;
	}
}

function save(key, value) {
	try {
		localStorage.setItem(key, JSON.stringify(value));
	} catch (error) {
		// Saving is optional; the page still works without it.
	}
}

// Card counters (home page)

const counts = load(COUNTS_KEY) || {};

document.querySelectorAll(".card").forEach(function (card) {
	const id = card.dataset.card;
	const output = card.querySelector(".count");

	function change(amount) {
		// You can't own fewer than zero copies.
		counts[id] = Math.max(0, (counts[id] || 0) + amount);
		save(COUNTS_KEY, counts);
		output.textContent = counts[id];
	}

	card.querySelector(".plus").addEventListener("click", function () {
		change(1);
	});

	card.querySelector(".minus").addEventListener("click", function () {
		change(-1);
	});

	output.textContent = counts[id] || 0;
});

// Dark mode switch (every page)

const themeButton = document.querySelector(".theme-switch");

function setTheme(dark) {
	document.documentElement.dataset.theme = dark ? "dark" : "light";
	themeButton.setAttribute("aria-checked", dark);
}

setTheme(load(THEME_KEY) !== "light"); // dark unless light was picked
themeButton.hidden = false; // only show the switch when JavaScript works

themeButton.addEventListener("click", function () {
	const dark = themeButton.getAttribute("aria-checked") !== "true";
	setTheme(dark);
	save(THEME_KEY, dark ? "dark" : "light");
});