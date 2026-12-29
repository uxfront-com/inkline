import {
	computed,
	defineEmits,
	defineModel,
	defineSlots,
	nextTick,
	onMounted,
	onUnmounted,
	ref,
	useTemplateRef,
	watch,
} from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";

import { announce, prepareAnnouncer, releaseAnnouncer } from "../../../announcer/announcer";
import ISliderBase from "../../slider/headless/ISliderBase.uf.tsx";
import { degrees, nameOf, percent, pureHue, readColor, START, toHex } from "../color";
import {
	canUseEyedropper,
	CHANGED,
	connectPanel,
	ENDED,
	MOVED,
	PICKED,
	REDRAW,
	RESTART,
	tell,
	tellField,
} from "../layer";
import type { PickedColor } from "../layer.ts";
import { hasMoved, heldFrom, isSame, labelsFor, partsOf, picksFrom } from "../state";
import type { ColorParts, ColorPickerPanelBaseProps } from "../types.ts";

// The square, the hue, the opacity, the eyedropper and the swatches. `IColorPickerBase` puts it in its
// popup, or in the page with `inline`, and it works on its own too.
//
// The square is two native range inputs, one for each way it moves, since a slider has one value and
// touch screen readers move only native ones. They're invisible over it, and the square takes the
// presses. `form=""` keeps them out of the form, whose reset would move them. The tracks are Sliders.
//
// It holds the exact color, in parts, since hex can't say the hue of a gray or the saturation of black.
// `value` is that color in hex.
export default function IColorPickerPanelBase({
	id,
	alpha = false,
	swatches = [],
	eyedropper = true,
	locale = "en-US",
	labels,
	disabled = false,
	size = "md",
	classes,
}: ColorPickerPanelBaseProps) {
	/** The color as `#rrggbb`, or `#rrggbbaa` with `alpha` when it isn't opaque. It's `""` for none. */
	const value = defineModel<string>("value", { default: "" });
	const emit = defineEmits<{
		/** Once at the end of a change, with the color: a drag, a key, a swatch or a pick from the screen. Save on this one. */
		commit: [value: string];
	}>();
	const slots = defineSlots<{
		/** The icon in the eyedropper's button. */
		icon?(): Element;
	}>();
	const root = useTemplateRef<HTMLDivElement>();
	// Kept for `onUnmounted`, where the template ref is already empty on some targets.
	let element: HTMLElement | undefined;
	let controller: AbortController | undefined;

	const parts = ref<ColorParts>(partsOf(heldFrom(value.value, alpha)));
	// Whole numbers for the inputs, since React writes any other into the markup.
	const hue = ref(Math.round(partsOf(heldFrom(value.value, alpha)).hue));
	const saturation = ref(Math.round(partsOf(heldFrom(value.value, alpha)).saturation));
	const brightness = ref(Math.round(partsOf(heldFrom(value.value, alpha)).brightness));
	const opacity = ref(Math.round(partsOf(heldFrom(value.value, alpha)).opacity));
	const canPick = ref(false);

	const words = computed(() => labelsFor(labels));
	const held = computed(() => heldFrom(value.value, alpha));
	const picks = computed(() => picksFrom(swatches, alpha));
	const spoken = computed(() => nameOf(parts.value, words.value, locale));
	// With no opacity, whose number the opacity's track says on its own.
	const opaque = computed<ColorParts>(() => ({ ...parts.value, opacity: START.opacity }));

	onMounted(() => {
		const el = root.value;
		if (!el) return;
		element = el;
		controller = new AbortController();
		const { signal } = controller;

		// These are in here, and not in the component, since Qwik makes a component's function async for a
		// listener, and the next key would come before it.
		let current = parts.value;
		/** The color the page and the panel last agreed on. */
		let settled = held.value;
		/** The color from before the change people are making. */
		let before: { parts: ColorParts; color: string } | undefined;
		let answers = 0;
		const draw = (next: ColorParts) => {
			current = next;
			parts.value = next;
			hue.value = Math.round(next.hue);
			saturation.value = Math.round(next.saturation);
			brightness.value = Math.round(next.brightness);
			opacity.value = Math.round(next.opacity);
		};
		const show = (color: string, last: ColorParts) => {
			settled = color;
			draw(partsOf(color, last));
		};
		const take = (some: Partial<ColorParts>) => {
			before ??= { parts: current, color: settled };
			const next = { ...current, ...some };
			draw(alpha ? next : { ...next, opacity: START.opacity });
			const color = toHex(current);
			if (!isSame(color, settled)) {
				settled = color;
				value.value = color;
			}
			// When the page doesn't take a change, the panel goes back to the color the page holds.
			answers += 1;
			const answer = answers;
			void nextTick().then(() => {
				if (signal.aborted || answer !== answers || isSame(held.value, settled)) return;
				show(held.value, current);
			});
		};
		/** The end of a change. One that ends where it started has nothing to save. */
		const finish = () => {
			if (!before) return;
			const isNew = hasMoved(before.parts, current) || !isSame(before.color, settled);
			before = undefined;
			if (isNew) emit("commit", settled);
			tellField(el, { color: settled, isNew });
		};

		canPick.value = canUseEyedropper();
		prepareAnnouncer(el);
		el.addEventListener(
			MOVED,
			(event) => {
				take((event as CustomEvent<Partial<ColorParts>>).detail);
			},
			{ signal },
		);
		el.addEventListener(ENDED, () => finish(), { signal });
		el.addEventListener(
			PICKED,
			(event) => {
				const { color, announced } = (event as CustomEvent<PickedColor>).detail;
				const picked = readColor(color, current);
				if (!picked) return;
				take(picked.parts);
				finish();
				if (announced) announce(el, nameOf(current, words.value, locale));
			},
			{ signal },
		);
		el.addEventListener(REDRAW, () => draw(current), { signal });
		el.addEventListener(
			RESTART,
			(event) => {
				before = undefined;
				show((event as CustomEvent<string>).detail, START);
			},
			{ signal },
		);
		// The page or the field set another color. A gray keeps the hue there was.
		el.addEventListener(
			CHANGED,
			() => {
				if (!isSame(held.value, settled)) show(held.value, current);
			},
			{ signal },
		);
		connectPanel(el, signal);
	});
	watch(
		() => held.value,
		() => {
			if (element) tell(element, CHANGED);
		},
	);
	onUnmounted(() => {
		controller?.abort();
		if (element) releaseAnnouncer(element);
		element = undefined;
	});

	return (
		<div
			ref={root}
			data-slot="panel"
			data-size={size}
			style={{
				"--color-picker--hue": String(parts.value.hue),
				"--color-picker--color": toHex(opaque.value),
				"--color-picker--x": `${parts.value.saturation}%`,
				"--color-picker--y": `${100 - parts.value.brightness}%`,
			}}
		>
			<div data-slot="surfaces" class={classes?.surfaces}>
				<div data-slot="square" role="group" aria-label={words.value.area} class={classes?.square}>
					<input
						type="range"
						form=""
						data-channel="saturation"
						data-autofocus=""
						id={`${id}-saturation`}
						min="0"
						max="100"
						v-model_number={saturation.value}
						disabled={disabled}
						aria-label={words.value.saturation}
						aria-valuetext={`${percent(parts.value.saturation, locale)}, ${spoken.value}`}
					/>
					<input
						type="range"
						form=""
						data-channel="brightness"
						id={`${id}-brightness`}
						min="0"
						max="100"
						v-model_number={brightness.value}
						disabled={disabled}
						aria-label={words.value.brightness}
						aria-orientation="vertical"
						aria-valuetext={`${percent(parts.value.brightness, locale)}, ${spoken.value}`}
					/>
					<span data-slot="thumb" aria-hidden="true" class={classes?.thumb} />
				</div>
				<ISliderBase
					data-slot="hue"
					class={classes?.track}
					id={`${id}-hue`}
					orientation="vertical"
					max={360}
					disabled={disabled}
					ariaLabel={words.value.hue}
					valueText={`${degrees(parts.value.hue, locale)}, ${nameOf(pureHue(parts.value.hue), words.value, locale)}`}
					v-model:value={hue.value}
				>
					{{ parts: () => <span data-slot="thumb" aria-hidden="true" class={classes?.thumb} /> }}
				</ISliderBase>
				{alpha ? (
					<ISliderBase
						data-slot="opacity"
						class={classes?.track}
						id={`${id}-opacity`}
						orientation="vertical"
						disabled={disabled}
						ariaLabel={words.value.opacity}
						valueText={`${percent(parts.value.opacity, locale)}, ${nameOf(opaque.value, words.value, locale)}`}
						v-model:value={opacity.value}
					>
						{{ parts: () => <span data-slot="thumb" aria-hidden="true" class={classes?.thumb} /> }}
					</ISliderBase>
				) : null}
			</div>
			{canPick.value && eyedropper ? (
				<button
					type="button"
					data-slot="eyedropper"
					aria-label={words.value.eyedropper}
					disabled={disabled}
				>
					{slots.icon?.() ?? (
						<svg
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
							stroke-linecap="round"
							stroke-linejoin="round"
							aria-hidden="true"
						>
							<path d="m2 22 1-1h3l9-9M3 21v-3l9-9m3-3 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3l.4.4Z" />
						</svg>
					)}
				</button>
			) : null}
			{picks.value.length > 0 ? (
				<div data-slot="swatches" role="group" aria-label={words.value.swatches}>
					{picks.value.map((swatch) => (
						<button
							key={swatch.value}
							type="button"
							data-slot="swatch"
							data-color={swatch.value}
							aria-label={swatch.label}
							aria-pressed={isSame(swatch.value, held.value) ? "true" : "false"}
							disabled={disabled}
							style={{ "--color-picker--swatch": swatch.value }}
						/>
					))}
				</div>
			) : null}
		</div>
	);
}
