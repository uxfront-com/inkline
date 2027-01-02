/**
 * The URLs of the site that was on inkline.io before this one: each old path,
 * without its trailing slash, then the page that covers the same subject here.
 * `nuxt.config.ts` redirects each with a 301, and `scripts/check-redirects.mjs`
 * asks a host for each.
 *
 * The old site documented Vue only, so its docs pages go to the Vue copies.
 * `/docs` is this site's own entry point too, so it goes to the introduction of
 * the first framework in `docsTheme.frameworks` (app/app.config.ts): reorder
 * that list, change this. A page with no equivalent goes to the closest section.
 *
 * Add a line in alphabetical order of the old path.
 */
export const OLD_PAGES: Record<string, string> = {
	"/blog": "/docs/vue/getting-started",
	"/blog/2023-04-04/introducing-inkline-4": "/docs/vue/getting-started",
	"/blog/2023-06-06/inkline-preset-for-unocss": "/docs/vue/getting-started/theming",
	"/docs": "/docs/react/getting-started",
	"/docs/about": "/docs/vue/getting-started",
	"/docs/add-ons/unocss": "/docs/vue/getting-started/theming",
	"/docs/add-ons/unocss/nuxt": "/docs/vue/getting-started/theming",
	"/docs/add-ons/unocss/vite": "/docs/vue/getting-started/theming",
	"/docs/add-ons/unocss/webpack": "/docs/vue/getting-started/theming",
	"/docs/components": "/docs/vue/components",
	"/docs/components/alert": "/docs/vue/components/alert",
	"/docs/components/badge": "/docs/vue/components/badge",
	"/docs/components/breadcrumb": "/docs/vue/components/breadcrumb",
	"/docs/components/button": "/docs/vue/components/button",
	"/docs/components/button-group": "/docs/vue/components/toolbar",
	"/docs/components/card": "/docs/vue/components/card",
	"/docs/components/collapsible": "/docs/vue/components/accordion",
	"/docs/components/dropdown": "/docs/vue/components/dropdown-menu",
	"/docs/components/hamburger-menu": "/docs/vue/components/hamburger-menu",
	"/docs/components/header": "/docs/vue/recipes/page-hero",
	"/docs/components/icon": "/docs/vue/getting-started",
	"/docs/components/list-group": "/docs/vue/components/list",
	"/docs/components/loader": "/docs/vue/components/spinner",
	"/docs/components/media": "/docs/vue/components/list",
	"/docs/components/modal": "/docs/vue/components/dialog",
	"/docs/components/nav": "/docs/vue/components/navigation-menu",
	"/docs/components/navbar": "/docs/vue/components/navbar",
	"/docs/components/pagination": "/docs/vue/components/pagination",
	"/docs/components/popover": "/docs/vue/components/popover",
	"/docs/components/progress": "/docs/vue/components/progress",
	"/docs/components/sidebar": "/docs/vue/components/sidebar",
	"/docs/components/table": "/docs/vue/components/table",
	"/docs/components/tabs": "/docs/vue/components/tabs",
	"/docs/components/toast": "/docs/vue/components/toast",
	"/docs/components/tooltip": "/docs/vue/components/tooltip",
	"/docs/concepts": "/docs/vue/getting-started",
	"/docs/configuration/file": "/docs/vue/getting-started/theming",
	"/docs/configuration/nuxt": "/docs/vue/getting-started/installation",
	"/docs/configuration/plugin": "/docs/vue/getting-started/installation",
	"/docs/configuration/vite": "/docs/vue/getting-started/installation",
	"/docs/configuration/webpack": "/docs/vue/getting-started/installation",
	"/docs/contribution-guide": "/docs/vue/getting-started",
	"/docs/forms/components/checkbox": "/docs/vue/components/checkbox",
	"/docs/forms/components/checkbox-buttons": "/docs/vue/components/toggle-group",
	"/docs/forms/components/checkbox-group": "/docs/vue/components/checkbox-group",
	"/docs/forms/components/form": "/docs/vue/components/form",
	"/docs/forms/components/form-error": "/docs/vue/components/field",
	"/docs/forms/components/form-group": "/docs/vue/components/field",
	"/docs/forms/components/form-label": "/docs/vue/components/field",
	"/docs/forms/components/input": "/docs/vue/components/input",
	"/docs/forms/components/number-input": "/docs/vue/components/number-input",
	"/docs/forms/components/radio-buttons": "/docs/vue/components/toggle-group",
	"/docs/forms/components/radio-group": "/docs/vue/components/radio-group",
	"/docs/forms/components/select": "/docs/vue/components/select",
	"/docs/forms/components/textarea": "/docs/vue/components/textarea",
	"/docs/forms/components/toggle": "/docs/vue/components/switch",
	"/docs/forms/validation": "/docs/vue/components/form",
	"/docs/forms/validation/schema": "/docs/vue/components/form",
	"/docs/forms/validation/schema/grouped-fields": "/docs/vue/components/form",
	"/docs/forms/validation/schema/individual-fields": "/docs/vue/components/form",
	"/docs/forms/validation/schema/repeater-fields": "/docs/vue/components/form",
	"/docs/forms/validation/serialization": "/docs/vue/components/form",
	"/docs/forms/validation/state": "/docs/vue/components/form",
	"/docs/forms/validation/validators": "/docs/vue/components/form",
	"/docs/installation": "/docs/vue/getting-started/installation",
	"/docs/installation/cdn": "/docs/vue/getting-started/installation",
	"/docs/installation/manual": "/docs/vue/getting-started/installation",
	"/docs/installation/nuxt": "/docs/vue/getting-started/installation",
	"/docs/installation/vite": "/docs/vue/getting-started/installation",
	"/docs/installation/webpack": "/docs/vue/getting-started/installation",
	"/docs/services/modal": "/docs/vue/components/dialog",
	"/docs/services/toast": "/docs/vue/components/toast",
	"/docs/ui/breakpoints": "/docs/vue/recipes/grid",
	"/docs/ui/code": "/docs/vue/getting-started/theming",
	"/docs/ui/design-tokens": "/docs/vue/getting-started/theming",
	"/docs/ui/grid": "/docs/vue/recipes/grid",
	"/docs/ui/images": "/docs/vue/getting-started/theming",
	"/docs/ui/layout": "/docs/vue/recipes/grid",
	"/docs/ui/typography": "/docs/vue/getting-started/theming",
	"/docs/utilities/components/renderable": "/docs/vue/getting-started/component-pieces",
	"/docs/utilities/css/border": "/docs/vue/getting-started/theming",
	"/docs/utilities/css/clearfix": "/docs/vue/getting-started/theming",
	"/docs/utilities/css/color": "/docs/vue/getting-started/theming",
	"/docs/utilities/css/display": "/docs/vue/getting-started/theming",
	"/docs/utilities/css/embed": "/docs/vue/getting-started/theming",
	"/docs/utilities/css/flex": "/docs/vue/getting-started/theming",
	"/docs/utilities/css/float": "/docs/vue/getting-started/theming",
	"/docs/utilities/css/overflow": "/docs/vue/getting-started/theming",
	"/docs/utilities/css/overlay": "/docs/vue/getting-started/theming",
	"/docs/utilities/css/position": "/docs/vue/getting-started/theming",
	"/docs/utilities/css/screen-reader": "/docs/vue/getting-started/theming",
	"/docs/utilities/css/sizing": "/docs/vue/getting-started/theming",
	"/docs/utilities/css/spacing": "/docs/vue/getting-started/theming",
	"/docs/utilities/css/text": "/docs/vue/getting-started/theming",
	"/docs/utilities/css/vertical-align": "/docs/vue/getting-started/theming",
	"/docs/utilities/css/visibility": "/docs/vue/getting-started/theming",
};

/**
 * The old site's legal pages, which have no page to go to yet, so they answer
 * 404. Once one has a new URL, move its path to `OLD_PAGES`.
 */
export const OLD_PAGES_WITHOUT_REDIRECT: ReadonlyArray<string> = [
	"/cookies",
	"/license",
	"/privacy",
	"/terms",
];

/**
 * The old site's sections: a path under one that `OLD_PAGES` doesn't list goes
 * to the section's closest page.
 */
export const OLD_SECTIONS: Record<string, string> = {
	"/blog": "/docs/vue/getting-started",
	"/docs/about": "/docs/vue/getting-started",
	"/docs/add-ons": "/docs/vue/getting-started/theming",
	"/docs/advanced": "/docs/vue/getting-started",
	"/docs/components": "/docs/vue/components",
	"/docs/concepts": "/docs/vue/getting-started",
	"/docs/configuration": "/docs/vue/getting-started/theming",
	"/docs/core": "/docs/vue/getting-started/theming",
	"/docs/forms": "/docs/vue/components/form",
	"/docs/installation": "/docs/vue/getting-started/installation",
	"/docs/introduction": "/docs/vue/getting-started",
	"/docs/preface": "/docs/vue/getting-started",
	"/docs/services": "/docs/vue/getting-started",
	"/docs/ui": "/docs/vue/getting-started/theming",
	"/docs/utilities": "/docs/vue/getting-started/theming",
};

interface RedirectRule {
	redirect: { to: string; statusCode: 301 };
}

/** A permanent redirect, as a route rule. */
const permanent = (to: string): RedirectRule => ({ redirect: { to, statusCode: 301 } });

/**
 * The route rules that redirect the old site's URLs. Each listed page has one
 * rule without a trailing slash and one with it, since Cloudflare matches a
 * rule's exact path and the old site served every page with the slash.
 */
export function oldSiteRules(): Record<string, RedirectRule> {
	const rules: Record<string, RedirectRule> = {};
	for (const [from, to] of Object.entries(OLD_PAGES)) {
		rules[from] = permanent(to);
		rules[`${from}/`] = permanent(to);
	}
	for (const [section, to] of Object.entries(OLD_SECTIONS)) {
		rules[`${section}/**`] = permanent(to);
	}
	return rules;
}
