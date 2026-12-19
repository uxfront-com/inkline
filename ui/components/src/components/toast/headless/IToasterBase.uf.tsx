import {
	defineOptions,
	defineSlots,
	onMounted,
	onUnmounted,
	ref,
	useTemplateRef,
	watch,
} from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";

import IButtonBase from "../../button/headless/IButtonBase.uf.tsx";
import { CHANGE, connectToaster, disconnectToaster, shownToasts, updateToaster } from "../stack";
import type { ToasterProps, ToastView } from "../types.ts";

// Where the toasts that `toast()` raises show. Put one in the app's layout, last, so `Tab` reaches it
// last. It renders a `<section>` landmark, a closed `popover="manual"` while there's nothing to show,
// with a list of toasts, newest first. Each toast has an icon, its message and, last, a close button,
// with an action button before it when it has one. Every part has a `data-slot`, the toasts too, so a
// stylesheet reaches each one from the section's class.
//
// `stack.ts` does the rest: which toasts show, their timers, focus, the keys and where the section
// sits, inside the modal dialog on top while one is open. The component renders what it says shows.
// Attributes, classes and listeners land on the section, since that's what moves and what people see.
//
// On Astro, which runs no client code, it renders the closed section, and shows nothing.
export default function IToasterBase({
	label = "Notifications",
	hotkey,
	max = 3,
	duration,
	closeLabel = "Close",
	typeLabels,
	actionHint = "{action} available",
	...rest
}: ToasterProps) {
	defineOptions({ inheritAttrs: false });
	// Each one replaces a button's whole element, so a styled Toaster can give it a look. Keep the
	// `data-slot`, which is how the stack knows what was pressed.
	const slots = defineSlots<{
		action?(props: { label: string }): Element;
		close?(props: { label: string }): Element;
	}>();
	const section = useTemplateRef<HTMLElement>();
	const toasts = ref<Array<ToastView>>([]);
	// Kept for `onUnmounted`, where the template ref is already empty on some targets.
	let element: HTMLElement | undefined;

	// `hotkey` and `duration` take `null`, so they're resolved here, not in the parameters.
	function options() {
		return {
			hotkey: hotkey === null ? null : (hotkey ?? "F8"),
			max,
			duration: duration === null ? null : (duration ?? 6000),
			actionHint,
			typeLabels: {
				success: typeLabels?.success ?? "Success",
				warning: typeLabels?.warning ?? "Warning",
				error: typeLabels?.error ?? "Error",
			},
		};
	}

	onMounted(() => {
		const el = section.value;
		if (!el) return;
		element = el;
		const signal = connectToaster(el, options());
		el.addEventListener(
			CHANGE,
			() => {
				toasts.value = shownToasts(el);
			},
			{ signal },
		);
	});

	watch(
		() => [hotkey, max, duration, actionHint, typeLabels],
		() => {
			if (element) updateToaster(element, options());
		},
		{ flush: "post" },
	);

	onUnmounted(() => {
		if (element) disconnectToaster(element);
		element = undefined;
	});

	return (
		<div data-toaster="">
			<section
				{...rest}
				ref={section}
				popover="manual"
				aria-label={hotkey === null ? label : `${label} (${hotkey ?? "F8"})`}
			>
				<ol data-slot="list">
					{toasts.value.map((item) => (
						<li
							key={item.id}
							data-slot="toast"
							tabindex="-1"
							data-id={item.id}
							data-type={item.type}
						>
							{/* A different shape for each type, so the type never rests on color alone. */}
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
								{item.type === "success" ? (
									<path d="M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM8 12l3 3 5-6" />
								) : item.type === "warning" ? (
									<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0ZM12 9v4M12 17h.01" />
								) : item.type === "error" ? (
									<path d="M7.9 2h8.2L22 7.9v8.2L16.1 22H7.9L2 16.1V7.9ZM15 9l-6 6M9 9l6 6" />
								) : (
									<path d="M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 16v-4M12 8h.01" />
								)}
							</svg>
							<p data-slot="message">
								{item.typeLabel ? <span data-slot="type">{`${item.typeLabel}: `}</span> : null}
								{item.message}
							</p>
							{item.action
								? (slots.action?.({ label: item.action }) ?? (
										<IButtonBase data-slot="action" label={item.action} />
									))
								: null}
							{/* Last, so screen readers reach the message first. */}
							{slots.close?.({ label: closeLabel }) ?? (
								<IButtonBase data-slot="close" label={closeLabel} iconOnly={true}>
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
							)}
						</li>
					))}
				</ol>
			</section>
		</div>
	);
}
