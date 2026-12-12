// PBTracker home page: card gallery. Pressing a thumbnail fades the big card over to that one.
// Uses jQuery, which index.html loads just before this file.

"use strict";

$(function () {
	const $main = $(".gallery-main img");
	const $name = $(".gallery-name");
	const $detail = $(".gallery-detail");
	const $thumbs = $(".gallery-thumb");

	// No fading for people who turn motion off.
	$.fx.off = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

	$thumbs.on("click", function () {
		const $thumb = $(this);
		const $picture = $thumb.find("img");
		if ($thumb.attr("aria-pressed") === "true") return; // already showing

		$thumbs.attr("aria-pressed", "false");
		$thumb.attr("aria-pressed", "true");

		$main.stop(true, true).fadeOut(150, function () {
			$main.attr({ src: $picture.attr("src"), alt: $picture.attr("alt") }).fadeIn(250);
		});
		$name.text($picture.attr("alt").replace(/ card$/, ""));
		$detail.text($thumb.data("detail"));
	});

	$(".gallery-thumbs").prop("hidden", false); // only show the thumbnails when JavaScript works
});
