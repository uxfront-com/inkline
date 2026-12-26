import type { SplitterRecipeProps } from "../../recipes.ts";

/** The Splitter's own words, in the language of `locale`. */
export interface SplitterLabels {
	/** The size people hear. `{percent}` is the start panel's share, like 40%. "{percent}" by default. */
	value: string;
	/** What people hear while a panel is folded. "Folded" by default. */
	folded: string;
	/** Names the button that makes the start panel smaller. `{label}` is the Splitter's. "Decrease {label}" by default. */
	decrease: string;
	/** Names the button that makes the start panel bigger. "Increase {label}" by default. */
	increase: string;
}

export interface SplitterBaseProps {
	/** Names the handle for what it sizes, like "File list width". Two on a page need two names. */
	label: string;
	/** The way the handle moves: `horizontal` for panels side by side, `vertical` for one over the other. */
	orientation?: "horizontal" | "vertical";
	/** The start panel's smallest share of the room, in percent. */
	min?: number;
	/** The start panel's largest share of the room, in percent. */
	max?: number;
	/** How far a key or a button moves the handle, in percent. A drag can end between two steps. */
	step?: number;
	/** The panel people can fold: `start` or `end`. With none, neither folds. */
	foldable?: "start" | "end";
	/** How the percentage is written, like `fa-IR` for Persian digits. */
	locale?: string;
	/** The Splitter's own words, for any language but English. Each one left out stays in English. */
	labels?: Partial<SplitterLabels>;
}

export interface SplitterProps extends SplitterBaseProps, Pick<SplitterRecipeProps, "color"> {}
