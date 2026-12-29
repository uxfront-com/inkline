import { defineSlots } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";
import { toolbarRecipe } from "virtual:styleframe";

import IToolbarBase from "../headless/IToolbarBase.uf.tsx";
import type { ToolbarProps } from "../types.ts";

/**
 * The styled Toolbar: three or more tools that act on the same thing, in a row or a column. One `Tab`
 * goes in and the next goes out, and the arrow keys move between the tools without picking or opening
 * anything. Links to a site's pages belong in a Navigation Menu instead.
 *
 * Give it a `label` that says what the tools are for, and put the tools in as they are, with an
 * `IToolbarSeparator` between groups. Text fields and sliders need the arrow keys for themselves, so
 * they go beside it, or in a Popover it opens. Tools that don't fit wrap onto more rows. Its look goes
 * through the `--toolbar--…` tokens, so one class on it restyles every part.
 */
export default function IToolbar({
	label,
	ariaLabelledby,
	orientation = "horizontal",
}: ToolbarProps) {
	const slots = defineSlots<{
		/** The tools, as they are: buttons, links, checkboxes, Toggle Groups, Selects, and the buttons that open menus and Popovers. */
		default?(): Element;
	}>();

	return (
		<IToolbarBase
			class={toolbarRecipe({ orientation })}
			label={label}
			ariaLabelledby={ariaLabelledby}
			orientation={orientation}
		>
			{slots.default?.()}
		</IToolbarBase>
	);
}
