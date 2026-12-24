import {
	defineEmits,
	defineSlots,
	isDev,
	onMounted,
	onUnmounted,
	useTemplateRef,
} from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";

import { announce as say, releaseAnnouncer } from "../../../announcer/announcer";
import IButtonBase from "../../button/headless/IButtonBase.uf.tsx";
import { spoken } from "../spoken";
import type { AlertBaseProps } from "../types.ts";

// Something people need to know or fix, right on the page. The root has no role, since an alert that's
// there when the page loads is plain content, and one role around it all would read its buttons out as
// text. Attributes, classes and listeners land on it. A part renders only when it's given, so the same
// props always render the same markup.
//
// `announce` is for an alert that has just appeared. `assertive` puts `role="alert"` on the content,
// which leaves the buttons out of it, and works on every target. `polite` goes through the page's one
// live region as the alert mounts, since NVDA and JAWS miss a polite role that arrives with its text.
// It says the alert once: a new message is a new alert, with a key of its own. On Astro, which runs no
// client code, `polite` says nothing.
//
// It keeps no state: `close` fires, and the alert stays until the app removes it, and moves focus to
// what comes next.
export default function IAlertBase({
	type = "info",
	heading,
	headingLevel,
	announce,
	closable = false,
	closeLabel = "Close",
	typeLabels,
}: AlertBaseProps) {
	const emit = defineEmits<{ close: [] }>();
	const slots = defineSlots<{
		/** The message. */
		default?(): Element;
		/** Buttons and links, which are never part of what's announced. */
		actions?(): Element;
		/**
		 * Replaces the close button's whole element, and the `close` event with it: name it, and listen to
		 * a click on it, yourself. Give it `data-slot="close"`.
		 */
		close?(): Element;
	}>();
	const content = useTemplateRef<HTMLDivElement>();
	// Kept for `onUnmounted`, where the template ref is already empty on some targets.
	let element: HTMLElement | undefined;

	onMounted(() => {
		const el = content.value;
		if (!el) return;
		const text = spoken(el);
		if (text && announce === "polite") {
			say(el, text);
			element = el;
		}
		if (isDev) {
			if (!text) {
				console.warn(
					"[IAlert] has no heading and no message: give it one, since it's what people read and hear.",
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
		<div data-type={type}>
			{/* A different shape for each type, the Toast's, so the type never rests on color alone. */}
			<svg
				data-slot="icon"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="2"
				stroke-linecap="round"
				stroke-linejoin="round"
				aria-hidden="true"
			>
				{type === "success" ? (
					<path d="M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM8 12l3 3 5-6" />
				) : type === "warning" ? (
					<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0ZM12 9v4M12 17h.01" />
				) : type === "error" ? (
					<path d="M7.9 2h8.2L22 7.9v8.2L16.1 22H7.9L2 16.1V7.9ZM15 9l-6 6M9 9l6 6" />
				) : (
					<path d="M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 16v-4M12 8h.01" />
				)}
			</svg>
			<div ref={content} data-slot="content" role={announce === "assertive" ? "alert" : undefined}>
				{type === "info" ? null : (
					<span data-slot="type">
						{`${
							type === "success"
								? (typeLabels?.success ?? "Success")
								: type === "warning"
									? (typeLabels?.warning ?? "Warning")
									: (typeLabels?.error ?? "Error")
						}: `}
					</span>
				)}
				{heading ? (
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
					>
						{heading}
					</component>
				) : null}
				{slots.default ? <div data-slot="body">{slots.default?.()}</div> : null}
			</div>
			{slots.actions ? <div data-slot="actions">{slots.actions?.()}</div> : null}
			{/* Last, so screen readers reach the message and what to do about it first. */}
			{closable
				? (slots.close?.() ?? (
						<IButtonBase
							data-slot="close"
							label={closeLabel}
							iconOnly={true}
							onClick={() => emit("close")}
						>
							{{
								leading: () => (
									<svg
										viewBox="0 0 24 24"
										width="1em"
										height="1em"
										fill="none"
										stroke="currentColor"
										stroke-width="2"
										stroke-linecap="round"
									>
										<path d="M18 6 6 18M6 6l12 12" />
									</svg>
								),
							}}
						</IButtonBase>
					))
				: null}
		</div>
	);
}
