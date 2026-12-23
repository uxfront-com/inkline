import { progressBarRecipe, progressRecipe } from "virtual:styleframe";

import IProgressBase from "../headless/IProgressBase.uf.tsx";
import type { ProgressProps } from "../types.ts";

/**
 * The styled Progress: the headless progress bar with the theme's two progress recipes, one for the
 * track and one for the fill. It shows how far along a task is, or that it's running, while nobody
 * knows how far. It's as wide as what holds it, so a parent that shrinks to its content needs a width.
 */
export default function IProgress({
	value,
	max = 100,
	valueText,
	label,
	ariaLabelledby,
	ariaDescribedby,
	color = "primary",
	size = "md",
}: ProgressProps) {
	return (
		<IProgressBase
			class={progressRecipe({ size })}
			value={value}
			max={max}
			valueText={valueText}
			label={label}
			ariaLabelledby={ariaLabelledby}
			ariaDescribedby={ariaDescribedby}
			color={color}
			size={size}
		>
			{{
				indicator: () => (
					<div
						class={progressBarRecipe({ color, size })}
						data-slot="indicator"
						aria-hidden="true"
					/>
				),
			}}
		</IProgressBase>
	);
}
