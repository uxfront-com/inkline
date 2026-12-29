// The `File`s people added, outside any component, by the id each has in a File Upload's list. The list
// is plain data, which an app can store, compare and send, and which Qwik can keep in its state.
//
// A file stays until the page closes. Forgetting one as it leaves the list would lose it when a reset or
// an undo brings it back, and the app would take it for a file that's already on the server.
const keptFiles = new Map<string, File>();

/** Keeps a file people added, and returns the id it has in the list. */
export function keepFile(file: File): string {
	const id = `added-${keptFiles.size + 1}`;
	keptFiles.set(id, file);
	return id;
}

/**
 * The browser's `File` for an id in a File Upload's `files`, to send it. There's none for a file that's
 * already on the server.
 */
export function fileOf(id: string): File | undefined {
	return keptFiles.get(id);
}
