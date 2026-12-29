import {
	drawerRecipe,
	sidebarContentRecipe,
	sidebarFooterRecipe,
	sidebarGroupLabelRecipe,
	sidebarGroupRecipe,
	sidebarHeaderRecipe,
	sidebarMenuActionRecipe,
	sidebarMenuBadgeRecipe,
	sidebarMenuButtonRecipe,
	sidebarMenuRecipe,
	sidebarMenuSubButtonRecipe,
	sidebarMenuSubRecipe,
	tooltipRecipe,
} from "virtual:styleframe";

import type { SidebarClasses, SidebarProps } from "../types.ts";

/** The classes of the parts, which are inside the headless Sidebar. */
export function partClasses({
	color,
	variant,
	size,
}: Pick<SidebarProps, "color" | "variant" | "size">): SidebarClasses {
	return {
		header: sidebarHeaderRecipe({ size }),
		content: sidebarContentRecipe({ size }),
		footer: sidebarFooterRecipe({ size }),
		section: sidebarGroupRecipe({ size }),
		heading: sidebarGroupLabelRecipe({ color, size }),
		list: sidebarMenuRecipe({ size }),
		item: sidebarMenuButtonRecipe({ color, size }),
		itemCurrent: sidebarMenuButtonRecipe({ color, size, active: "true" }),
		badge: sidebarMenuBadgeRecipe({ size }),
		action: sidebarMenuActionRecipe({ size }),
		sublist: sidebarMenuSubRecipe({ size }),
		subitem: sidebarMenuSubButtonRecipe({ color, size }),
		subitemCurrent: sidebarMenuSubButtonRecipe({ color, size, active: "true" }),
		drawer: drawerRecipe({ color, variant, size: "sm", side: "start" }),
		tooltip: tooltipRecipe({ size: "sm", placement: "end" }),
	};
}
