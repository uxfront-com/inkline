import {
	computed,
	defineModel,
	defineSlots,
	isDev,
	onMounted,
	onUnmounted,
	ref,
	useTemplateRef,
	watch,
} from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";

import { connectCarousel, SETTLED, SHOWN } from "../layer";
import type { CarouselLayer, Settled } from "../layer.ts";
import {
	BEFORE_SCRIPT,
	changedText,
	countText,
	NO_NAME,
	slideProblems,
	valueProblems,
	valuesKey,
	wordsFor,
} from "../state";
import type { Shown } from "../state.ts";
import type { CarouselBaseProps, CarouselSlide } from "../types.ts";

// A named group with a list that scrolls sideways and snaps to its slides. The browser scrolls it, so
// every slide can be reached before the script and on Astro, by touch, a trackpad and the arrow keys.
// `state.ts` works out what's in view and what it says, and `layer.ts` does the rest in the page.
//
// It has no CSS, so the page makes the list scroll. The styled Carousel's recipe does it there.
export default function ICarouselBase({
	slides,
	label,
	ariaLabelledby,
	ariaDescribedby,
	locale = "en-US",
	labels,
	size = "md",
}: CarouselBaseProps) {
	/**
	 * The first slide in view. It changes once a scroll has ended. The last slides can't always come
	 * first, so it can come back different from what the page set.
	 */
	const value = defineModel<string>("value", { default: "" });
	const slots = defineSlots<{
		/** What a slide shows. */
		slide?(props: { slide: CarouselSlide }): Element;
		/** A visible title, before the buttons. */
		heading?(): Element;
		/** The icon of the button back. It mirrors right to left. */
		previous?(): Element;
		/** The icon of the button on. */
		next?(): Element;
	}>();
	const root = useTemplateRef<HTMLDivElement>();
	const shown = ref<Shown>(BEFORE_SCRIPT);
	const words = computed(() => wordsFor(labels));
	const count = computed(() => countText(shown.value, slides.length, words.value, locale));
	const key = computed(() => valuesKey(slides));
	// Each on its own, since Solid draws a block again whenever the object its condition reads changes, and
	// a button drawn again loses focus.
	const controls = computed(() => shown.value.controls);
	const atStart = computed(() => shown.value.atStart);
	const atEnd = computed(() => shown.value.atEnd);
	let layer: CarouselLayer | undefined;

	onMounted(() => {
		const el = root.value;
		if (!el) return;
		el.addEventListener(SHOWN, (event) => {
			shown.value = (event as CustomEvent<Shown>).detail;
		});
		el.addEventListener(SETTLED, (event) => {
			const { value: next, say } = (event as CustomEvent<Settled>).detail;
			if (next !== undefined) value.value = next;
			if (say) layer?.say(changedText(say, slides, words.value, locale));
		});
		layer = connectCarousel(
			el,
			slides.map((slide) => slide.value),
			value.value,
		);
		if (isDev) {
			const named = el.hasAttribute("aria-label") || el.hasAttribute("aria-labelledby");
			const problems = [
				...(named ? [] : [NO_NAME]),
				...slideProblems(slides),
				...valueProblems(slides, value.value),
			];
			for (const problem of problems) console.warn(`[ICarousel] ${problem}`, el);
		}
	});

	// After the slides are drawn, so the list has the new ones by the time it goes to one.
	watch(
		() => [value.value, key.value],
		() => {
			layer?.update(
				slides.map((slide) => slide.value),
				value.value,
			);
		},
		{ flush: "post" },
	);

	// Each on its own, so a value that's right until its slide goes warns about nothing.
	watch(
		() => value.value,
		(next) => {
			if (isDev) {
				for (const problem of valueProblems(slides, next)) console.warn(`[ICarousel] ${problem}`);
			}
		},
		{ flush: "post" },
	);
	watch(
		() => key.value,
		() => {
			if (isDev) {
				for (const problem of slideProblems(slides)) console.warn(`[ICarousel] ${problem}`);
			}
		},
		{ flush: "post" },
	);

	onUnmounted(() => {
		layer?.disconnect();
		layer = undefined;
	});

	return (
		<div
			ref={root}
			role="group"
			aria-label={label}
			aria-labelledby={ariaLabelledby}
			aria-describedby={ariaDescribedby}
			data-size={size}
		>
			{/* Before the slides, so people press and then read on to what changed. It's always there, since it
			keeps the buttons' room. */}
			<div data-slot="header">
				{slots.heading ? <div data-slot="heading">{slots.heading?.()}</div> : null}
				{controls.value ? (
					<div data-slot="controls">
						<span data-slot="count">{count.value}</span>
						{/* `aria-disabled` and not `disabled`, so the button keeps focus once people reach an end. */}
						<button
							type="button"
							data-slot="previous"
							aria-label={words.value.previous}
							aria-disabled={atStart.value ? "true" : undefined}
						>
							{slots.previous?.() ?? (
								<svg
									viewBox="0 0 24 24"
									fill="none"
									stroke="currentColor"
									stroke-width="2"
									stroke-linecap="round"
									stroke-linejoin="round"
									aria-hidden="true"
								>
									<path d="m15 18-6-6 6-6" />
								</svg>
							)}
						</button>
						<button
							type="button"
							data-slot="next"
							aria-label={words.value.next}
							aria-disabled={atEnd.value ? "true" : undefined}
						>
							{slots.next?.() ?? (
								<svg
									viewBox="0 0 24 24"
									fill="none"
									stroke="currentColor"
									stroke-width="2"
									stroke-linecap="round"
									stroke-linejoin="round"
									aria-hidden="true"
								>
									<path d="m9 18 6-6-6-6" />
								</svg>
							)}
						</button>
					</div>
				) : null}
			</div>
			{/* A list says how many slides there are and where people are, as long as none is hidden. Safari
			drops the role from a list with no bullets, so it's written out. */}
			<ul
				data-slot="list"
				role="list"
				aria-label={words.value.slides}
				tabindex={shown.value.stop ? 0 : undefined}
			>
				{slides.map((slide) => (
					<li key={slide.value} data-slot="slide">
						{slots.slide?.({ slide })}
					</li>
				))}
			</ul>
		</div>
	);
}
