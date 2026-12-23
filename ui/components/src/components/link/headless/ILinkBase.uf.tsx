import { defineSlots } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";

import type { LinkBaseProps } from "../types.ts";

// The root is the `<a>` itself, so `rel`, `download`, `hreflang`, `aria-current` and every listener
// land on it as they are. It keeps no state and listens for nothing, so it works before any script
// runs. It adds no `rel`, since browsers already give a new tab no opener.
export default function ILinkBase({
	label,
	href,
	target,
	newTabLabel = "(opens in new tab)",
	variant,
	color,
}: LinkBaseProps) {
	const slots = defineSlots<{
		default?(): Element;
		leading?(): Element;
		trailing?(): Element;
	}>();

	return (
		<a href={href} target={target} data-variant={variant} data-color={color}>
			{slots.leading ? (
				<span data-slot="leading" aria-hidden="true">
					{slots.leading?.()}
				</span>
			) : null}
			<span data-slot="label">{slots.default?.() ?? label}</span>
			{slots.trailing ? (
				<span data-slot="trailing" aria-hidden="true">
					{slots.trailing?.()}
				</span>
			) : null}
			{/* Visible words, so voice control users can say the whole name. The space before them is
			    inside the string, where a formatter can't drop it. An empty href is a link too. */}
			{href !== undefined && target === "_blank" ? (
				<span data-slot="new-tab">{` ${newTabLabel}`}</span>
			) : null}
		</a>
	);
}
