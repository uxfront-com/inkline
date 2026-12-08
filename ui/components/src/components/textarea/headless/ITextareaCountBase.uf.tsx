import { computed, onUnmounted, ref, watch } from "@uxfront/unframework";

import type { TextareaCountBaseProps } from "../types.ts";

/** Share of the limit people have to reach before the count is announced. */
const NEAR_LIMIT = 0.8;
/** How long people pause, in milliseconds, before the count is announced. */
const PAUSE = 1000;

// The count of a textarea with a limit: how many characters are left, or how many too many, counted
// in code points. Its text is worked out in render, so a server render shows it. Over the limit, it's
// marked `data-over-limit`.
//
// Screen readers hear it once people pause near the limit, rather than on every keystroke, which
// would talk over what they're typing. It's announced through the page's one polite live region,
// `[data-inkline-announcer]`, which `IButtonBase` shares too: whoever uses it first creates it, each
// user counts itself in the attribute, and the last one to unmount removes it. Screen readers
// announce only changes to a region that's already in the page, so the count readies the region as
// soon as its text changes, a pause before it says anything there. Nothing is in the page before
// that, so a server render, and Astro's, matches the client's.
export default function ITextareaCountBase({ id, value = "", limit }: TextareaCountBaseProps) {
	// Code points rather than UTF-16 code units, which is how many databases count a length limit,
	// like PostgreSQL's \`varchar(n)\`, so an emoji made of several, like a family, counts as several.
	const left = computed(() => limit - Array.from(value).length);
	const text = computed(() => {
		const count = Math.abs(left.value);
		const characters = count === 1 ? "character" : "characters";
		return left.value < 0 ? `${count} ${characters} too many` : `${count} ${characters} left`;
	});
	const timer = ref<ReturnType<typeof setTimeout> | undefined>(undefined);
	const announced = ref("");
	const counted = ref(false);

	function announcer(): HTMLElement {
		let region = document.querySelector<HTMLElement>("[data-inkline-announcer]");
		if (!region) {
			region = document.createElement("div");
			region.setAttribute("role", "status");
			region.setAttribute("data-inkline-announcer", "0");
			// Visually hidden, but not with display: none, which would take it out of the accessibility
			// tree.
			region.style.cssText =
				"position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap";
			document.body.append(region);
		}
		if (!counted.value) {
			counted.value = true;
			const count = Number(region.getAttribute("data-inkline-announcer")) + 1;
			region.setAttribute("data-inkline-announcer", String(count));
		}
		return region;
	}

	onUnmounted(() => {
		clearTimeout(timer.value);
		const region = document.querySelector<HTMLElement>("[data-inkline-announcer]");
		if (!counted.value || !region) return;
		const count = Number(region.getAttribute("data-inkline-announcer")) - 1;
		if (count > 0) region.setAttribute("data-inkline-announcer", String(count));
		else region.remove();
	});

	watch(
		() => value,
		() => {
			// Ready a pause before anything is said in it.
			announcer();
			clearTimeout(timer.value);
			timer.value = setTimeout(() => {
				if (limit - left.value < limit * NEAR_LIMIT || text.value === announced.value) return;
				announced.value = text.value;
				// A new node each time, so the same message is announced again.
				const message = document.createElement("div");
				message.textContent = text.value;
				announcer().replaceChildren(message);
			}, PAUSE);
		},
		{ flush: "post" },
	);

	return (
		<span data-slot="count" id={id} data-over-limit={left.value < 0 ? "" : undefined}>
			{text.value}
		</span>
	);
}
