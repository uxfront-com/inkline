import { onMounted, onUnmounted, ref, watch } from "@uxfront/unframework";

import { countText, remaining } from "../count.ts";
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
// user counts itself in the attribute, and the last one to unmount removes it. The count prepares
// the region once it's mounted, since screen readers announce only changes to a region that's
// already in the page.
export default function ITextareaCountBase({ id, value = "", limit }: TextareaCountBaseProps) {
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

	onMounted(() => {
		announcer();
	});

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
		(next) => {
			clearTimeout(timer.value);
			timer.value = setTimeout(() => {
				const left = remaining(next, limit);
				const text = countText(left);
				if (limit - left < limit * NEAR_LIMIT || text === announced.value) return;
				announced.value = text;
				// A new node each time, so the same message is announced again.
				const message = document.createElement("div");
				message.textContent = text;
				announcer().replaceChildren(message);
			}, PAUSE);
		},
		{ flush: "post" },
	);

	return (
		<span data-slot="count" id={id} data-over-limit={remaining(value, limit) < 0 ? "" : undefined}>
			{countText(remaining(value, limit))}
		</span>
	);
}
