import { defineModel, defineSlots } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";
import { carouselRecipe } from "virtual:styleframe";

import ICarouselBase from "../headless/ICarouselBase.uf.tsx";
import type { CarouselProps, CarouselSlide } from "../types.ts";

/**
 * The styled Carousel: the headless Carousel with the theme's carousel recipe. People go through a few
 * pictures or cards at their own pace, with a swipe, two buttons or the arrow keys, and nothing moves
 * unless they move it. For a longer list, or for anything people have to see, use a grid.
 *
 * Pass `slides`, and draw each one in the `slide` slot, which is given its `slide`. Bind `value` only when
 * your code needs to know which slide comes first. Its look goes through the `--carousel--…` tokens, so
 * one class on it restyles every part, and `--carousel--slide--width` sets how wide a slide is.
 */
export default function ICarousel({
	slides,
	label,
	ariaLabelledby,
	ariaDescribedby,
	locale = "en-US",
	labels,
	size = "md",
	color,
}: CarouselProps) {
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

	// `slide` is filled here rather than passed on as it is, since Angular's output loses the props of a
	// slot passed on.
	return (
		<ICarouselBase
			class={carouselRecipe({ color, size })}
			slides={slides}
			label={label}
			ariaLabelledby={ariaLabelledby}
			ariaDescribedby={ariaDescribedby}
			locale={locale}
			labels={labels}
			size={size}
			v-model:value={value.value}
		>
			{{
				slide: (scope) => <>{slots.slide?.({ slide: scope.slide })}</>,
				heading: slots.heading,
				previous: slots.previous,
				next: slots.next,
			}}
		</ICarouselBase>
	);
}
