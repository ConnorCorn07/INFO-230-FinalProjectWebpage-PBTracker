// PBTracker script, shared by every page

"use strict";

const COUNTS_KEY = "pbtracker-home-counts";
const SORT_KEY = "pbtracker-sort";
const THEME_KEY = "pbtracker-theme";

// Storage can be blocked (private windows), so reading and saving never throw.
function load(key) {
	try {
		return JSON.parse(localStorage.getItem(key));
	} catch {
		return null;
	}
}

function save(key, value) {
	try {
		localStorage.setItem(key, JSON.stringify(value));
	} catch {
		// Saving is optional; the page still works without it.
	}
}

// Card counters (home page)

const counts = load(COUNTS_KEY) || {};

document.querySelectorAll(".card").forEach((card) => {
	const id = card.dataset.card;
	const output = card.querySelector(".count");

	// You can't own fewer than zero copies.
	function change(amount) {
		counts[id] = Math.max(0, (counts[id] || 0) + amount);
		output.textContent = counts[id];
		save(COUNTS_KEY, counts);
	}

	card.querySelector(".plus").addEventListener("click", () => change(1));
	card.querySelector(".minus").addEventListener("click", () => change(-1));
	output.textContent = counts[id] || 0;
});

// Sort sets (collection and series pages)

const sortBar = document.querySelector(".sort-bar");

if (sortBar) {
	const select = sortBar.querySelector("select");
	const seriesList = document.querySelector(".series-list");

	// Each option is "key-order", like "release-asc" or "name-desc".
	// The series are sorted first, then the sets inside each series.
	function sortSets() {
		const [key, order] = select.value.split("-");
		const flip = order === "desc" ? -1 : 1;
		// Name breaks ties, like two sets released on the same day.
		const value = (el) => el.dataset[key] + el.dataset.name;
		const compare = (a, b) => value(a).localeCompare(value(b)) * flip;

		[...seriesList.children].sort(compare).forEach((series) => {
			seriesList.append(series);
			const grid = series.querySelector(".card-grid");
			[...grid.children].sort(compare).forEach((set) => grid.append(set));
		});

		save(SORT_KEY, select.value);
	}

	select.value = load(SORT_KEY);
	if (select.selectedIndex < 0) select.selectedIndex = 0; // nothing saved yet

	select.addEventListener("change", sortSets);
	sortSets();
	sortBar.hidden = false; // only show sorting when JavaScript works
}

// Dark mode switch (every page)

const themeButton = document.querySelector(".theme-switch");

function setTheme(dark) {
	document.documentElement.dataset.theme = dark ? "dark" : "light";
	themeButton.setAttribute("aria-checked", dark);
}

setTheme(load(THEME_KEY) !== "light"); // dark unless light was picked
themeButton.hidden = false; // only show the switch when JavaScript works

themeButton.addEventListener("click", () => {
	const dark = themeButton.getAttribute("aria-checked") !== "true";
	setTheme(dark);
	save(THEME_KEY, dark ? "dark" : "light");
});