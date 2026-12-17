import { defineSlots } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";

import type { CardBaseProps } from "../types.ts";

// A box that groups what people need to know about one thing, under a heading. The heading comes
// first in the DOM, so heading navigation lands at the start of the card, and the eyebrow and the
// media come after it: a stylesheet shows them above it. A part renders only when it's given, so the
// same props always render the same markup.
//
// With `href`, the heading holds the card's one link. A stylesheet stretches it over the whole card
// with a pseudo-element, and lifts what people can press in the other parts above it, so the card
// needs no listener and no script, and works the same on Astro. A link in `headingContent`, like a
// router's, is stretched the same way.
export default function ICardBase({
	heading,
	headingLevel = 3,
	href,
	element = "article",
}: CardBaseProps) {
	const slots = defineSlots<{
		default?(): Element;
		headingContent?(): Element;
		eyebrow?(): Element;
		media?(): Element;
		actions?(): Element;
		footer?(): Element;
	}>();

	return (
		<component is={element}>
			<div data-slot="header">
				<component
					is={
						headingLevel === 2
							? "h2"
							: headingLevel === 4
								? "h4"
								: headingLevel === 5
									? "h5"
									: headingLevel === 6
										? "h6"
										: "h3"
					}
					data-slot="heading"
				>
					{href ? (
						<a data-slot="link" href={href}>
							{slots.headingContent?.() ?? heading}
						</a>
					) : (
						(slots.headingContent?.() ?? heading)
					)}
				</component>
				{slots.eyebrow ? <p data-slot="eyebrow">{slots.eyebrow?.()}</p> : null}
			</div>
			{slots.media ? <div data-slot="media">{slots.media?.()}</div> : null}
			{slots.default ? <div data-slot="body">{slots.default?.()}</div> : null}
			{slots.actions ? <div data-slot="actions">{slots.actions?.()}</div> : null}
			{slots.footer ? <div data-slot="footer">{slots.footer?.()}</div> : null}
		</component>
	);
}
