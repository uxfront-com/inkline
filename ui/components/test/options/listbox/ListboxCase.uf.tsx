// A harness for `src/options/listbox.ts`, which needs no component: the spec calls the module with lists
// of its own.
export default function ListboxCase() {
	return <ul data-testid="list" />;
}
