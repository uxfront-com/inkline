import { computed, defineSlots } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";

import ILinkBase from "../../link/headless/ILinkBase.uf.tsx";
import { trailSteps } from "../trail";
import type { BreadcrumbBaseProps, BreadcrumbItem } from "../types.ts";

// A named `<nav>` around an ordered list of Links, so screen readers say what it is and how many steps
// it has. `role="list"` keeps it a list in Safari, which drops the role from a list without markers.
//
// The last step is the current page. It stays a link with its `href`, so people who move by `Tab` or
// by their screen reader's list of links still reach it, and hear "current page".
//
// The collapsed steps are in a `<details>`, which the browser opens with any input. So the trail keeps
// no state and needs no script, and works the same on Astro.
export default function IBreadcrumbBase({
	items,
	label = "Breadcrumb",
	maxItems,
	moreLabel = "More pages",
	size,
	color,
}: BreadcrumbBaseProps) {
	const slots = defineSlots<{
		/** Takes the place of a step's link, for your router's link or an icon. Set `aria-current="page"` on it when `current` is true. */
		item?(props: { item: BreadcrumbItem; current: boolean }): Element;
		/** Takes the place of the chevron between two steps, hidden from assistive technologies. */
		separator?(): Element;
	}>();
	const steps = computed(() => trailSteps(items, maxItems));

	return (
		<nav aria-label={label} data-size={size} data-color={color}>
			<ol data-slot="list" role="list">
				{steps.value.map((step) => (
					<li key={step.key} data-slot="item">
						{step.first ? null : (
							<span data-slot="separator" aria-hidden="true">
								{slots.separator?.() ?? (
									<svg
										viewBox="0 0 16 16"
										width="16"
										height="16"
										fill="none"
										stroke="currentColor"
										stroke-width="1.5"
										stroke-linecap="round"
										stroke-linejoin="round"
									>
										<path d="m6 4 4 4-4 4" />
									</svg>
								)}
							</span>
						)}
						{step.collapsed.length > 0 ? (
							<details data-slot="more">
								<summary data-slot="trigger" aria-label={moreLabel}>
									…
								</summary>
								<ol data-slot="list" role="list">
									{step.collapsed.map((item) => (
										<li key={item.href} data-slot="item">
											<span data-slot="separator" aria-hidden="true">
												{slots.separator?.() ?? (
													<svg
														viewBox="0 0 16 16"
														width="16"
														height="16"
														fill="none"
														stroke="currentColor"
														stroke-width="1.5"
														stroke-linecap="round"
														stroke-linejoin="round"
													>
														<path d="m6 4 4 4-4 4" />
													</svg>
												)}
											</span>
											{slots.item?.({ item, current: false }) ?? (
												<ILinkBase
													label={item.label}
													href={item.href}
													variant="standalone"
													color={color}
												/>
											)}
										</li>
									))}
								</ol>
							</details>
						) : (
							(slots.item?.({ item: step.item, current: step.current }) ?? (
								<ILinkBase
									label={step.item.label}
									href={step.item.href}
									variant="standalone"
									color={color}
									aria-current={step.current ? "page" : undefined}
								/>
							))
						)}
					</li>
				))}
			</ol>
		</nav>
	);
}
