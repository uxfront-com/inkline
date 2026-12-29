import type { CarouselRecipeProps } from "../../recipes.ts";

/** One slide. What it shows goes in the `slide` slot. */
export interface CarouselSlide {
	/** The slide's key, unique in the list. */
	value: string;
	/** What the slide shows, in a few words. People hear it with the slide's place as they move to it. */
	label?: string;
}

/** The Carousel's own words, in the language of `locale`. */
export interface CarouselLabels {
	/** Names the button back. "Previous" by default. */
	previous: string;
	/** Names the button on. "Next" by default. */
	next: string;
	/** Names the list. The Carousel's own name says what the slides are of. "Slides" by default. */
	slides: string;
	/**
	 * What shows beside the buttons. `{current}` is a slide's number or a range, like 1–3, and `{total}`
	 * how many there are. "{current} of {total}" by default.
	 */
	count: string;
	/** What people hear after they move it, from the slide's `{label}` and the `{count}`. "{label}, {count}" by default. */
	changed: string;
}

export interface CarouselBaseProps extends Pick<CarouselRecipeProps, "size"> {
	/** The slides, in order. What each one shows goes in the `slide` slot. */
	slides: Array<CarouselSlide>;
	/** Names the Carousel for what's in it, like "Photos of the flat". Or point `ariaLabelledby` at a visible heading. */
	label?: string;
	/** The id of a visible heading that names the Carousel, exposed on it as `aria-labelledby`. */
	ariaLabelledby?: string;
	/** The id of text that describes the Carousel, exposed on it as `aria-describedby`. */
	ariaDescribedby?: string;
	/** How the count writes its numbers, like `fa-IR` for Persian digits. */
	locale?: string;
	/** The Carousel's own words, for any language but English. Each one left out stays in English. */
	labels?: Partial<CarouselLabels>;
}

export interface CarouselProps extends CarouselBaseProps, Pick<CarouselRecipeProps, "color"> {}
