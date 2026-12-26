import { computed, defineModel, defineSlots } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";
import { sidebarRecipe } from "virtual:styleframe";

import IButton from "../../button/styled/IButton.uf.tsx";
import ISidebarBase from "../headless/ISidebarBase.uf.tsx";
import type { SidebarGroup, SidebarLink, SidebarProps } from "../types.ts";
import { partClasses } from "./partClasses";

/**
 * The styled Sidebar: the headless sidebar with the theme's sidebar recipes. It takes its links, groups and
 * sections from `items`, and marks the page in `current`. It folds to a rail of icons with `collapsible`,
 * and on a small screen its panel is in a Drawer, behind a "Menu" button. It keeps nothing between pages:
 * store `collapsed`, like in a cookie, and pass it back.
 */
export default function ISidebar({
	id,
	label,
	items,
	current = "",
	collapsible = false,
	drawer = true,
	toggleLabel = "Sidebar",
	openLabel = "Menu",
	closeLabel = "Close",
	color = "neutral",
	variant = "solid",
	size = "md",
}: SidebarProps) {
	const collapsed = defineModel<boolean>("collapsed", { default: false });
	const expanded = defineModel<Array<string>>("expanded", { default: [] });
	const open = defineModel<boolean>("open", { default: false });
	const slots = defineSlots<{
		header?(): Element;
		footer?(): Element;
		icon?(props: { item: SidebarLink | SidebarGroup }): Element;
		action?(props: { item: SidebarLink }): Element;
		bar?(): Element;
	}>();
	const classes = computed(() => partClasses({ color, variant, size }));

	return (
		<ISidebarBase
			class={sidebarRecipe({
				color,
				variant,
				size,
			})}
			data-color={color}
			id={id}
			label={label}
			items={items}
			current={current}
			collapsible={collapsible}
			drawer={drawer}
			toggleLabel={toggleLabel}
			openLabel={openLabel}
			closeLabel={closeLabel}
			size={size}
			classes={classes.value}
			v-model:collapsed={collapsed.value}
			v-model:expanded={expanded.value}
			v-model:open={open.value}
		>
			{{
				header: () => <>{slots.header?.()}</>,
				footer: () => <>{slots.footer?.()}</>,
				icon: (scope) => <>{slots.icon?.({ item: scope.item })}</>,
				action: (scope) => <>{slots.action?.({ item: scope.item })}</>,
				bar: () => <>{slots.bar?.()}</>,
				close: () => (
					<IButton
						data-slot="close"
						label={closeLabel}
						variant="ghost"
						size="sm"
						iconOnly={true}
						onClick={() => {
							open.value = false;
						}}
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
									stroke-linejoin="round"
								>
									<path d="M18 6 6 18" />
									<path d="m6 6 12 12" />
								</svg>
							),
						}}
					</IButton>
				),
			}}
		</ISidebarBase>
	);
}
