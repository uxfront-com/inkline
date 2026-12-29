/** Chooses five made-up files, the way the picker does: one is text, one is over 1 MB, and three fit. */
export function chooseFive(id: string): void {
	const data = new DataTransfer();
	const add = (name: string, type: string, size: number) =>
		data.items.add(new File([new Uint8Array(size)], name, { type }));
	add("receipt.pdf", "application/pdf", 82_000);
	add("notes.txt", "text/plain", 1200);
	add("scan.png", "image/png", 1_340_000);
	add("taxi.jpg", "image/jpeg", 310_000);
	add("hotel.pdf", "application/pdf", 96_000);
	const input = document.getElementById(id) as HTMLInputElement;
	input.files = data.files;
	input.dispatchEvent(new Event("change", { bubbles: true }));
}
