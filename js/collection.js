// PBTracker collection page: turns each set name into a row, sorts them, and keeps track of favorite sets.
// Only collection.html loads this file, after script.js (it uses load and save from there).

"use strict";

const SORT_KEY = "pbtracker-sort";
const FAVORITES_KEY = "pbtracker-favorites";

// Turns "Delta Reign" into "delta-reign" and "Pokémon GO" into "pokemon-go", to match the page file names.
function fileName(name) {
	return name.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

// "2026-11-06" becomes "November 6, 2026". UTC keeps the date from slipping a day in other time zones.
const dateFormat = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });

// Favorites are saved as a list of set IDs, like "mega-evolution/delta-reign".
const favorites = new Set(load(FAVORITES_KEY) || []);

// Outline star for the favorite buttons. CSS fills it in when the set is a favorite.
const STAR = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.7 6.3.9-4.6 4.4 1.1 6.3L12 17.1l-5.6 3 1.1-6.3-4.6-4.4 6.3-.9z"/></svg>`;

// Build the rows

const seriesList = document.querySelector(".series-list");

[...seriesList.children].forEach((series) => {
	const list = series.querySelector(".set-list");
	const pages = list.dataset.pages; // folder with one checklist page per set
	const comingSoon = list.dataset.page; // or one "coming soon" page for the whole series
	const seriesName = series.querySelector("h2 img").alt; // the series logo's alt text, like "Mega Evolution"
	const seriesFolder = fileName(seriesName); // like "mega-evolution"

	[...list.children].forEach((set) => {
		const name = set.textContent.trim();
		const file = fileName(name); // like "delta-reign"
		const release = set.dataset.release;
		const id = seriesFolder + "/" + file;

		// Sets with a page become links. The rest are plain rows.
		// A set with its own data-page links there, even in a series that still uses one "coming soon" page.
		const href = set.dataset.page || (pages ? pages + file + ".html" : comingSoon);
		const tile = document.createElement(href ? "a" : "div");
		tile.className = "set-tile";
		if (href) tile.href = href;

		// Logo on the left, then the name, release date, and backstory on the right. Sets that are still to come say "Coming" instead of "Released".
		const date = new Date(release);
		tile.innerHTML = `
			<span class="set-logo"><img src="images/series/${seriesFolder}/${file}.webp" width="600" height="400" loading="lazy"></span>
			<span class="set-info">
				<span class="set-name"></span>
				<span class="set-note">${date > new Date() ? "Coming" : "Released"} <time datetime="${release}">${dateFormat.format(date)}</time></span>
				<span class="set-about"></span>
			</span>`;
		// set as text, so names like "Sun & Moon" show exactly as typed
		tile.querySelector(".set-name").textContent = name;
		tile.querySelector(".set-about").textContent = set.dataset.about || "";

		// Sets without a logo yet show the placeholder.
		const logo = tile.querySelector("img");
		logo.alt = name + " logo"; // set as a property, so names with quotes or & stay exact
		logo.addEventListener("error", () => (logo.src = "images/set-placeholder.webp"), { once: true });

		// The star sits beside the link, not inside it, so pressing it never opens the set.
		const star = document.createElement("button");
		star.type = "button";
		star.className = "favorite-button";
		star.setAttribute("aria-label", "Favorite " + name);
		star.innerHTML = STAR;
		star.setAttribute("aria-pressed", favorites.has(id));

		star.addEventListener("click", () => {
			if (favorites.has(id)) favorites.delete(id);
			else favorites.add(id);
			star.setAttribute("aria-pressed", favorites.has(id));
			save(FAVORITES_KEY, [...favorites]);
		});

		set.dataset.name = name;
		set.dataset.id = id;
		set.replaceChildren(tile, star);
	});

	// A series sorts by its name and the release date of its oldest set.
	series.dataset.name = seriesName;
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
		const list = series.querySelector(".set-list");
		[...list.children].sort(compare).forEach((set) => list.append(set));
	});

	save(SORT_KEY, select.value);
}

select.value = load(SORT_KEY);
if (select.selectedIndex < 0) select.selectedIndex = 0; // nothing saved yet

select.addEventListener("change", sortSets);
sortSets();

// Favorites button: show only favorite sets, or everything again.
// Only runs when the button is pressed, so a set never vanishes right after you unstar it.

const favoritesButton = document.querySelector(".favorites-filter");
const emptyNote = document.querySelector(".empty-note");

function filterFavorites() {
	const only = favoritesButton.getAttribute("aria-pressed") === "true";

	[...seriesList.children].forEach((series) => {
		const sets = [...series.querySelector(".set-list").children];
		sets.forEach((set) => (set.hidden = only && !favorites.has(set.dataset.id)));
		// Hide a whole series when none of its sets are showing.
		series.hidden = sets.every((set) => set.hidden);
	});

	emptyNote.hidden = !only || [...seriesList.children].some((series) => !series.hidden);
}

favoritesButton.addEventListener("click", () => {
	const only = favoritesButton.getAttribute("aria-pressed") !== "true";
	favoritesButton.setAttribute("aria-pressed", only);
	filterFavorites();
});

document.querySelector(".sort-bar").hidden = false; // only show sorting and favorites when JavaScript works
