// Whether an avatar's photo loaded, with no framework in it. Only `IAvatarBase` imports it, and only
// from its hooks. It reads the `<img>` that's in the avatar, whether it came from `src` or from the
// `image` slot, and tells the component with an event on the root, since Qwik can't hand a
// component's function to a module.

/** What became of the photo: nothing while it loads, and whenever there's no photo. */
export type PhotoState = "loaded" | "failed" | undefined;

/** Fires on the avatar's root with its `PhotoState`, as `detail`, each time that may have changed. */
export const PHOTO_EVENT = "avatar-photo";

/** Follows the photo in `root`, and returns the function that stops. */
export function watchPhoto(root: HTMLElement): () => void {
	const photo = () => root.querySelector<HTMLImageElement>(":scope > img");
	const tell = (state: PhotoState) =>
		root.dispatchEvent(new CustomEvent<PhotoState>(PHOTO_EVENT, { detail: state }));

	// Reads a photo that finished before anyone was listening. An `<img>` with no address counts as
	// finished too, and it has nothing to show.
	const read = () => {
		const img = photo();
		if (!img?.complete) {
			tell(undefined);
			return;
		}
		const addressed = img.hasAttribute("src") || img.hasAttribute("srcset");
		tell(addressed && img.naturalWidth > 0 ? "loaded" : "failed");
	};
	const settle = (event: Event) => {
		if (event.target === photo()) tell(event.type === "load" ? "loaded" : "failed");
	};

	// `load` and `error` don't bubble, so the root hears them on their way down to the photo.
	root.addEventListener("load", settle, true);
	root.addEventListener("error", settle, true);
	// A photo that's taken away fires neither, so watch the photo itself.
	const observer = new MutationObserver(read);
	observer.observe(root, { childList: true, subtree: true, attributeFilter: ["src", "srcset"] });
	// On a page from the server, the photo can load or fail before this runs.
	read();

	return () => {
		observer.disconnect();
		root.removeEventListener("load", settle, true);
		root.removeEventListener("error", settle, true);
	};
}
