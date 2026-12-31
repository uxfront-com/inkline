import type { FamilyLists } from "../../../scripts/families.ts";

/** What people compose a menu from. A Context Menu holds the same items. */
export const MENU_PARTS = [
	"IDropdownMenuItem",
	"IDropdownMenuCheckboxItem",
	"IDropdownMenuRadioGroup",
	"IDropdownMenuRadioItem",
	"IDropdownMenuGroup",
	"IDropdownMenuSeparator",
];

export default {
	parts: { IDropdownMenu: MENU_PARTS },
} satisfies FamilyLists;
