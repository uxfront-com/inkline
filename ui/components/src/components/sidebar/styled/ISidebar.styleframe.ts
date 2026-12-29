import {
	useSidebarContentRecipe,
	useSidebarFooterRecipe,
	useSidebarGroupLabelRecipe,
	useSidebarGroupRecipe,
	useSidebarHeaderRecipe,
	useSidebarMenuActionRecipe,
	useSidebarMenuBadgeRecipe,
	useSidebarMenuButtonRecipe,
	useSidebarMenuRecipe,
	useSidebarMenuSubButtonRecipe,
	useSidebarMenuSubRecipe,
	useSidebarRecipe,
} from "@inkline/theme";
import { styleframe } from "virtual:styleframe";

const s = styleframe();

export const sidebarRecipe = useSidebarRecipe(s);
export const sidebarHeaderRecipe = useSidebarHeaderRecipe(s);
export const sidebarContentRecipe = useSidebarContentRecipe(s);
export const sidebarFooterRecipe = useSidebarFooterRecipe(s);
export const sidebarGroupRecipe = useSidebarGroupRecipe(s);
export const sidebarGroupLabelRecipe = useSidebarGroupLabelRecipe(s);
export const sidebarMenuRecipe = useSidebarMenuRecipe(s);
export const sidebarMenuButtonRecipe = useSidebarMenuButtonRecipe(s);
export const sidebarMenuActionRecipe = useSidebarMenuActionRecipe(s);
export const sidebarMenuBadgeRecipe = useSidebarMenuBadgeRecipe(s);
export const sidebarMenuSubRecipe = useSidebarMenuSubRecipe(s);
export const sidebarMenuSubButtonRecipe = useSidebarMenuSubButtonRecipe(s);
