import { computed, defineSlots } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";
import { placeholderRecipe } from "virtual:styleframe";

import IPlaceholderBase from "../headless/IPlaceholderBase.uf.tsx";
import type { PlaceholderProps } from "../types.ts";

/**
 * The styled Placeholder: the headless one with the theme's placeholder recipe. It marks where content
 * will go on a page that isn't finished, and `label` says what. It's as wide as its container, and a
 * class of yours sets its height or its ratio. Content that's loading takes the Skeleton.
 */
export default function IPlaceholder({ label }: PlaceholderProps) {
	const slots = defineSlots<{ default?(): Element }>();
	const hasLabel = computed(() => label !== undefined);

	return (
		<IPlaceholderBase class={placeholderRecipe()}>
			{hasLabel.value ? <>{slots.default?.() ?? label}</> : <>{slots.default?.()}</>}
		</IPlaceholderBase>
	);
}
