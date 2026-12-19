// A line between groups of items. It isn't an item, so the arrow keys and typing skip it, and it
// never takes focus.
export default function IDropdownMenuSeparatorBase() {
	return <div role="separator" data-slot="separator" />;
}
