import type { TreeViewRecipeProps } from "../../recipes.ts";

/** One item, with everything inside it. */
export interface TreeViewItem {
	/** The item's key, unique in the whole tree. `expanded` and `selected` hold these. */
	id: string;
	/** The item's name. Typing searches it, and screen readers read it. */
	label: string;
	/** What's inside. An empty list is a branch with nothing in it, and no list is an item that never opens. */
	children?: Array<TreeViewItem>;
	/** A branch whose `children` come later. The tree fires `load` when it needs them. */
	lazy?: boolean;
	/** The last load didn't work. The branch says so, and a press on the message fires `load` again. */
	failed?: boolean;
	/** Makes the item a link. */
	href?: string;
	/** People can reach the item and hear it, and can't pick or follow it. A disabled branch still opens. */
	disabled?: boolean;
}

export type TreeViewSelection = "none" | "single" | "multiple";

/** The tree's own words. */
export interface TreeViewLabels {
	/** The row in a branch while its items load. */
	loading: string;
	/** What's announced once they're in. `{label}` is the branch's name, and `{count}` how many it holds. */
	loaded: string;
	/** The row in a branch, or a tree, with nothing in it. */
	empty: string;
	/** The row in a branch whose load didn't work, which loads it again when pressed. */
	failed: string;
}

export interface TreeViewBaseProps extends Pick<TreeViewRecipeProps, "size"> {
	/** The items, in order, each with its own `children`. The tree shows them and never changes them. */
	items: Array<TreeViewItem>;
	/** Names the tree, like "Files", for screen readers. Or point `ariaLabelledby` at a visible heading. */
	label?: string;
	/** The id of a visible heading that names the tree, exposed on it as `aria-labelledby`. */
	ariaLabelledby?: string;
	/** Whether people pick nothing, one item, or several with checkboxes. */
	selection?: TreeViewSelection;
	/** The tree's own words, to translate or change. Each one you leave out keeps its default. */
	labels?: Partial<TreeViewLabels>;
}

export type TreeViewProps = TreeViewBaseProps;
