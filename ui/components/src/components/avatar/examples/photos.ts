// The photos of the Avatar's examples, and of the Avatar Group's, the same as the Open Components Avatar page's: drawings in
// data URLs, so no example shows a real person or loads an image of its own.

/** A drawn portrait. `hue` picks its colors, in OKLCH. */
export function portrait(hue: number): string {
	const drawing =
		`<rect width="80" height="80" fill="oklch(88% 0.06 ${hue})"/>` +
		`<path d="M10 80c0-18 13-27 30-27s30 9 30 27Z" fill="oklch(50% 0.13 ${hue})"/>` +
		'<circle cx="40" cy="33" r="15" fill="oklch(76% 0.07 60)"/>' +
		`<path d="M24 34c0-12 6-19 16-19s16 7 16 19c-4-3-6-8-7-11-6 4-15 5-20 4-1 3-3 5-5 7Z" fill="oklch(35% 0.05 ${hue})"/>`;
	return `data:image/svg+xml,${encodeURIComponent(
		`<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80">${drawing}</svg>`,
	)}`;
}

export const ada = portrait(277);
export const grace = portrait(20);

/** A photo that can't be read, so it fails like a missing one, without asking a server. */
export const broken = "data:image/png;base64,AAAA";
