import { defineEmits, defineSlots } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";
import { buttonRecipe, spinnerCircleRecipe } from "virtual:styleframe";

import IButtonBase from "../headless/IButtonBase.uf.tsx";
import type { ButtonProps } from "../types.ts";

/**
 * The styled Button: the headless button with the theme's button recipe, and the Spinner's markup
 * while it's loading. The Spinner's `<svg>` takes the spinner circle recipe, which turns it, and the
 * Spinner's own `spinner` class, which the button recipe centers and colors. `leading` and
 * `trailing` take icons, which are decorative. The data attributes show the variant, colour and
 * size in effect, the recipe's defaults included.
 */
export default function IButton({
	label,
	type,
	href,
	disabled,
	focusableWhenDisabled,
	loading,
	loadingLabel,
	iconOnly,
	color = "neutral",
	variant = "solid",
	size = "md",
	block = false,
	id,
	ariaLabel,
	ariaDescribedby,
	ariaPressed,
	ariaExpanded,
	ariaHaspopup,
	ariaControls,
}: ButtonProps) {
	const emit = defineEmits<{ click: [] }>();
	const slots = defineSlots<{ default?(): Element; leading?(): Element; trailing?(): Element }>();

	return (
		<IButtonBase
			class={[buttonRecipe({ color, variant, size }), { "button--block": block }]}
			type={type}
			href={href}
			disabled={disabled}
			focusableWhenDisabled={focusableWhenDisabled}
			loading={loading}
			loadingLabel={loadingLabel}
			iconOnly={iconOnly}
			id={id}
			ariaLabel={ariaLabel}
			ariaDescribedby={ariaDescribedby}
			ariaPressed={ariaPressed}
			ariaExpanded={ariaExpanded}
			ariaHaspopup={ariaHaspopup}
			ariaControls={ariaControls}
			variant={variant}
			color={color}
			size={size}
			onClick={() => emit("click")}
		>
			{{
				default: () => <>{slots.default?.() ?? label}</>,
				leading: slots.leading,
				trailing: slots.trailing,
				spinner: () => (
					<svg
						class={["spinner", spinnerCircleRecipe({ size: "inherit" })]}
						viewBox="0 0 16 16"
						aria-hidden="true"
						data-slot="spinner"
					>
						<circle
							data-slot="track"
							cx="8"
							cy="8"
							r="6.5"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
							opacity="0.25"
						/>
						<path
							data-slot="indicator"
							d="M8 1.5a6.5 6.5 0 0 1 6.5 6.5"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
							stroke-linecap="round"
						/>
					</svg>
				),
			}}
		</IButtonBase>
	);
}
