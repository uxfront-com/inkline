// A harness parent. `default` is a headless tooltip on a native button, and `pointer` one with an
// arrow of its own. Both have room around them for a tooltip on every side.
import ITooltipBase from "../../../src/components/tooltip/headless/ITooltipBase.uf.tsx";
import type { TooltipBaseProps } from "../../../src/components/tooltip/types.ts";

export interface TooltipBaseCaseProps extends Partial<TooltipBaseProps> {
	scenario?: "default" | "pointer";
}

export default function TooltipBaseCase({
	scenario = "default",
	trigger = "archive",
	label = "Archived projects stay in search",
	type,
	delay,
	placement,
	arrow,
}: TooltipBaseCaseProps) {
	return (
		<div style="padding: 80px 320px">
			<button type="button" id="archive">
				Archive
			</button>
			{scenario === "default" ? (
				<ITooltipBase
					trigger={trigger}
					label={label}
					type={type}
					delay={delay}
					placement={placement}
					arrow={arrow}
				/>
			) : (
				<ITooltipBase trigger={trigger} label={label} class="mine">
					{{ pointer: () => <i data-slot="arrow" aria-hidden="true" class="mine-arrow" /> }}
				</ITooltipBase>
			)}
		</div>
	);
}
