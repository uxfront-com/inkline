import { defineModel, defineSlots } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";
import { tabsRecipe } from "virtual:styleframe";

import ITabsBase from "../headless/ITabsBase.uf.tsx";
import type { TabItem, TabsProps } from "../types.ts";

/**
 * The styled Tabs: the headless Tabs with the theme's tabs recipe. People switch between panels of
 * related content on one page, one at a time, with any input, and a link to `#<id>-<value>` opens that
 * panel. Links to other pages aren't tabs: use a `<nav>` for them.
 *
 * Pass `tabs`, and render each panel in the `panel` slot, which is given its `tab`. Bind `value` only
 * when your code needs to know which one is open. Its look goes through the `--tabs--…` tokens, so one
 * class on it restyles every part.
 */
export default function ITabs({
	id,
	tabs,
	label,
	ariaLabelledby,
	ariaDescribedby,
	orientation = "horizontal",
	activation = "automatic",
	size = "md",
	color,
	variant,
}: TabsProps) {
	const value = defineModel<string>("value", { default: "" });
	const slots = defineSlots<{
		/** An icon before a tab's label, hidden from assistive technologies. */
		leading?(props: { tab: TabItem }): Element;
		/** What a tab says, when it's more than its label, like a count after it. Never a button or a link. */
		tab?(props: { tab: TabItem }): Element;
		/** A panel's content. It stays in the page while the panel is closed, so it keeps its state. */
		panel?(props: { tab: TabItem }): Element;
	}>();

	// Each slot is filled here rather than passed on as it is, since Angular's output loses the props of
	// a slot passed on. So the icon's holder is always drawn, and the recipe hides it while it's empty.
	return (
		<ITabsBase
			class={tabsRecipe({ color, variant, orientation, size })}
			id={id}
			tabs={tabs}
			label={label}
			ariaLabelledby={ariaLabelledby}
			ariaDescribedby={ariaDescribedby}
			orientation={orientation}
			activation={activation}
			size={size}
			v-model:value={value.value}
		>
			{{
				leading: (scope) => <>{slots.leading?.({ tab: scope.tab })}</>,
				tab: (scope) => <>{slots.tab?.({ tab: scope.tab }) ?? scope.tab.label}</>,
				panel: (scope) => <>{slots.panel?.({ tab: scope.tab })}</>,
			}}
		</ITabsBase>
	);
}
