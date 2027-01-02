import "@inkline/shared/drawings.css";

// The alias is in nuxt.config.ts.
const FILES = import.meta.glob<string>("#drawings/*.svg", {
	query: "?raw",
	import: "default",
	eager: true,
});

const DRAWINGS = new Map(
	Object.entries(FILES).map(([path, svg]) => [path.replaceAll(/^.*\/|\.svg$/g, ""), svg]),
);

/**
 * A component's drawing from `@inkline/shared`, as the SVG's markup. It goes inline, since
 * an `<img>` can't read the page's color tokens.
 */
export function drawing(name: string): string {
	const svg = DRAWINGS.get(name);
	if (!svg) {
		throw new Error(`No drawing for "${name}": add ui/shared/drawings/${name}.svg`);
	}
	return svg;
}
