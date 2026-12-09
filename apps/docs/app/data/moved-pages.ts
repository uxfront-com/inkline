/**
 * Docs pages that moved, as paths without a framework: the old path, then the
 * page it redirects to. `nuxt.config.ts` redirects the old path under each
 * framework, so old links keep working, and `test/site.build.test.ts` checks
 * each redirect.
 *
 * When a recipe's component ships, its recipe page moves under the component,
 * to `/components/<name>/recipe`, and the old recipe path gets a line here. The
 * Switch's and the Checkbox's recipes are still a section of their component's
 * page, so their old paths go to that page.
 */
export const MOVED_PAGES: Record<string, string> = {
	"/recipes/button": "/components/button/recipe",
	"/recipes/switch": "/components/switch",
	"/recipes/checkbox": "/components/checkbox",
	"/recipes/textarea": "/components/textarea/recipe",
};
