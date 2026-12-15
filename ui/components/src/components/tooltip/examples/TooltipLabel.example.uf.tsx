import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import ITooltip from "../styled/ITooltip.uf.tsx";

// Room around the trigger, so its tooltip opens on its own side in a small frame too.
/**
 * Icon-only formatting buttons, whose tooltips show the names their hidden labels already give them.
 * Once one is open, the next opens without a delay.
 *
 * @category Components/Overlays/Tooltip
 */
export default function TooltipLabel() {
	return (
		<div role="group" aria-label="Formatting" class="_display:flex _gap:2xs _padding-y:[3rem]">
			<IButton id="bold" variant="ghost" iconOnly={true} label="Bold">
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
							stroke-linejoin="round"
						>
							<path d="M6 12h9a4 4 0 0 1 0 8H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h7a4 4 0 0 1 0 8" />
						</svg>
					),
				}}
			</IButton>
			<ITooltip trigger="bold" type="label" label="Bold" />
			<IButton id="italic" variant="ghost" iconOnly={true} label="Italic">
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
							stroke-linejoin="round"
						>
							<path d="M19 4h-9" />
							<path d="M14 20H5" />
							<path d="M15 4 9 20" />
						</svg>
					),
				}}
			</IButton>
			<ITooltip trigger="italic" type="label" label="Italic" />
			<IButton id="underline" variant="ghost" iconOnly={true} label="Underline">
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
							stroke-linejoin="round"
						>
							<path d="M6 4v6a6 6 0 0 0 12 0V4" />
							<path d="M4 20h16" />
						</svg>
					),
				}}
			</IButton>
			<ITooltip trigger="underline" type="label" label="Underline" />
			<IButton id="strikethrough" variant="ghost" iconOnly={true} label="Strikethrough">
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
							stroke-linejoin="round"
						>
							<path d="M16 4H9a3 3 0 0 0-2.83 4" />
							<path d="M14 12a4 4 0 0 1 0 8H6" />
							<path d="M4 12h16" />
						</svg>
					),
				}}
			</IButton>
			<ITooltip trigger="strikethrough" type="label" label="Strikethrough" />
		</div>
	);
}
