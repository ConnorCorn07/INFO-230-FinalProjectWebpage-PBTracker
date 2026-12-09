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

// Card counters (home page and set checklist pages)

const counts = load(COUNTS_KEY) || {};
const cards = document.querySelectorAll("[data-card]");

cards.forEach((card) => {
	const id = card.dataset.card;
	const output = card.querySelector(".count");

	function show() {
		output.textContent = counts[id] || 0;
		card.classList.toggle("owned", counts[id] > 0);
	}

	// You can't own fewer than zero copies.
	function change(amount) {
		counts[id] = Math.max(0, (counts[id] || 0) + amount);
		save(COUNTS_KEY, counts);
		show();
		showProgress();
	}

	card.querySelector(".plus").addEventListener("click", () => change(1));
	card.querySelector(".minus").addEventListener("click", () => change(-1));
	show();
});

// Progress and filter (set checklist pages)

const tools = document.querySelector(".tracker-tools");

// How many different cards in the set you own at least one copy of.
function showProgress() {
	if (!tools) return;
	const owned = [...cards].filter((card) => counts[card.dataset.card] > 0).length;
	const percent = Math.floor((owned / cards.length) * 100);
	tools.querySelector(".owned-count").textContent = owned;
	tools.querySelector(".owned-percent").textContent = percent + "%";
	tools.querySelector(".set-progress").value = owned;
}

if (tools) {
	const show = tools.querySelector("#show");
	const sections = document.querySelectorAll(".tracker-section");
	const emptyNote = document.querySelector(".empty-note");

	// Only runs when the filter changes, so a card never vanishes right after you click it.
	function filterCards() {
		cards.forEach((card) => {
			const owned = counts[card.dataset.card] > 0;
			card.hidden = (show.value === "need" && owned) || (show.value === "own" && !owned);
		});

		// Hide a whole section when none of its cards are showing.
		let anyShowing = false;
		sections.forEach((section) => {
			const showing = section.querySelector(".tracker-card:not([hidden])") !== null;
			section.hidden = !showing;
			document.querySelector(`a[href="#${section.id}"]`).parentElement.hidden = !showing;
			anyShowing = anyShowing || showing;
		});
		emptyNote.hidden = anyShowing;
	}

	show.addEventListener("change", filterCards);
	showProgress();
	tools.hidden = false; // only show progress and the filter when JavaScript works
}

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