/**
 * Where a Carousel's slides are, which one a press goes to, and what the Carousel says. It works on
 * numbers and text alone, counted from the side people start reading on, so right to left needs no case
 * of its own. `layer.ts` reads the numbers from the page.
 */
import type { CarouselLabels, CarouselSlide } from "./types.ts";

export interface Track {
	/** Where each slide starts and ends along the list, in reading order. */
	slides: Array<{ start: number; end: number }>;
	/** How much of the row the list shows at once. */
	room: number;
	/** As far as the list scrolls. */
	max: number;
}

/** The first and the last slide fully in view, from 0, and whether the list is at an end. */
export interface View {
	from: number;
	to: number;
	atStart: boolean;
	atEnd: boolean;
	/** Every slide is in view, so there's nothing to scroll. */
	fits: boolean;
}

/** What the markup draws of where the list is. */
export interface Shown extends Pick<View, "from" | "to" | "atStart" | "atEnd"> {
	/** The count and the buttons are there. */
	controls: boolean;
	/** The list takes focus, so the arrow keys scroll it. */
	stop: boolean;
}

/**
 * What the server draws. The browser scrolls the list without a script, so it takes focus. The buttons
 * would do nothing yet, so they aren't there.
 */
export const BEFORE_SCRIPT: Shown = {
	from: 0,
	to: 0,
	atStart: true,
	atEnd: false,
	controls: false,
	stop: true,
};

/** Browsers round where a scroll ends, so two places this close, in pixels, are the same one. */
const SAME = 1;

export const isSamePlace = (one: number, other: number) => Math.abs(one - other) < SAME;

/** Where the list scrolls to for a slide to come first, or as near as the row allows. Past an end, that's the end. */
export const placeOf = (track: Track, index: number) =>
	Math.max(
		0,
		Math.min(track.slides[Math.min(index, track.slides.length - 1)]?.start ?? 0, track.max),
	);

export function viewAt(track: Track, at: number): View {
	const inside = track.slides.flatMap(({ start, end }, index) =>
		start >= at - SAME && end <= at + track.room + SAME ? [index] : [],
	);
	// Halfway through a scroll, no slide may be all in view, so the nearest one counts.
	const distances = track.slides.map(({ start }) => Math.abs(start - at));
	const nearest = Math.max(0, distances.indexOf(Math.min(...distances)));
	return {
		from: inside[0] ?? nearest,
		to: inside.at(-1) ?? nearest,
		atStart: at <= SAME,
		atEnd: at >= track.max - SAME,
		fits: track.max <= SAME,
	};
}

/** The first slide that isn't all in view. */
export function slideAfter(track: Track, at: number): number {
	const cutOff = track.slides.findIndex(({ end }) => end > at + track.room + SAME);
	// A slide wider than the list is never all in view, so this always moves on by one.
	return cutOff === -1 ? track.slides.length - 1 : Math.max(cutOff, viewAt(track, at).from + 1);
}

/** As many slides back as fit in the list, so people see the ones they passed. */
export function slideBefore(track: Track, at: number): number {
	const last = track.slides.filter(({ start }) => start < at - SAME).at(-1);
	return last
		? track.slides.findIndex(
				(slide) => slide === last || last.end - slide.start <= track.room + SAME,
			)
		: 0;
}

const ENGLISH: CarouselLabels = {
	previous: "Previous",
	next: "Next",
	slides: "Slides",
	count: "{current} of {total}",
	changed: "{label}, {count}",
};

/** The Carousel's words, with English for each one left out. */
export const wordsFor = (labels: Partial<CarouselLabels> | undefined): CarouselLabels => ({
	...ENGLISH,
	...labels,
});

const fill = (template: string, values: Record<string, string>) =>
	template.replaceAll(/\{(\w+)\}/g, (whole, name: string) => values[name] ?? whole);

/** Every browser has it, and the TypeScript library this project uses doesn't name it yet. */
interface RangeFormat extends Intl.NumberFormat {
	formatRange(from: number, to: number): string;
}

/** Which slides are in view, and how many there are, like "1–3 of 8". */
export function countText(
	{ from, to }: Pick<View, "from" | "to">,
	total: number,
	words: CarouselLabels,
	locale: string,
): string {
	const numbers = new Intl.NumberFormat(locale) as RangeFormat;
	const current = from === to ? numbers.format(from + 1) : numbers.formatRange(from + 1, to + 1);
	return fill(words.count, { current, total: numbers.format(total) });
}

/** What people hear after they move it. With several in view, one label out of three would mislead. */
export function changedText(
	view: Pick<View, "from" | "to">,
	slides: Array<CarouselSlide>,
	words: CarouselLabels,
	locale: string,
): string {
	const count = countText(view, slides.length, words, locale);
	const label = view.from === view.to ? slides[view.from]?.label : undefined;
	return label ? fill(words.changed, { label, count }) : count;
}

/** The slides' values, as one text that changes only when one comes, goes or moves. */
export const valuesKey = (slides: Array<CarouselSlide>) =>
	JSON.stringify(slides.map((slide) => slide.value));

/** What's wrong with the slides, for a warning in development. */
export function slideProblems(slides: Array<CarouselSlide>): Array<string> {
	const values = slides.map((slide) => slide.value);
	const repeated = new Set(values.filter((value, index) => values.indexOf(value) !== index));
	return [...repeated].map(
		(value) => `has more than one slide with the value "${value}": give each one its own.`,
	);
}

/** What's wrong with the page's value, for a warning in development. With no slides, they may still be on their way. */
export function valueProblems(slides: Array<CarouselSlide>, value: string): Array<string> {
	return value === "" || slides.length === 0 || slides.some((slide) => slide.value === value)
		? []
		: [`has no slide with the value "${value}", so it stayed where it was.`];
}

/** What's wrong with a Carousel nobody named, for a warning in development. */
export const NO_NAME =
	"has no name, so screen readers can't say what its slides are of: give it a label, or ariaLabelledby.";
