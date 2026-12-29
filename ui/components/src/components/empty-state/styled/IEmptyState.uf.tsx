import { defineSlots } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";
import { emptyStateRecipe } from "virtual:styleframe";

import IEmptyStateBase from "../headless/IEmptyStateBase.uf.tsx";
import type { EmptyStateProps } from "../types.ts";

/**
 * The styled Empty State: the headless one with the theme's empty state recipe. It stands where
 * content would be, and says why there's none and what people can do next. The text goes in the
 * default slot, a picture in `media`, and Buttons and links in `actions`. `sm` fits a Card or a
 * Table, `md` a panel and `lg` a page.
 */
export default function IEmptyState({
	heading,
	headingLevel,
	announce,
	size = "md",
}: EmptyStateProps) {
	const slots = defineSlots<{ default?(): Element; media?(): Element; actions?(): Element }>();

	return (
		<IEmptyStateBase
			class={emptyStateRecipe({ size })}
			data-size={size}
			heading={heading}
			headingLevel={headingLevel}
			announce={announce}
		>
			{{
				default: slots.default,
				media: slots.media,
				actions: slots.actions,
			}}
		</IEmptyStateBase>
	);
}
