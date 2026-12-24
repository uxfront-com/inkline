import { defineEmits, defineModel, defineSlots } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";
import { treeViewRecipe } from "virtual:styleframe";

import ITreeViewBase from "../headless/ITreeViewBase.uf.tsx";
import type { TreeViewItem, TreeViewProps } from "../types.ts";

/**
 * The styled Tree View: the headless Tree View with the theme's tree view recipe. People browse nested
 * items, like folders, open and close the branches, and pick one item or check several. A site's
 * navigation isn't a tree: use nested lists of links in a `<nav>` for it.
 *
 * Pass `items`, and bind `expanded` and `selected` when your code needs them. A `lazy` branch fires
 * `load` with its id when it needs its items: set its `children`, or `failed`. Its look goes through the
 * `--tree-view--…` tokens, so one class on it restyles every part.
 */
export default function ITreeView({
	items,
	label,
	ariaLabelledby,
	selection = "single",
	size = "md",
	labels,
}: TreeViewProps) {
	/** The ids of the open branches. */
	const expanded = defineModel<Array<string>>("expanded", { default: [] });
	/** The ids of what people picked. With `multiple`, they're the items with nothing inside them. */
	const selected = defineModel<Array<string>>("selected", { default: [] });
	const emit = defineEmits<{ load: [id: string] }>();
	const slots = defineSlots<{
		/** An item's icon, hidden from assistive technologies. */
		icon?(props: { item: TreeViewItem; open: boolean }): Element;
		/** How an item's name looks, when it's more than its `label`. Nothing in it can be pressed. */
		item?(props: { item: TreeViewItem; open: boolean; level: number }): Element;
	}>();

	// Each slot is filled here rather than passed on as it is, since Angular's output loses the props of
	// a slot passed on. So the icon's holder is always drawn, and the recipe hides it while it's empty.
	return (
		<ITreeViewBase
			class={treeViewRecipe({ size })}
			items={items}
			label={label}
			ariaLabelledby={ariaLabelledby}
			selection={selection}
			size={size}
			labels={labels}
			v-model:expanded={expanded.value}
			v-model:selected={selected.value}
			onLoad={(id: string) => emit("load", id)}
		>
			{{
				icon: (scope) => <>{slots.icon?.({ item: scope.item, open: scope.open })}</>,
				item: (scope) => (
					<>
						{slots.item?.({ item: scope.item, open: scope.open, level: scope.level }) ??
							scope.item.label}
					</>
				),
			}}
		</ITreeViewBase>
	);
}
