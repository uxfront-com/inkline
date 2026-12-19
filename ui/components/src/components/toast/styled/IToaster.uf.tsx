import { toasterRecipe } from "virtual:styleframe";

import IButton from "../../button/styled/IButton.uf.tsx";
import IToasterBase from "../headless/IToasterBase.uf.tsx";
import type { ToasterProps } from "../types.ts";

/**
 * The styled Toaster: the headless stack with the theme's toaster and toast recipes, an outline
 * `IButton` for each action and a ghost one to close each toast. Put one in the app's layout, last,
 * then call `toast("Changes saved")` from anywhere. It never takes focus, and each toast stays long
 * enough to read.
 */
export default function IToaster({
	label = "Notifications",
	hotkey,
	max = 3,
	duration,
	closeLabel = "Close",
	typeLabels,
	actionHint = "{action} available",
}: ToasterProps) {
	// The toast recipe styles each toast from the stack's class, by its `data-slot`.
	return (
		<IToasterBase
			class={toasterRecipe()}
			label={label}
			hotkey={hotkey}
			max={max}
			duration={duration}
			closeLabel={closeLabel}
			typeLabels={typeLabels}
			actionHint={actionHint}
		>
			{{
				action: (button) => (
					<IButton data-slot="action" label={button.label} variant="outline" size="sm" />
				),
				close: (button) => (
					<IButton data-slot="close" label={button.label} variant="ghost" size="xs" iconOnly={true}>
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
					</IButton>
				),
			}}
		</IToasterBase>
	);
}
