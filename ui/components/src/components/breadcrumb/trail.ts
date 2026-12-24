import type { BreadcrumbItem } from "./types.ts";

/** One place in the trail that shows: a step, or the button that the collapsed ones are behind. */
export interface TrailStep {
	/** Tells the places apart. The button keeps its own, so it stays open when the trail changes. */
	key: string;
	item: BreadcrumbItem;
	first: boolean;
	current: boolean;
	/** The steps behind this place's button, from the top down. Empty for a step of its own. */
	collapsed: Array<BreadcrumbItem>;
}

/** The first step and one more always show. */
const MIN_ITEMS = 2;

/**
 * The places a trail shows, in order: the first step, then the button for the collapsed ones when
 * there are more than `maxItems`, then the last steps.
 */
export function trailSteps(items: Array<BreadcrumbItem>, maxItems?: number): Array<TrailStep> {
	const over = items.length - Math.max(MIN_ITEMS, maxItems ?? items.length);
	// `maxItems` can be `NaN`, like from an empty setting, and then nothing collapses.
	const hidden = over > 0 ? over : 0;
	const steps = items.map((item, index) => {
		// The button takes the place of the first step it hides.
		const collapsed = hidden > 0 && index === 1 ? items.slice(1, 1 + hidden) : [];
		return {
			key: collapsed.length > 0 ? "…" : item.href,
			item,
			first: index === 0,
			current: index === items.length - 1,
			collapsed,
		};
	});
	return steps.filter((_, index) => index < 2 || index > hidden);
}
