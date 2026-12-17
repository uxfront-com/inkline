import { computed, onUnmounted, ref, useTemplateRef, watch } from "@uxfront/unframework";

import { announce, prepareAnnouncer, releaseAnnouncer } from "../../../announcer/announcer";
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
// which `announcer.ts` keeps and `IButtonBase` shares too. Screen readers announce only changes to a
// region that's already in the page, so the count readies the region as soon as its text changes, a
// pause before it says anything there. Nothing is in the page before that, so a server render, and
// Astro's, matches the client's.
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
	const root = useTemplateRef<HTMLSpanElement>();
	// Kept for `onUnmounted`, where the template ref is already empty on some targets.
	let element: HTMLElement | undefined;

	onUnmounted(() => {
		clearTimeout(timer.value);
		if (element) releaseAnnouncer(element);
	});

	watch(
		() => value,
		() => {
			const el = root.value;
			if (!el) return;
			element = el;
			// Ready a pause before anything is said in it.
			prepareAnnouncer(el);
			clearTimeout(timer.value);
			timer.value = setTimeout(() => {
				if (limit - left.value < limit * NEAR_LIMIT || text.value === announced.value) return;
				announced.value = text.value;
				announce(el, text.value);
			}, PAUSE);
		},
		{ flush: "post" },
	);

	return (
		<span ref={root} data-slot="count" id={id} data-over-limit={left.value < 0 ? "" : undefined}>
			{text.value}
		</span>
	);
}
