// A harness parent. Each `scenario` renders a different set, with room around it for a tooltip on
// every side:
//
// - `default`: a Button and its tooltip, with a Button after it that has none.
// - `id`: the same, with an `id`, a class and a test id of the tooltip's own.
// - `toolbar`: three Buttons, each with a tooltip that shows its name.
// - `alone`: a tooltip whose trigger the spec adds to the page.
import IButton from "../../../src/components/button/styled/IButton.uf.tsx";
import ITooltip from "../../../src/components/tooltip/styled/ITooltip.uf.tsx";
import type { TooltipProps } from "../../../src/components/tooltip/types.ts";

export interface TooltipCaseProps extends Partial<TooltipProps> {
	scenario?: "default" | "id" | "toolbar" | "alone";
	/** The trigger's own `aria-describedby`. */
	describedby?: string;
	/** Whether the trigger's menu is open. Unset, it has no menu. */
	expanded?: boolean;
}

export default function TooltipCase({
	scenario = "default",
	trigger = "archive",
	label = "Archived projects stay in search",
	type,
	delay,
	placement,
	arrow,
	color,
	variant,
	size,
	describedby,
	expanded,
}: TooltipCaseProps) {
	return (
		<div style="padding: 80px 320px">
			<p id="own">Moves the project out of the list.</p>
			{scenario === "default" ? (
				<>
					<IButton
						id="archive"
						label="Archive"
						ariaDescribedby={describedby}
						ariaHaspopup={expanded === undefined ? undefined : "menu"}
						ariaExpanded={expanded}
					/>
					<ITooltip
						trigger={trigger}
						label={label}
						type={type}
						delay={delay}
						placement={placement}
						arrow={arrow}
						color={color}
						variant={variant}
						size={size}
					/>
					<IButton id="next" label="Next" />
				</>
			) : null}
			{scenario === "id" ? (
				<>
					<IButton id="archive" label="Archive" ariaDescribedby={describedby} />
					<ITooltip
						trigger={trigger}
						label={label}
						id="hint"
						class="wide"
						data-testid="archive-hint"
					/>
					<IButton id="next" label="Next" />
				</>
			) : null}
			{scenario === "toolbar" ? (
				<div role="group" aria-label="Formatting">
					<IButton id="bold" label="Bold" />
					<ITooltip trigger="bold" type="label" label="Bold" />
					<IButton id="italic" label="Italic" />
					<ITooltip trigger="italic" type="label" label="Italic" />
					<IButton id="underline" label="Underline" />
					<ITooltip trigger="underline" type="label" label="Underline" />
				</div>
			) : null}
			{scenario === "alone" ? <ITooltip trigger={trigger} label={label} /> : null}
		</div>
	);
}
