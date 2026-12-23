import { useCalendarRecipe } from "@inkline/theme";
import { styleframe } from "virtual:styleframe";

const s = styleframe();

// The Calendar's recipe styles the root, and every part by its `data-slot`: the header, the months,
// the days and the message. The day recipe is for markup of your own.
export const calendarRecipe = useCalendarRecipe(s);
