import { tooltipArrowRecipe, tooltipRecipe } from "virtual:styleframe";

import ITooltipBase from "../headless/ITooltipBase.uf.tsx";
import type { TooltipProps } from "../types.ts";

/**
 * The styled Tooltip: the headless tooltip and its arrow, with the theme's recipes. Render it right
 * after its trigger, and give it the trigger's `id`.
 */
export default function ITooltip({
	trigger,
	label,
	type,
	delay,
	placement = "top",
	arrow,
	color = "dark",
	variant = "solid",
	size = "md",
}: TooltipProps) {
	return (
		<ITooltipBase
			class={tooltipRecipe({ color, variant, size, placement })}
			trigger={trigger}
			label={label}
			type={type}
			delay={delay}
			placement={placement}
			arrow={arrow}
		>
			{{
				pointer: () => (
					<span
						class={tooltipArrowRecipe({ color, variant, placement })}
						data-slot="arrow"
						aria-hidden="true"
					/>
				),
			}}
		</ITooltipBase>
	);
}
