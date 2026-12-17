import { defineEmits, defineSlots, onUnmounted, useTemplateRef, watch } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";

import { announce, prepareAnnouncer, releaseAnnouncer } from "../../../announcer/announcer";
import ISpinnerBase from "../../spinner/headless/ISpinnerBase.uf.tsx";
import type { ButtonBaseProps } from "../types.ts";

// The native `<button>`, or with an `href` a link (`<a href>`) for navigation, with its parts in a
// fixed order: leading, label, trailing, spinner. The spinner is `ISpinnerBase`, the Open Components
// Spinner's markup, without the `spinner` class a theme styles it by, as the root has no `button`
// class.
//
// A loading button, and a disabled one that stays focusable, can't be activated, but keep their
// focus, so they're `aria-disabled` rather than natively disabled, on the server too, and the
// server's markup is the client's. `aria-disabled` stops nothing on its own, so the click handler
// cancels the click, which also cancels a form submission. That needs client code: until the
// component mounts, and on Astro, which runs no client code, a click still goes through. The
// handler reads only the element, so Qwik can run it synchronously, before the browser submits the
// form.
//
// A link that's disabled or loading drops its `href`, so it can't navigate even before it mounts,
// and stays `role="link"` with `aria-disabled`, since an `<a>` without `href` has no role. It keeps
// its focus with `tabindex="0"` while loading or focusable when disabled, and otherwise leaves the
// tab order, as a disabled button does. A link takes no `type`, `disabled` or `aria-pressed`,
// and the compiler leaves `popovertarget` off it.
//
// When loading starts, the button announces its `loadingLabel` in a polite live region outside it,
// since a region inside the button would change its name. Screen readers announce only changes to
// a region that's already in the page, and loading usually starts from a click, so the button
// prepares the region when it gets focus or a pointer press, in a task before the click. A button
// that starts loading with neither prepares it then, and that first message may go unannounced.
// `announcer.ts` keeps the page's one region, inside the open dialog people are in, if any.
export default function IButtonBase({
	label,
	type = "button",
	href,
	disabled = false,
	focusableWhenDisabled = false,
	loading = false,
	loadingLabel = "Loading",
	iconOnly = false,
	id,
	ariaLabel,
	ariaDescribedby,
	ariaPressed,
	ariaExpanded,
	ariaHaspopup,
	ariaControls,
	popovertarget,
	popovertargetaction,
	variant,
	color,
	size,
}: ButtonBaseProps) {
	// `click` fires on the native button's or link's click, unless it's disabled or loading. Other
	// listeners fall through to the root, but `click` is declared so that the guard below decides
	// when a consumer's handler runs, since `aria-disabled` stops no click on its own.
	const emit = defineEmits<{ click: [] }>();
	const slots = defineSlots<{
		default?(): Element;
		leading?(): Element;
		trailing?(): Element;
		spinner?(): Element;
	}>();
	// Stands for this button in the live region. It's the label's `<span>` rather than the root, since a
	// ref on `<component is>` isn't the element on Angular.
	const text = useTemplateRef<HTMLSpanElement>();
	// Kept for `onUnmounted`, where the template ref is already empty on some targets.
	let element: HTMLElement | undefined;

	// An `href` that's added or removed renders a new label, so the button lets go of the old one. It
	// does so once the new one is registered, since the last to leave takes the region with it.
	function keep(el: HTMLElement) {
		if (element && element !== el) releaseAnnouncer(element);
		element = el;
	}

	function prepare() {
		const el = text.value;
		if (!el) return;
		prepareAnnouncer(el);
		keep(el);
	}

	onUnmounted(() => {
		if (element) releaseAnnouncer(element);
	});

	watch(
		() => loading,
		(value) => {
			const el = text.value;
			if (!value || !el) return;
			announce(el, loadingLabel);
			keep(el);
		},
		{ flush: "post" },
	);

	return (
		<component
			is={href ? "a" : "button"}
			type={href ? undefined : type}
			href={href && !disabled && !loading ? href : undefined}
			role={href && (disabled || loading) ? "link" : undefined}
			tabindex={href && (loading || (disabled && focusableWhenDisabled)) ? 0 : undefined}
			id={id}
			disabled={disabled && !focusableWhenDisabled && !loading}
			aria-disabled={loading || (disabled && (focusableWhenDisabled || href)) ? "true" : undefined}
			aria-pressed={href ? undefined : ariaPressed}
			aria-expanded={ariaExpanded}
			aria-haspopup={ariaHaspopup}
			aria-controls={ariaControls}
			popovertarget={popovertarget}
			popovertargetaction={popovertargetaction}
			aria-label={ariaLabel}
			aria-describedby={ariaDescribedby}
			data-variant={variant}
			data-color={color}
			data-size={size}
			data-icon-only={iconOnly ? "" : undefined}
			data-loading={loading ? "" : undefined}
			onFocus={() => prepare()}
			onPointerdown={() => prepare()}
			onClick={(event: MouseEvent) => {
				if ((event.currentTarget as HTMLElement).getAttribute("aria-disabled") === "true")
					event.preventDefault();
				if ((event.currentTarget as HTMLElement).getAttribute("aria-disabled") !== "true")
					emit("click");
			}}
		>
			{slots.leading ? (
				<span data-slot="leading" aria-hidden="true">
					{slots.leading?.()}
				</span>
			) : null}
			<span ref={text} data-slot="label">
				{slots.default?.() ?? label}
			</span>
			{slots.trailing && !iconOnly ? (
				<span data-slot="trailing" aria-hidden="true">
					{slots.trailing?.()}
				</span>
			) : null}
			{loading ? (slots.spinner?.() ?? <ISpinnerBase data-slot="spinner" />) : null}
		</component>
	);
}
