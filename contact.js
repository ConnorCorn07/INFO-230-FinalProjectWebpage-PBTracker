// PBTracker contact form: checks each field and shows a thank you note.
// Only contact.html loads this file.

"use strict";

const contactForm = document.querySelector(".contact-form");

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
