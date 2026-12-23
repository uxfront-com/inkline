import { defineEmits, defineSlots } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";
import { alertRecipe } from "virtual:styleframe";

import IButton from "../../button/styled/IButton.uf.tsx";
import IAlertBase from "../headless/IAlertBase.uf.tsx";
import type { AlertProps } from "../types.ts";

/**
 * The styled Alert: the headless alert with the theme's alert recipe, and a small ghost Button to
 * close it. It tells people something they need to know or fix, right on the page. The message goes
 * in the default slot, and Buttons and links in `actions`. Its color comes from its `type`.
 */
export default function IAlert({
	type = "info",
	heading,
	headingLevel,
	announce,
	closable = false,
	closeLabel = "Close",
	typeLabels,
	variant = "subtle",
	size = "md",
}: AlertProps) {
	const emit = defineEmits<{ close: [] }>();
	const slots = defineSlots<{ default?(): Element; actions?(): Element }>();

	return (
		<IAlertBase
			class={alertRecipe({ variant, size })}
			data-variant={variant}
			type={type}
			heading={heading}
			headingLevel={headingLevel}
			announce={announce}
			closable={closable}
			closeLabel={closeLabel}
			typeLabels={typeLabels}
		>
			{{
				default: slots.default,
				actions: slots.actions,
				close: () => (
					<IButton
						data-slot="close"
						label={closeLabel}
						variant="ghost"
						size="xs"
						iconOnly={true}
						onClick={() => emit("close")}
					>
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
		</IAlertBase>
	);
}
