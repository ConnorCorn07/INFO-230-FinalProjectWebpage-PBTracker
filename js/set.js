// PBTracker set checklist pages: turns each card line into a full card with plus and minus buttons.
// Each card is written as "number | name | version", like <li>001/084 | Tropius | Standard</li>.
// Set pages load this file before script.js, so script.js finds the finished cards.

"use strict";

// Every card gets an ID that its saved count is stored under, like "me5-001-084-tropius-standard".
// Changing how this is made would lose saved counts, so leave it as is.
function idPart(text) {
	return text.replace(/&/g, " and ").replace(/♀/g, " f").replace(/♂/g, " m")
		.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
		.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

const setCode = document.querySelector("main").dataset.set;
const sectionLinks = document.querySelector(".section-links .nav-group");
let total = 0;

document.querySelectorAll(".tracker-section").forEach((section) => {
	const cards = [...section.querySelectorAll(".card-grid li")];

	cards.forEach((card) => {
		const [number, name, version] = card.textContent.split("|").map((part) => part.trim());
		const label = `${name}, ${number}, ${version}`;

		card.className = "card";
		card.dataset.card = [setCode, number, name, version].map(idPart).join("-");
		card.innerHTML = `
			<figure>
				<img src="../../images/card-placeholder.webp" alt="" width="630" height="880" loading="lazy">
				<figcaption></figcaption>
			</figure>
			<p class="card-info">
				<span class="card-number"></span>
				<span class="card-variant"></span>
			</p>
			<div class="qty" role="group" aria-label="Copies owned">
				<button type="button" class="plus">+</button>
				<output class="count">0</output>
				<button type="button" class="minus">−</button>
			</div>`;

		// Text is filled in separately, so names like "Tate & Liza's Training" show exactly as typed.
		card.querySelector("figcaption").textContent = name;
		card.querySelector(".card-number").textContent = number;
		card.querySelector(".card-variant").textContent = version;
		card.querySelector(".plus").setAttribute("aria-label", "Add one " + label);
		card.querySelector(".minus").setAttribute("aria-label", "Remove one " + label);
	});

	// Count the cards in this section, for its heading and its link at the top of the page.
	const heading = section.querySelector("h2");
	const title = heading.textContent;
	heading.insertAdjacentHTML("beforeend", ` <span class="heading-count">(${cards.length} cards)</span>`);
	sectionLinks.insertAdjacentHTML("beforeend", `<li><a class="pill" href="#${section.id}">${title} <span class="pill-count">${cards.length}</span></a></li>`);
	total += cards.length;
});

document.querySelectorAll(".total-count").forEach((el) => (el.textContent = total));
document.querySelector(".set-progress").max = total;
