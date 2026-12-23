import { defineSlots } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";
import { avatarRecipe } from "virtual:styleframe";

import IAvatarBase from "../headless/IAvatarBase.uf.tsx";
import type { AvatarProps } from "../types.ts";

/**
 * The styled Avatar: the headless avatar with the theme's avatar recipe. It shows a person or a team
 * from a photo, and falls back to their initials, then to an icon. `data-size` shows the size in
 * effect, `md` by default, which the status's dot is sized by.
 */
export default function IAvatar({
	src,
	srcset,
	sizes,
	loading,
	alt = "",
	initials,
	status,
	statusLabel,
	color = "neutral",
	variant = "soft",
	shape = "circle",
	size = "md",
}: AvatarProps) {
	const slots = defineSlots<{
		/** Your own `<img>` or image component, in place of `src`. Give it an empty `alt`. */
		image?(): Element;
		/** Your own icon, shown when there are no initials. */
		icon?(): Element;
	}>();

	return (
		<IAvatarBase
			class={avatarRecipe({ color, variant, shape, size })}
			data-size={size}
			src={src}
			srcset={srcset}
			sizes={sizes}
			loading={loading}
			alt={alt}
			initials={initials}
			status={status}
			statusLabel={statusLabel}
		>
			{{ image: slots.image, icon: slots.icon }}
		</IAvatarBase>
	);
}
