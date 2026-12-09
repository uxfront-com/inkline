/**
 * Docs pages that moved, as paths without a framework: the old path, then the
 * page it redirects to. `nuxt.config.ts` redirects the old path under each
 * framework, so old links keep working, and `test/site.build.test.ts` checks
 * each redirect.
 *
 * When a recipe's component ships, its recipe page moves under the component,
 * to `/components/<name>/recipe`, and the old recipe path gets a line here. The
 * Checkbox's recipe is still a section of its component's page, so its old path
 * goes to that page.
 */
export const MOVED_PAGES: Record<string, string> = {
	"/recipes/button": "/components/button/recipe",
	"/recipes/switch": "/components/switch/recipe",
	"/recipes/radio": "/components/radio-group/recipe",
	"/recipes/radio-group": "/components/radio-group/recipe",
	"/recipes/checkbox": "/components/checkbox",
};
