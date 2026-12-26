/**
 * Docs pages that moved, as paths without a framework: the old path, then the
 * page it redirects to. `nuxt.config.ts` redirects the old path under each
 * framework, so old links keep working, and `test/site.build.test.ts` checks
 * each redirect.
 *
 * When a recipe's component ships, its recipe page moves under the component,
 * to `/components/<name>/recipe`, and the old recipe path gets a line here.
 */
export const MOVED_PAGES: Record<string, string> = {
	"/recipes/button": "/components/button/recipe",
	"/recipes/switch": "/components/switch/recipe",
	"/recipes/checkbox": "/components/checkbox/recipe",
	"/recipes/checkbox-group": "/components/checkbox-group/recipe",
	"/recipes/textarea": "/components/textarea/recipe",
	"/recipes/radio": "/components/radio-group/recipe",
	"/recipes/radio-group": "/components/radio-group/recipe",
	"/recipes/input": "/components/input/recipe",
	"/recipes/spinner": "/components/spinner/recipe",
	"/recipes/tooltip": "/components/tooltip/recipe",
	"/recipes/modal": "/components/dialog/recipe",
	"/recipes/dialog": "/components/dialog/recipe",
	"/recipes/drawer": "/components/drawer/recipe",
	"/recipes/context-menu": "/components/context-menu/recipe",
	"/recipes/popover": "/components/popover/recipe",
	"/recipes/dropdown": "/components/dropdown-menu/recipe",
	"/recipes/dropdown-menu": "/components/dropdown-menu/recipe",
	"/recipes/card": "/components/card/recipe",
	"/recipes/toast": "/components/toast/recipe",
	"/recipes/select": "/components/select/recipe",
	"/recipes/tabs": "/components/tabs/recipe",
	"/recipes/avatar": "/components/avatar/recipe",
	"/recipes/avatar-group": "/components/avatar-group/recipe",
	"/recipes/badge": "/components/badge/recipe",
	"/recipes/accordion": "/components/accordion/recipe",
	"/recipes/progress": "/components/progress/recipe",
	"/recipes/skeleton": "/components/skeleton/recipe",
	"/recipes/toggle": "/components/toggle-group/recipe",
	"/recipes/toggle-group": "/components/toggle-group/recipe",
	"/recipes/slider": "/components/slider/recipe",
	"/recipes/calendar": "/components/calendar/recipe",
	"/recipes/color-picker": "/components/color-picker/recipe",
	"/recipes/callout": "/components/alert/recipe",
	"/recipes/otp": "/components/otp-input/recipe",
	"/recipes/pagination": "/components/pagination/recipe",
	"/recipes/breadcrumb": "/components/breadcrumb/recipe",
	"/recipes/field-group": "/components/field-group/recipe",
};
