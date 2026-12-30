export interface AppLayoutBaseProps {
	/**
	 * What scrolls. `page` is the whole page, and `content` is the `<main>`, in a frame as tall as the
	 * screen, for a view that fills it, like a chat or a map.
	 */
	scroll?: "page" | "content";
	/**
	 * Where the footer goes beside a page that scrolls. `content` puts it under the content, between the
	 * side panels. `frame` puts it across the bottom, as wide as the frame, and asks for one element in
	 * each side slot.
	 */
	footerAnchor?: "content" | "frame";
	/** The skip link's text, which you translate. */
	skipLabel?: string;
	/**
	 * Names the end panel, like "Details", for when the page has another `<aside>`. Screen readers add the
	 * word "complementary" themselves.
	 */
	asideLabel?: string;
}

// The recipe has no axis, so the styled frame takes the same props.
export type AppLayoutProps = AppLayoutBaseProps;
