import { defineSlots } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";
import { breadcrumbRecipe } from "virtual:styleframe";

import ILink from "../../link/styled/ILink.uf.tsx";
import IBreadcrumbBase from "../headless/IBreadcrumbBase.uf.tsx";
import type { BreadcrumbItem, BreadcrumbProps } from "../types.ts";

/**
 * The styled Breadcrumb: the headless trail with the theme's breadcrumb recipe, and a styled `ILink`
 * for each step. It shows where a page sits in the site, from the top down, and the last step is the
 * page itself. A long trail wraps, and `maxItems` collapses the middle of a very deep one behind a
 * "…" button, which opens it in place.
 */
export default function IBreadcrumb({
	items,
	label = "Breadcrumb",
	maxItems,
	moreLabel = "More pages",
	size = "md",
	color = "primary",
}: BreadcrumbProps) {
	const slots = defineSlots<{
		/** Takes the place of a step's link, for your router's link or an icon. Set `aria-current="page"` on it when `current` is true. */
		item?(props: { item: BreadcrumbItem; current: boolean }): Element;
		/** Takes the place of the chevron between two steps, hidden from assistive technologies. */
		separator?(): Element;
	}>();

	return (
		<IBreadcrumbBase
			class={breadcrumbRecipe({ size })}
			items={items}
			label={label}
			maxItems={maxItems}
			moreLabel={moreLabel}
			size={size}
			color={color}
		>
			{{
				item: ({ item, current }) => (
					<>
						{slots.item?.({ item, current }) ?? (
							<ILink
								label={item.label}
								href={item.href}
								variant="standalone"
								color={color}
								aria-current={current ? "page" : undefined}
							/>
						)}
					</>
				),
				separator: slots.separator,
			}}
		</IBreadcrumbBase>
	);
}
