/**
 * Docs pages that moved, as paths without a framework: the old path, then the
 * page it redirects to. `nuxt.config.ts` redirects the old path under each
 * framework, so old links keep working, and `test/site.build.test.ts` checks
 * each redirect.
 *
 * When a recipe's component ships, its recipe page moves under the component,
 * to `/components/<name>/recipe`, and the old recipe path gets a line here.
 * Add the line in alphabetical order of the old path, not at the end, so two
 * pull requests that each move a page rarely edit the same lines.
 */
export const MOVED_PAGES: Record<string, string> = {
	"/recipes/accordion": "/components/accordion/recipe",
	"/recipes/avatar": "/components/avatar/recipe",
	"/recipes/avatar-group": "/components/avatar-group/recipe",
	"/recipes/badge": "/components/badge/recipe",
	"/recipes/breadcrumb": "/components/breadcrumb/recipe",
	"/recipes/button": "/components/button/recipe",
	"/recipes/calendar": "/components/calendar/recipe",
	"/recipes/callout": "/components/alert/recipe",
	"/recipes/card": "/components/card/recipe",
	"/recipes/chat-message": "/components/chat-message/recipe",
	"/recipes/checkbox": "/components/checkbox/recipe",
	"/recipes/checkbox-group": "/components/checkbox-group/recipe",
	"/recipes/color-picker": "/components/color-picker/recipe",
	"/recipes/context-menu": "/components/context-menu/recipe",
	"/recipes/dialog": "/components/dialog/recipe",
	"/recipes/drawer": "/components/drawer/recipe",
	"/recipes/dropdown": "/components/dropdown-menu/recipe",
	"/recipes/dropdown-menu": "/components/dropdown-menu/recipe",
	"/recipes/field-group": "/components/field-group/recipe",
	"/recipes/hamburger-menu": "/components/hamburger-menu/recipe",
	"/recipes/input": "/components/input/recipe",
	"/recipes/input-date": "/components/date-picker/recipe",
	"/recipes/media": "/components/list/recipe",
	"/recipes/modal": "/components/dialog/recipe",
	"/recipes/nav": "/components/navigation-menu/recipe",
	"/recipes/otp": "/components/otp-input/recipe",
	"/recipes/pagination": "/components/pagination/recipe",
	"/recipes/popover": "/components/popover/recipe",
	"/recipes/progress": "/components/progress/recipe",
	"/recipes/radio": "/components/radio-group/recipe",
	"/recipes/radio-group": "/components/radio-group/recipe",
	"/recipes/select": "/components/select/recipe",
	"/recipes/sidebar": "/components/sidebar/recipe",
	"/recipes/skeleton": "/components/skeleton/recipe",
	"/recipes/slider": "/components/slider/recipe",
	"/recipes/spinner": "/components/spinner/recipe",
	"/recipes/switch": "/components/switch/recipe",
	"/recipes/tabs": "/components/tabs/recipe",
	"/recipes/textarea": "/components/textarea/recipe",
	"/recipes/toast": "/components/toast/recipe",
	"/recipes/toggle": "/components/toggle-group/recipe",
	"/recipes/toggle-group": "/components/toggle-group/recipe",
	"/recipes/tooltip": "/components/tooltip/recipe",
};
