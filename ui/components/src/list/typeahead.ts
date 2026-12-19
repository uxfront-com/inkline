/** How long typing waits for the next letter, in milliseconds, before it starts a new search. */
export const TYPEAHEAD_PAUSE = 500;

export interface Typeahead {
	/**
	 * The index `key` moves to from `from`, or `undefined` when no label starts with what's been
	 * typed. Letters typed within `TYPEAHEAD_PAUSE` of each other add up, and one letter typed again
	 * and again moves through the labels that start with it. `reachable` says where it may land.
	 */
	find(
		key: string,
		labels: Array<string>,
		from: number,
		reachable?: (index: number) => boolean,
	): number | undefined;
	/** Whether text is being typed, so a `Space` belongs to it. */
	typing(): boolean;
	/** Forgets what's been typed, like when the component unmounts. */
	reset(): void;
}

/**
 * Typing to move through a list: people type the start of a label and land on it. It holds what's
 * been typed and nothing about the list, so a menu, a listbox and a combobox each call it with
 * their own labels.
 */
export function createTypeahead(): Typeahead {
	let typed = "";
	let timer: ReturnType<typeof setTimeout> | undefined;

	function find(
		key: string,
		labels: Array<string>,
		from: number,
		reachable: (index: number) => boolean = () => true,
	) {
		clearTimeout(timer);
		timer = setTimeout(() => (typed = ""), TYPEAHEAD_PAUSE);
		const letter = key.toLowerCase();
		const repeating = typed.length > 0 && [...typed].every((character) => character === letter);
		typed += letter;
		const search = repeating ? letter : typed;
		// One letter starts after where it is, so typing it again moves on. More letters can stay.
		const start = from + (search.length === 1 ? 1 : 0);
		for (let offset = 0; offset < labels.length; offset++) {
			const index = (((start + offset) % labels.length) + labels.length) % labels.length;
			if (reachable(index) && labels[index]?.toLowerCase().startsWith(search)) {
				return index;
			}
		}
		return undefined;
	}

	function reset() {
		clearTimeout(timer);
		typed = "";
	}

	return { find, typing: () => typed !== "", reset };
}
