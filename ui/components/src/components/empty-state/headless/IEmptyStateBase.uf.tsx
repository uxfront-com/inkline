import { defineSlots, isDev, onMounted, onUnmounted, useTemplateRef } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";

import { announce as say, releaseAnnouncer } from "../../../announcer/announcer";
import { spoken } from "../../alert/spoken";
import type { EmptyStateBaseProps } from "../types.ts";

// What stands where content would be, and says why there's none. The root has no role, since one
// that's there when the page loads is plain content. Attributes, classes and listeners land on it. A
// part renders only when it's given, so the same props always render the same markup.
//
// `announce` is for one that has just appeared. It goes through the page's one live region as the
// empty state mounts, since NVDA and JAWS miss a polite role that arrives with its text. It says the
// heading and the text once, and never the actions: a second search that finds nothing is a new empty
// state, with a key of its own. On Astro, which runs no client code, it says nothing.
//
// It never moves focus. The heading takes focus from a script, so the page can move it there once
// people delete the last item, and `Tab` skips it.
export default function IEmptyStateBase({ heading, headingLevel, announce }: EmptyStateBaseProps) {
	const slots = defineSlots<{
		/** Why it's empty, and what people can do about it. */
		default?(): Element;
		/** A picture or an icon. It's decoration, so everything it shows is in the words too. */
		media?(): Element;
		/** Buttons and links, which are never announced. The page moves focus when one fills the place. */
		actions?(): Element;
	}>();
	const content = useTemplateRef<HTMLDivElement>();
	// Kept for `onUnmounted`, where the template ref is already empty on some targets.
	let element: HTMLElement | undefined;

	onMounted(() => {
		const el = content.value;
		if (!el) return;
		const text = announce === "polite" ? spoken(el) : "";
		if (text) {
			say(el, text);
			element = el;
		}
		if (isDev) {
			if (!heading?.trim()) {
				console.warn(
					"[IEmptyState] has no heading: give it one, since it's what says why there's nothing here.",
					el,
				);
			}
		}
	});

	onUnmounted(() => {
		if (element) releaseAnnouncer(element);
		element = undefined;
	});

	return (
		<div>
			{slots.media ? (
				<div data-slot="media" aria-hidden="true">
					{slots.media?.()}
				</div>
			) : null}
			<div ref={content} data-slot="content">
				<component
					is={
						headingLevel === 2
							? "h2"
							: headingLevel === 3
								? "h3"
								: headingLevel === 4
									? "h4"
									: headingLevel === 5
										? "h5"
										: headingLevel === 6
											? "h6"
											: "p"
					}
					data-slot="heading"
					tabindex="-1"
				>
					{heading}
				</component>
				{slots.default ? <div data-slot="body">{slots.default?.()}</div> : null}
			</div>
			{slots.actions ? <div data-slot="actions">{slots.actions?.()}</div> : null}
		</div>
	);
}
