import { defineSlots } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";
import { cardRecipe } from "virtual:styleframe";

import ICardBase from "../headless/ICardBase.uf.tsx";
import type { CardProps } from "../types.ts";

/**
 * The styled Card: the headless card with the theme's card recipe. It groups what people need to know
 * about one thing under a heading. With `href`, pressing anywhere on the card follows its link, and
 * the Buttons in `actions` still do their own job. The body goes in the default slot.
 */
export default function ICard({
	heading,
	headingLevel = 3,
	href,
	element = "article",
	color = "neutral",
	variant = "solid",
	size = "md",
}: CardProps) {
	const slots = defineSlots<{
		default?(): Element;
		headingContent?(): Element;
		eyebrow?(): Element;
		media?(): Element;
		actions?(): Element;
		footer?(): Element;
	}>();

	return (
		<ICardBase
			class={cardRecipe({ color, variant, size })}
			data-size={size}
			heading={heading}
			headingLevel={headingLevel}
			href={href}
			element={element}
		>
			{{
				default: slots.default,
				headingContent: slots.headingContent,
				eyebrow: slots.eyebrow,
				media: slots.media,
				actions: slots.actions,
				footer: slots.footer,
			}}
		</ICardBase>
	);
}
