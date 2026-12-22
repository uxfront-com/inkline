// The framework-neutral introduction. Inside the docs shell, the layer puts
// links like this one under the current framework (the header's Documentation
// link, from docsTheme.headerLinks). Links outside it, like the homepage's,
// use docsPath("/getting-started") instead.
export const DOCS_URL = "/docs/getting-started";

// Where the site is published, with no trailing slash: its canonical URLs
// (nuxt.config.ts) and the registry URLs in shadcn's command (lib/add-component.ts).
export const SITE_URL = "https://inkline.io";

export const GITHUB_URL = "https://github.com/inkline/inkline";

// What the site is, in one sentence: the homepage's meta description, and the
// summary under llms.txt's heading (nuxt.config.ts).
export const SITE_DESCRIPTION =
	"Inkline gives you accessible UI components for React, Vue, Svelte, Solid, Angular, Qwik and Astro, in a native package for each, styled with Styleframe.";

// The picture a shared link to the homepage or a framework landing page shows:
// the homepage hero in public/share.png. AGENTS.md ("Share images") says how to
// take it again.
export const SHARE_IMAGE = {
	path: "/share.png",
	width: 1200,
	height: 630,
	alt: 'The Inkline homepage hero: the heading "One UI library for seven frameworks" and its summary, beside the Inkline cat-and-nib logo drawn in particles, with coloured ink flowing behind it.',
};
