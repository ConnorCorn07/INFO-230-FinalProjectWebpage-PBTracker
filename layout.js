// PBTracker layout: the header and footer for every page live here.
// To change the menu or footer, edit the lists and HTML in this file only.
// Every page loads this file before script.js, so the theme switch exists by the time script.js looks for it.

"use strict";

// Pages in sets/ folders need "../../" in front of every link.
// The path this script was loaded from shows how many folders deep the page is,
// so "../../layout.js" gives "../../" and "layout.js" gives "".
const ROOT = document.currentScript.getAttribute("src").replace("layout.js", "");

const GITHUB_URL = "https://github.com/ConnorCorn07/INFO-230-FinalProjectWebpage-PBTracker";

// Main menu, left side
const NAV_LEFT = [
	{ text: "PBT", href: "index.html", label: "PBTracker home", logo: true },
	{ text: "Collection", href: "collection.html" },
	{ text: "Donate", href: "about.html#donate", label: "Donate to support PBTracker" },
];

// Main menu, right side
const NAV_RIGHT = [
	{ text: "GitHub", href: GITHUB_URL, label: "PBTracker on GitHub" },
	{ text: "About", href: "about.html" },
	{ text: "FAQs", href: "faqs.html" },
	{ text: "Contact Me", href: "contact.html" },
];

// Footer menu
const NAV_FOOTER = [
	{ text: "Collection", href: "collection.html" },
	{ text: "About", href: "about.html" },
	{ text: "FAQs", href: "faqs.html" },
	{ text: "Contact Me", href: "contact.html" },
	{ text: "GitHub", href: GITHUB_URL, label: "PBTracker on GitHub" },
];

const FOOTER_TEXT = `
	<p>© 2026 Corn Systems. PBTracker is free and open source under the MIT License.</p>
	<p class="footer-note">Pokémon and Pokémon card images are © Nintendo, Creatures Inc., and GAME FREAK Inc. PBTracker is a fan project and is not affiliated with them.</p>
`;

// Sun and moon switch for dark mode. script.js shows it and makes it work.
const THEME_SWITCH = `
	<button type="button" class="theme-switch" role="switch" aria-checked="true" aria-label="Dark mode" hidden>
		<span class="switch-knob">
			<svg class="sun-icon" viewBox="0 0 24 24" aria-hidden="true">
				<circle cx="12" cy="12" r="4.5"/>
				<path d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3M4.6 4.6l2.1 2.1M17.3 17.3l2.1 2.1M4.6 19.4l2.1-2.1M17.3 6.7l2.1-2.1"/>
			</svg>
			<svg class="moon-icon" viewBox="0 0 24 24" aria-hidden="true">
				<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>
			</svg>
		</span>
	</button>
`;

// Links to other websites (like GitHub) are left alone. Links to pages on this site get ROOT in front.
function fullHref(href) {
	return href.startsWith("http") ? href : ROOT + href;
}

// Turns one of the lists above into a row of pill links.
function pillList(links) {
	const items = links.map((link) => {
		const classes = link.logo ? "pill pill-logo" : "pill";
		const label = link.label ? ` aria-label="${link.label}"` : "";
		return `<li><a class="${classes}" href="${fullHref(link.href)}"${label}>${link.text}</a></li>`;
	});
	return `<ul class="nav-group">${items.join("")}</ul>`;
}

// Fill in the header and footer.
document.querySelector(".site-header").innerHTML = `
	<a class="skip-link" href="#content">Skip to main content</a>
	${THEME_SWITCH}
	<nav class="main-nav" aria-label="Main">
		${pillList(NAV_LEFT)}
		${pillList(NAV_RIGHT)}
	</nav>
`;

document.querySelector(".site-footer").innerHTML = `
	<nav aria-label="Footer">
		${pillList(NAV_FOOTER)}
	</nav>
	${FOOTER_TEXT}
`;

// Mark the link for the page you are on, so it gets the red "current page" pill.
// Links with a # (like Donate) only point to part of a page, so they are never the current page.
const here = location.href.split("#")[0].split("?")[0].replace(/\/$/, "/index.html");

document.querySelectorAll(".site-header a.pill, .site-footer a.pill").forEach((link) => {
	if (link.href === here) link.setAttribute("aria-current", "page");
});
