// What a whole page shares, whichever package asks. A project can install two versions of this one,
// and each framework's packages can carry their own copy, but a page has one live region and one stack
// of dialogs. So the state isn't in a module, where each copy would have its own: it's in one object on
// `globalThis`, under a key every copy knows.
//
// Every 1.x version reads the same object, and whichever one runs first creates it. So a minor version
// may add a field, and then reads it as possibly missing, since an older copy may have created the
// object. A field that's here never changes its meaning or its type. That takes a new key and a major
// version.

/** The key the object is under. A symbol from the registry is the same one in every copy. */
const KEY = Symbol.for("@inkline/shared");

/** An open dialog, and what had focus before it opened. */
export interface OpenDialog {
	element: HTMLDialogElement;
	opener: HTMLElement | null;
}

export interface PageState {
	/** The live region. It's kept here too, so it outlives a dialog that leaves the page with it inside. */
	region: HTMLElement | undefined;
	/** One element of each component that uses the region. The last one to leave removes it. */
	users: Set<Element>;
	/** The messages that wait for the region to settle, in the order they were announced. */
	waiting: Array<HTMLElement>;
	/** When the region was last added or moved, from `performance.now()`. */
	placedAt: number;
	/** The open dialogs, in the order they opened, so the last one is on top. */
	stack: Array<OpenDialog>;
	/** Ends every listener of a connected dialog. */
	controllers: WeakMap<HTMLDialogElement, AbortController>;
}

/**
 * The page's state, created on first use. Call it inside a function and never as a module loads, so a
 * server that only imports the package leaves nothing behind for its next request.
 */
export function pageState(): PageState {
	const page = globalThis as { [KEY]?: PageState };
	page[KEY] ??= {
		region: undefined,
		users: new Set(),
		waiting: [],
		placedAt: 0,
		stack: [],
		controllers: new WeakMap(),
	};
	return page[KEY];
}
