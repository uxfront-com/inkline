/**
 * What a Carousel does in the page, with no framework in it. The browser scrolls the list: this reads
 * where it is, and scrolls it for the buttons, the keys, focus and the app. Only `ICarouselBase` imports
 * it, and only from its hooks, since Astro's package leaves the announcer out.
 *
 * It tells the component what changed with events on the root, since Qwik can't hand a component's
 * function to a module.
 */
import { announce, prepareAnnouncer, releaseAnnouncer } from "../../announcer/announcer";
import { isSamePlace, placeOf, slideAfter, slideBefore, viewAt } from "./state";
import type { Shown, Track, View } from "./state.ts";

/** Tells the component what to draw, in a `Shown`. */
export const SHOWN = "carouselshown";
/** Tells the component that the list has come to rest, in a `Settled`. */
export const SETTLED = "carouselsettled";

export interface Settled {
	/** The first slide in view, or `undefined` when the value stays as it is. */
	value: string | undefined;
	/** What's in view, when people moved it with a button or a key and have to hear so. */
	say: Pick<View, "from" | "to"> | undefined;
}

export interface CarouselLayer {
	/** The app set a value, or its slides came or went. The list has its new slides by now. */
	update(values: Array<string>, value: string): void;
	say(text: string): void;
	disconnect(): void;
}

/** Nothing says when a scroll has ended in Safari before 26.2, so a pause this long does, in milliseconds. */
const SCROLL_PAUSE = 150;
/** A smooth scroll can take this long to start on a busy page. After that, it isn't coming. */
const SCROLL_START = 500;
/** A page that's stuck draws nothing, and its scroll waits too, so a scroll ends only after these frames. */
const STILL_FRAMES = 2;

const isRtl = (list: HTMLElement) => getComputedStyle(list).direction === "rtl";
/** How far the list has scrolled. The browser counts down from 0 where the page reads right to left. */
const scrolledBy = (list: HTMLElement) => Math.abs(list.scrollLeft);

function trackOf(list: HTMLElement): Track {
	const rtl = isRtl(list);
	const box = list.getBoundingClientRect();
	// A slide snaps inside the list's padding, which leaves room for the focus rings in it.
	const style = getComputedStyle(list);
	const before = Number.parseFloat(style.scrollPaddingInlineStart) || 0;
	const after = Number.parseFloat(style.scrollPaddingInlineEnd) || 0;
	const origin = scrolledBy(list) - before;
	return {
		slides: [...list.children].map((slide) => {
			const rect = slide.getBoundingClientRect();
			const start = (rtl ? box.right - rect.right : rect.left - box.left) + origin;
			return { start, end: start + rect.width };
		}),
		room: list.clientWidth - before - after,
		max: list.scrollWidth - list.clientWidth,
	};
}

/** Starts a Carousel whose slides have these values, on the slide the app asked for. */
export function connectCarousel(
	root: HTMLElement,
	firstValues: Array<string>,
	firstValue: string,
): CarouselLayer {
	const list = root.querySelector(':scope > [data-slot="list"]') as HTMLElement;
	const controller = new AbortController();
	const { signal } = controller;

	let values = firstValues;
	/** What the app has as its value, as far as this knows. */
	let model = firstValue;
	/** The slide that came first the last time the list was at rest. */
	let settled = values[Math.max(0, values.indexOf(firstValue))];
	/** Where a scroll that's on its way ends, so a second quick press counts from there. */
	let goal: number | undefined;
	/** The slide that scroll is for. Its place changes when slides come or go before it's there. */
	let toward: string | undefined;
	/** The scroll on its way comes from a button or a key, so its end is announced. */
	let asked = false;
	/** The scroll on its way can stop short, and then goes on to its slide, once for each press or move. */
	let goesAgain = false;
	let ending: ReturnType<typeof setTimeout> | undefined;
	let frame = 0;
	let view: View = { from: 0, to: 0, atStart: true, atEnd: false, fits: true };
	/** Focus is on a button or on the list. Neither goes while people are on it, even once every slide fits. */
	let held = false;
	/** People last touched the list with a pointer, and not with a key. */
	let pressed = false;
	/** What kept its focus while people were in another window. Coming back to it isn't a move. */
	let left: EventTarget | null = null;
	let shown = "";

	function tell(type: string, detail: Shown | Settled) {
		root.dispatchEvent(new CustomEvent(type, { detail }));
	}
	/** Has the component draw where the list is, when that has changed. */
	function show() {
		const { from, to, atStart, atEnd, fits } = view;
		const scrolls = !fits || held;
		const next: Shown = { from, to, atStart, atEnd, controls: scrolls, stop: scrolls };
		if (JSON.stringify(next) === shown) {
			return;
		}
		shown = JSON.stringify(next);
		tell(SHOWN, next);
	}
	function look() {
		view = viewAt(trackOf(list), scrolledBy(list));
		show();
	}

	function stopWaiting() {
		clearTimeout(ending);
		cancelAnimationFrame(frame);
		ending = undefined;
	}
	/** Runs `finish` once the page has drawn this many frames. A scroll event in one of them starts over. */
	function finishAfter(frames: number) {
		frame = requestAnimationFrame(() => {
			if (frames > 1) {
				finishAfter(frames - 1);
			} else {
				finish();
			}
		});
	}
	/** Runs `finish` once the list has been still for this long, and for a few frames. */
	function finishIn(delay: number) {
		stopWaiting();
		ending = setTimeout(() => finishAfter(STILL_FRAMES), delay);
	}
	/**
	 * A scroll can stop on its way, with a slide cut off: the browser scrolls to what takes focus too, only
	 * as far as it needs, and people can scroll the page. This goes on to the slide, once for each press,
	 * move or page wheel, and says whether it did.
	 */
	function goesOn() {
		const cutShort = goesAgain && goal !== undefined && !isSamePlace(goal, scrolledBy(list));
		if (!cutShort) {
			return false;
		}
		goal = undefined;
		const went = scrollTo(values.indexOf(toward ?? ""), true);
		goesAgain = false;
		return went;
	}
	/** The scroll has ended, so this is where the Carousel is. */
	function finish() {
		stopWaiting();
		if (goesOn()) {
			return;
		}
		goal = undefined;
		const byPeople = asked;
		asked = false;
		// Hidden, like in a closed tab. It can't scroll now, so it goes to its slide once it shows.
		if (!list.clientWidth) {
			return;
		}
		look();
		const value = values[view.from];
		if (value === undefined) {
			return;
		}
		const moved = value !== settled;
		settled = value;
		// The app can ask for a slide that's in view already, and can't come first, so nothing moved.
		const reports = model !== value && (moved || values.includes(model));
		if (reports) {
			model = value;
		}
		const say = moved && byPeople ? { from: view.from, to: view.to } : undefined;
		if (reports || say) {
			tell(SETTLED, { value: reports ? value : undefined, say });
		}
	}

	/** Scrolls the list to a slide, and says whether that's a new place to go. */
	function scrollTo(index: number, smooth: boolean) {
		if (!list.clientWidth) {
			return false;
		}
		toward = values[Math.max(0, Math.min(index, values.length - 1))];
		const place = placeOf(trackOf(list), index);
		if (isSamePlace(place, goal ?? scrolledBy(list))) {
			return false;
		}
		const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
		goal = place;
		goesAgain = true;
		finishIn(SCROLL_START);
		list.scrollTo({
			left: isRtl(list) ? -place : place,
			behavior: smooth && !still ? "smooth" : "instant",
		});
		return true;
	}
	/** Goes to a slide for the app, or for a change of size or of slides, and says nothing. */
	function goTo(index: number, smooth: boolean) {
		asked = false;
		if (!scrollTo(index, smooth) && ending === undefined) {
			finish();
		}
	}
	/**
	 * Goes where people asked, counted from where the last press is still going. At an end there's nowhere
	 * to go, so nothing happens. The buttons don't look at `aria-disabled` for that: it says where the list
	 * is, and a quick press can come before the last one has moved it.
	 */
	function move(to: (track: Track, at: number) => number) {
		prepareAnnouncer(root);
		asked = scrollTo(to(trackOf(list), goal ?? scrolledBy(list)), true) || asked;
	}

	/** Where the app wants it, or else the slide it's on, or the one that took that slide's place. */
	function wanted() {
		const index = [model === settled ? -1 : values.indexOf(model), values.indexOf(settled ?? "")];
		return index.find((found) => found !== -1) ?? Math.min(view.from, values.length - 1);
	}
	/** Slides came or went during a scroll, so it goes on to the same slide, wherever that is now. */
	function follow(before: Array<string>) {
		if (goal !== undefined) {
			const index = values.indexOf(toward ?? "");
			// The slide people pressed for is gone, so they get the one in its place.
			scrollTo(index === -1 ? before.indexOf(toward ?? "") : index, true);
			return;
		}
		// A swipe is the browser's to finish, unless its slide has moved from under it.
		const index = values.indexOf(before[view.from] ?? "");
		if (index !== view.from) {
			goTo(index === -1 ? view.from : index, false);
		}
	}

	// The list can keep its size while its slides change theirs, so both are watched. A picture that loads
	// mid-scroll would pull the list back from under a swipe, so this waits for the scroll.
	const sizes = new ResizeObserver(() => {
		if (ending === undefined) {
			goTo(wanted(), false);
		}
	});
	function observe() {
		sizes.disconnect();
		for (const element of [list, ...list.children]) {
			sizes.observe(element);
		}
	}

	const buttonOf = (target: EventTarget | null) => {
		const button = (target as Element | null)?.closest<HTMLElement>("button");
		return button?.closest('[data-slot="controls"]')?.parentElement?.parentElement === root
			? button
			: undefined;
	};
	const holds = (target: EventTarget | null) => target === list || !!buttonOf(target);

	root.addEventListener(
		"click",
		(event) => {
			const slot = buttonOf(event.target)?.dataset.slot;
			if (slot === "next") move(slideAfter);
			if (slot === "previous") move(slideBefore);
		},
		{ signal },
	);
	// The browser has the arrow keys too, and the list relies on them before the script. Chrome drops one
	// pressed while the last is still moving, though, and Safari's `End` does nothing here. A key inside a
	// slide isn't the Carousel's.
	list.addEventListener(
		"keydown",
		(event) => {
			if (event.target !== list) return;
			if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
			if (event.key === "Home") {
				move(() => 0);
			} else if (event.key === "End") {
				move((track) => track.slides.length - 1);
			} else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
				const step = (event.key === "ArrowRight") !== isRtl(list) ? 1 : -1;
				move((track, at) => viewAt(track, at).from + step);
			} else {
				return;
			}
			event.preventDefault();
		},
		{ signal },
	);
	list.addEventListener(
		"wheel",
		(event) => {
			if (event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
				// They've taken hold of the list, so going on would pull it back from under them.
				goal = undefined;
				asked = false;
			}
			// The wheel scrolls the page, and that can stop a press on its way each time.
			goesAgain = goal !== undefined;
		},
		{ passive: true, signal },
	);
	list.addEventListener(
		"pointerdown",
		() => {
			pressed = true;
			// They've taken hold of the list, so where a button was taking it no longer counts.
			goal = undefined;
			asked = false;
		},
		{ signal },
	);
	root.ownerDocument.addEventListener(
		"keydown",
		() => {
			pressed = false;
		},
		{ capture: true, signal },
	);
	root.addEventListener(
		"focusin",
		(event) => {
			prepareAnnouncer(root);
			const back = event.target === left;
			left = null;
			if (back) return;
			held = holds(event.target);
			show();
			// A link in a cut-off slide can be in view already, and the browser would leave its slide half
			// hidden. A press is left alone, since moving the slide from under it would miss the click.
			const index = [...list.children].findIndex((slide) => slide.contains(event.target as Node));
			if (index === -1 || pressed) return;
			const { from, to } = viewAt(trackOf(list), goal ?? scrolledBy(list));
			if (index < from || index > to) {
				goTo(index, true);
			}
			// Even when a press was bringing the slide in already.
			goesAgain = goal !== undefined;
		},
		{ signal },
	);
	root.addEventListener(
		"focusout",
		(event) => {
			if (root.ownerDocument.activeElement === event.target) {
				left = event.target;
				return;
			}
			held = holds(event.relatedTarget);
			// Later, since a slide that leaves while it has focus says so in the middle of a render, where
			// Svelte allows no writes.
			queueMicrotask(() => {
				if (!signal.aborted) show();
			});
		},
		{ signal },
	);
	list.addEventListener(
		"scroll",
		() => {
			look();
			finishIn(SCROLL_PAUSE);
		},
		{ signal },
	);

	goTo(Math.max(0, values.indexOf(firstValue)), false);
	look();
	observe();

	return {
		update(now, value) {
			const before = values;
			const same =
				now.length === before.length && now.every((item, index) => item === before[index]);
			const kept = value === model;
			values = now;
			model = value;
			if (!same) {
				observe();
				if (ending !== undefined && kept) {
					follow(before);
				} else {
					goTo(wanted(), false);
				}
			} else if (!kept && values.includes(value)) {
				// Even the slide it was on, since the list can be on its way from there.
				goTo(values.indexOf(value), true);
			}
		},
		say(text) {
			announce(root, text);
		},
		disconnect() {
			controller.abort();
			stopWaiting();
			sizes.disconnect();
			releaseAnnouncer(root);
		},
	};
}
