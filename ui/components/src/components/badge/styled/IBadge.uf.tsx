import { computed, defineSlots } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";
import { badgeRecipe } from "virtual:styleframe";

import IBadgeBase from "../headless/IBadgeBase.uf.tsx";
import type { BadgeProps } from "../types.ts";

/**
 * The styled Badge: the headless badge with the theme's badge recipe. It shows a status or a count,
 * like "New" or "3", and `accessibleLabel` says what a count means. `leading` takes an icon, which is
 * decorative. The data attributes show the color, variant and size in effect, the recipe's defaults
 * included.
 */
export default function IBadge({
	label,
	accessibleLabel,
	iconOnly = false,
	color = "neutral",
	variant = "solid",
	size = "sm",
}: BadgeProps) {
	const slots = defineSlots<{ default?(): Element; leading?(): Element }>();
	const hasLabel = computed(() => label !== undefined);

	return (
		<IBadgeBase
			class={badgeRecipe({ color, variant, size })}
			accessibleLabel={accessibleLabel}
			iconOnly={iconOnly}
			color={color}
			variant={variant}
			size={size}
		>
			{{
				// A fallback only with a `label`, as in `IBadgeBase`, so a badge is valid in a button on Qwik.
				default: () =>
					hasLabel.value ? <>{slots.default?.() ?? label}</> : <>{slots.default?.()}</>,
				leading: slots.leading,
			}}
		</IBadgeBase>
	);
}
