"use strict";

const contactForm = document.querySelector(".contact-form");
const field = (id) => contactForm.querySelector("#" + id);

const topic = field("topic");
const setField = field("set-field");
const message = field("message");
const charCount = field("message-count");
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

const FIELDS = Object.keys(checks);

// Show or clear the error under one field. Returns true when it is valid.
function checkField(id) {
	const problem = checks[id](field(id).value.trim());
	const error = field(id + "-error");

	error.textContent = problem;
	error.hidden = problem === "";
	field(id).setAttribute("aria-invalid", problem !== "");
	return problem === "";
}

// Clicking Send or Clear makes the field lose focus first. Skipping that check stops
// a new error message from pushing the button down before the click lands.
let pressingButton = false;
contactForm.querySelector(".form-buttons").addEventListener("pointerdown", () => (pressingButton = true));
document.addEventListener("pointerup", () => setTimeout(() => (pressingButton = false)));

// Errors show up once you leave a field, then update as you fix it.
FIELDS.forEach((id) => {
	const input = field(id);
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

	const bad = FIELDS.filter((id) => !checkField(id));
	errorSummary.hidden = bad.length === 0;

	if (bad.length === 0) {
		showSuccess();
		return;
	}

	// list every problem at the top, each one linking to its field.
	const items = bad.map((id) => {
		const item = document.createElement("li");
		const link = document.createElement("a");
		link.href = "#" + id;
		link.textContent = field(id + "-error").textContent;
		link.addEventListener("click", (clickEvent) => {
			clickEvent.preventDefault();
			field(id).focus();
		});
		item.append(link);
		return item;
	});
	errorSummary.querySelector("ul").replaceChildren(...items);
	errorSummary.focus();
});

// wwap the form for a thank you note that repeats back what was written.
function showSuccess() {
	const rows = [
		["Name", field("name").value.trim()],
		["Email", field("email").value.trim()],
		["Topic", topic.options[topic.selectedIndex].text],
	];
	if (topic.value === "set") rows.push(["Set", field("set-name").value.trim()]);
	rows.push(["Message", message.value.trim()]);
	rows.push(["Set updates", field("updates").checked ? "Yes, please" : "No thanks"]);

	// textContent keeps anything typd  from being read as HTML.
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
// It waits a moment because the fields are only emptied after this event runs.
contactForm.addEventListener("reset", () => {
	setTimeout(() => {
		FIELDS.forEach((id) => {
			field(id).removeAttribute("aria-invalid");
			field(id + "-error").hidden = true;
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
	field("name").focus();
});

updateCount();
contactForm.hidden = false; // only show the form when JavaScript works
