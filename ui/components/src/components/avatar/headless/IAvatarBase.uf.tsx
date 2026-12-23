import { defineSlots, onMounted, onUnmounted, ref, useTemplateRef } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";

import { avatarLabel } from "../label";
import { PHOTO_EVENT, watchPhoto } from "../photo";
import type { AvatarBaseProps } from "../types.ts";

// A shape for each status, so nobody has to tell them apart by color: a disc, a crescent, a disc
// with a bar cut out and a ring. They fill a 16 × 16 box.
const STATUS_SHAPES = {
	online: "M8 0a8 8 0 1 0 0 16A8 8 0 0 0 8 0Z",
	away: "M6 .25a8 8 0 1 0 9.75 9.75A7.5 7.5 0 0 1 6 .25Z",
	busy: "M8 0a8 8 0 1 0 0 16A8 8 0 0 0 8 0ZM3.5 6.25h9v3.5h-9Z",
	offline: "M8 0a8 8 0 1 0 0 16A8 8 0 0 0 8 0Zm0 3.75a4.25 4.25 0 1 1 0 8.5 4.25 4.25 0 0 1 0-8.5Z",
};

// One picture to assistive technologies, named by `alt` and the status's word, or nothing at all
// when it has neither. It takes no focus: a link or a button goes around it.
//
// The initials or the icon are always in the page, and the photo lies over them, so there's
// something to show before the photo loads and after it fails. `photo.ts` says which of the two it
// was, in `data-image`, and a stylesheet hides a photo that failed. On Astro, which runs no client
// code, `data-image` never appears.
//
// The image is a direct child of the root, and so is one of your own in the `image` slot.
export default function IAvatarBase({
	src,
	srcset,
	sizes,
	loading,
	alt = "",
	initials,
	status,
	statusLabel,
}: AvatarBaseProps) {
	const slots = defineSlots<{
		/** Your own `<img>` or image component, in place of `src`. Give it an empty `alt`. */
		image?(): Element;
		/** Your own icon, shown when there are no initials. */
		icon?(): Element;
	}>();
	const root = useTemplateRef<HTMLSpanElement>();
	const image = ref<"loaded" | "failed" | undefined>(undefined);
	let stop: (() => void) | undefined;

	onMounted(() => {
		const el = root.value;
		if (!el) return;
		el.addEventListener(PHOTO_EVENT, (event) => {
			// An event with no `detail` has `null` there.
			image.value = (event as CustomEvent<"loaded" | "failed" | null>).detail ?? undefined;
		});
		stop = watchPhoto(el);
	});
	onUnmounted(() => stop?.());

	// The name is worked out in the markup, not in a `computed`: Qwik's misses a `status` that's first
	// passed after the avatar is in the page.
	return (
		<span
			ref={root}
			role={avatarLabel(alt, status, statusLabel) ? "img" : undefined}
			aria-label={avatarLabel(alt, status, statusLabel) || undefined}
			aria-hidden={avatarLabel(alt, status, statusLabel) ? undefined : "true"}
			data-status={status}
			data-image={image.value}
		>
			{initials ? (
				<span data-slot="initials">{initials}</span>
			) : (
				<span data-slot="icon">
					{slots.icon?.() ?? (
						<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
							<path d="M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Zm0 2c-4.4 0-8 2.4-8 5.5V21h16v-1.5c0-3.1-3.6-5.5-8-5.5Z" />
						</svg>
					)}
				</span>
			)}
			{slots.image?.() ??
				(src ? (
					<img data-slot="image" alt="" loading={loading} sizes={sizes} srcset={srcset} src={src} />
				) : null)}
			{status ? (
				<span data-slot="status">
					<svg viewBox="0 0 16 16" fill="currentColor" fill-rule="evenodd" aria-hidden="true">
						<path d={STATUS_SHAPES[status]} />
					</svg>
				</span>
			) : null}
		</span>
	);
}
