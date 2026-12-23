import { defineSlots } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";
import { linkRecipe } from "virtual:styleframe";

import ILinkBase from "../headless/ILinkBase.uf.tsx";
import type { LinkProps } from "../types.ts";

/**
 * The styled Link: the headless link with the theme's link recipe. It takes people to a page, a
 * section or a file. `inline` sits in a sentence, underlined, and `standalone` in a place that already
 * shows it's a link, like a menu. `leading` and `trailing` take an icon, which is decorative.
 */
export default function ILink({
	label,
	href,
	target,
	newTabLabel = "(opens in new tab)",
	variant = "inline",
	color = "primary",
}: LinkProps) {
	const slots = defineSlots<{
		default?(): Element;
		leading?(): Element;
		trailing?(): Element;
	}>();

	return (
		<ILinkBase
			class={linkRecipe({ variant, color })}
			label={label}
			href={href}
			target={target}
			newTabLabel={newTabLabel}
			variant={variant}
			color={color}
		>
			{{
				default: () => <>{slots.default?.() ?? label}</>,
				leading: slots.leading,
				trailing: slots.trailing,
			}}
		</ILinkBase>
	);
}
