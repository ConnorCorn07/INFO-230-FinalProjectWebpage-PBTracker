// PBTracker collection page: turns each set name into a tile, then sorts them.
// Only collection.html loads this file, after script.js (it uses load and save from there).

"use strict";

const SORT_KEY = "pbtracker-sort";

// Turns "Delta Reign" into "delta-reign" and "Pokémon GO" into "pokemon-go", to match the page file names.
function fileName(name) {
	return name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

// "2026-11-06" becomes "Nov 6, 2026". UTC keeps the date from slipping a day in other time zones.
const dateFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

// Build the tiles

const seriesList = document.querySelector(".series-list");

[...seriesList.children].forEach((series) => {
	const list = series.querySelector(".card-grid");
	const pages = list.dataset.pages; // folder with one checklist page per set
	const comingSoon = list.dataset.page; // or one "coming soon" page for the whole series
	const logos = "images/series/" + fileName(series.querySelector("h2").textContent) + "/"; // like "images/series/mega-evolution/"

	[...list.children].forEach((set) => {
		const name = set.textContent.trim();
		const release = set.dataset.release;

		// Sets with a page become links. The rest are plain tiles.
		// A set with its own data-page links there, even in a series that still uses one "coming soon" page.
		const href = set.dataset.page || (pages ? pages + fileName(name) + ".html" : comingSoon);
		const tile = document.createElement(href ? "a" : "div");
		tile.className = "set-tile";
		if (href) tile.href = href;

		// Each set's logo is in its series folder and named after it, like "mega-evolution/delta-reign.webp". Sets that are still to come say "Coming" instead of "Released".
		const date = new Date(release);
		tile.innerHTML = `
			<img src="${logos}${fileName(name)}.webp" alt="" width="600" height="400" loading="lazy">
			<span class="set-name"></span>
			<span class="set-note">${date > new Date() ? "Coming" : "Released"} <time datetime="${release}">${dateFormat.format(date)}</time></span>`;
		tile.querySelector(".set-name").textContent = name; // set as text, so names like "Sun & Moon" show exactly as typed

		// Sets without a logo yet show the placeholder.
		const logo = tile.querySelector("img");
		logo.addEventListener("error", () => (logo.src = "images/set-placeholder.webp"), { once: true });

		set.dataset.name = name;
		set.replaceChildren(tile);
	});

	// A series sorts by its name and the release date of its oldest set.
	series.dataset.name = series.querySelector("h2").textContent;
	series.dataset.release = [...list.children].map((set) => set.dataset.release).sort()[0];
});

// Sort the series, then the sets inside each series

const select = document.querySelector("#sort");

function sortSets() {
	const [key, order] = select.value.split("-");
	const flip = order === "desc" ? -1 : 1;
	// Name breaks ties, like two sets released on the same day.
	const value = (el) => el.dataset[key] + el.dataset.name;
	const compare = (a, b) => value(a).localeCompare(value(b)) * flip;

	[...seriesList.children].sort(compare).forEach((series) => {
		seriesList.append(series);
		const list = series.querySelector(".card-grid");
		[...list.children].sort(compare).forEach((set) => list.append(set));
	});

	save(SORT_KEY, select.value);
}

select.value = load(SORT_KEY);
if (select.selectedIndex < 0) select.selectedIndex = 0; // nothing saved yet

select.addEventListener("change", sortSets);
sortSets();
document.querySelector(".sort-bar").hidden = false; // only show sorting when JavaScript works