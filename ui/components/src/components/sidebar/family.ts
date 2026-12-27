import type { FamilyLists } from "../../../scripts/families.ts";

export default {
	types: ["SidebarItem", "SidebarLink", "SidebarGroup", "SidebarSection"],
	internal: ["ISidebarPanelBase"],
	recipes: { ISidebar: ["IDrawer", "ITooltip"] },
} satisfies FamilyLists;
