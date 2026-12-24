import {
	usePaginationEllipsisRecipe,
	usePaginationItemRecipe,
	usePaginationRecipe,
} from "@inkline/theme";
import { styleframe } from "virtual:styleframe";

const s = styleframe();

// `pagination` lays the row out, `pagination-item` is the look of each control, and
// `pagination-ellipsis` stands for the pages left out.
export const paginationRecipe = usePaginationRecipe(s);
export const paginationItemRecipe = usePaginationItemRecipe(s);
export const paginationEllipsisRecipe = usePaginationEllipsisRecipe(s);
