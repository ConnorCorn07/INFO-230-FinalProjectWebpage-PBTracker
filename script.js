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
			const showing = section.querySelector("[data-card]:not([hidden])") !== null;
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

// Sort sets (collection page)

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

// Contact form (contact page)

const contactForm = document.querySelector(".contact-form");

if (contactForm) {
	const topic = contactForm.querySelector("#topic");
	const setField = contactForm.querySelector("#set-field");
	const message = contactForm.querySelector("#message");
	const charCount = contactForm.querySelector("#message-count");
	const errorSummary = contactForm.querySelector(".error-summary");
	const success = document.querySelector(".form-success");

	const MIN_MESSAGE = 20;
	const MAX_MESSAGE = 500;

	// Each check returns an error message, or "" when the field is fine.
	const checks = {
		name(value) {
			if (value === "") return "Enter your name.";
			if (value.length < 2) return "Your name needs at least 2 letters.";
			return "";
		},
		email(value) {
			if (value === "") return "Enter your email address.";
			// something@something.something, with no spaces
			if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "Enter an email like name@example.com.";
			return "";
		},
		topic(value) {
			return value === "" ? "Pick what your message is about." : "";
		},
		"set-name"(value) {
			if (topic.value !== "set") return ""; // only needed for set requests
			return value === "" ? "Enter the name of the set you want added." : "";
		},
		message(value) {
			if (value === "") return "Write a message.";
			if (value.length < MIN_MESSAGE) return `Your message needs at least ${MIN_MESSAGE} characters. Add ${MIN_MESSAGE - value.length} more.`;
			return "";
		},
	};

	// Show or clear the error under one field. Returns true when it is valid.
	function checkField(id) {
		const input = contactForm.querySelector("#" + id);
		const error = contactForm.querySelector("#" + id + "-error");
		const problem = checks[id](input.value.trim());

		error.textContent = problem;
		error.hidden = problem === "";
		input.setAttribute("aria-invalid", problem !== "");
		return problem === "";
	}

	// Pressing a button blurs the field first. If that showed an error right then,
	// the page would shift and the click could miss the button, so wait for the click.
	let pressingButton = false;
	contactForm.querySelector(".form-buttons").addEventListener("pointerdown", () => {
		pressingButton = true;
	});
	document.addEventListener("pointerup", () => {
		setTimeout(() => {
			pressingButton = false;
		});
	});

	// Errors show up once you leave a field, then update as you fix it.
	Object.keys(checks).forEach((id) => {
		const input = contactForm.querySelector("#" + id);
		input.addEventListener("blur", () => {
			if (!pressingButton && input.value.trim() !== "") checkField(id);
		});
		input.addEventListener("input", () => {
			if (input.getAttribute("aria-invalid") === "true") checkField(id);
		});
	});

	// The set name box only appears for set requests.
	topic.addEventListener("change", () => {
		setField.hidden = topic.value !== "set";
		if (setField.hidden) checkField("set-name"); // clears any old error
	});

	// Live character counter for the message box.
	function updateCount() {
		const length = message.value.length;
		charCount.textContent = `${length} of ${MAX_MESSAGE} characters (at least ${MIN_MESSAGE})`;
		charCount.classList.toggle("count-ok", length >= MIN_MESSAGE);
	}

	message.addEventListener("input", updateCount);

	contactForm.addEventListener("submit", (event) => {
		event.preventDefault(); // there is no server yet, so the page handles it

		const bad = Object.keys(checks).filter((id) => !checkField(id));

		if (bad.length > 0) {
			// List every problem at the top, each one linking to its field.
			const list = errorSummary.querySelector("ul");
			list.replaceChildren();
			bad.forEach((id) => {
				const item = document.createElement("li");
				const link = document.createElement("a");
				link.href = "#" + id;
				link.textContent = contactForm.querySelector("#" + id + "-error").textContent;
				link.addEventListener("click", (clickEvent) => {
					clickEvent.preventDefault();
					contactForm.querySelector("#" + id).focus();
				});
				item.append(link);
				list.append(item);
			});
			errorSummary.hidden = false;
			errorSummary.focus();
			return;
		}

		errorSummary.hidden = true;
		showSuccess();
	});

	// Swap the form for a thank you note that repeats back what was written.
	function showSuccess() {
		const topicText = topic.options[topic.selectedIndex].text;
		const rows = [
			["Name", contactForm.querySelector("#name").value.trim()],
			["Email", contactForm.querySelector("#email").value.trim()],
			["Topic", topicText],
		];
		if (topic.value === "set") rows.push(["Set", contactForm.querySelector("#set-name").value.trim()]);
		rows.push(["Message", message.value.trim()]);
		rows.push(["Set updates", contactForm.querySelector("#updates").checked ? "Yes, please" : "No thanks"]);

		// textContent keeps anything typed from being read as HTML.
		const summary = success.querySelector(".success-summary");
		summary.replaceChildren();
		rows.forEach(([label, value]) => {
			const term = document.createElement("dt");
			const detail = document.createElement("dd");
			term.textContent = label;
			detail.textContent = value;
			summary.append(term, detail);
		});

		success.querySelector(".success-name").textContent = rows[0][1];
		contactForm.hidden = true;
		success.hidden = false;
		success.focus();
	}

	// Clearing the form also clears every error and the counter.
	contactForm.addEventListener("reset", () => {
		setTimeout(() => {
			Object.keys(checks).forEach((id) => {
				contactForm.querySelector("#" + id).removeAttribute("aria-invalid");
				contactForm.querySelector("#" + id + "-error").hidden = true;
			});
			errorSummary.hidden = true;
			setField.hidden = true;
			updateCount();
		});
	});

	success.querySelector(".send-another").addEventListener("click", () => {
		contactForm.reset();
		success.hidden = true;
		contactForm.hidden = false;
		contactForm.querySelector("#name").focus();
	});

	updateCount();
	contactForm.hidden = false; // only show the form when JavaScript works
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