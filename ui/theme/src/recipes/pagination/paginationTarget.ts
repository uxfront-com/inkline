import type { Styleframe } from "@styleframe/core";

/** The least width of an item and an ellipsis in each size. `md` is the one with no class. */
const WIDTHS = { sm: "2rem", md: "2.5rem", lg: "3rem" };
/** The least width and height of a target for a finger, from WCAG 2.5.5. */
const TOUCH = "2.75rem";

/** The classes that `styleTarget` reads the size from. */
export const sizeClasses = [
	{ match: { size: "sm" as const }, className: "-size-sm" },
	{ match: { size: "lg" as const }, className: "-size-lg" },
];

/**
 * The least size of an item or an ellipsis, `target`. They share it, since one often takes the other's
 * place in the row, and Next would move if the two weren't as wide. Both grow for a finger too.
 */
export function styleTarget({ selector }: Styleframe, target: string): void {
	selector(target, { minWidth: WIDTHS.md });
	selector(`${target}.-size-sm`, { minWidth: WIDTHS.sm });
	selector(`${target}.-size-lg`, { minWidth: WIDTHS.lg });
	// `:root` puts it over the sizes, whatever the order.
	selector(`:root ${target}`, {
		"@media (any-pointer: coarse)": { minHeight: TOUCH, minWidth: TOUCH },
	});
	selector(`:root ${target}.-size-lg`, {
		"@media (any-pointer: coarse)": { minWidth: WIDTHS.lg },
	});
}
