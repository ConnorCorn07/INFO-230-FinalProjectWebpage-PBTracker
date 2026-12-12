// Each card is written as "number | name | version", like <li>001/084 | Tropius | Standard</li>.
"use strict";

// Every card gets an ID that its saved count is stored under, like "me5-001-084-tropius-standard".
function idPart(text) {
	return text.replace(/&/g, " and ").replace(/♀/g, " f").replace(/♂/g, " m") //bc of nidoran
		.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
		.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

const setCode = document.querySelector("main").dataset.set;
// A page with data-images has a folder of card pictures, each named after its card number, like "001-015.webp". Pages without it show the placeholder.
// Two different cards with the same number (from two sets) can name their own picture with data-image on the <li>.
const imageFolder = document.querySelector("main").dataset.images;
const placeholder = "../../images/card-placeholder.webp";
const sectionLinks = document.querySelector(".section-links .nav-group");
let total = 0;

document.querySelectorAll(".tracker-section").forEach((section) => {
	const cards = [...section.querySelectorAll(".card-grid li")];

	cards.forEach((card) => {
		const [number, name, version] = card.textContent.split("|").map((part) => part.trim());
		const label = `${name}, ${number}, ${version}`;

		const picture = imageFolder ? imageFolder + (card.dataset.image || idPart(number)) + ".webp" : placeholder;

		card.className = "card";
		card.dataset.card = [setCode, number, name, version].map(idPart).join("-");
		card.innerHTML = `
			<figure>
				<img src="${picture}" width="630" height="880" loading="lazy">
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
		const img = card.querySelector("img");
		img.alt = `${name} card, ${number}, ${version}`;
		img.addEventListener("error", () => (img.src = placeholder), { once: true }); // missing picture: show the placeholder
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