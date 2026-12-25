import {
	allowConsole,
	capturedConsole,
	describeTargets,
	it,
	mount as mountCase,
	mountScenario,
} from "@unframework.dev/testing";
import { afterAll, afterEach, beforeAll, describe, expect } from "vitest";
import { page, userEvent } from "vitest/browser";

import { fileOf, keepFile } from "../../../src/components/file-upload/files";
import { acceptText, accepts, sizeText } from "../../../src/components/file-upload/state";
import type {
	FileUploadItem,
	FileUploadLabels,
} from "../../../src/components/file-upload/types.ts";
import FileUploadCase from "./FileUploadCase.uf.tsx";
import type { FileUploadCaseProps } from "./FileUploadCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

// Presses and focus need the parts where the recipes put them, and the test page loads no styles. Spec
// files share a page, so the stylesheet leaves with the last test here.
let sheet: Element | null = null;
beforeAll(async () => {
	await page.viewport(1280, 900);
	await import("virtual:styleframe.css");
	sheet = document.querySelector('style[data-vite-dev-id*="virtual:styleframe.css"]');
	expect(sheet).not.toBeNull();
});
afterAll(() => sheet?.remove());
afterEach(() => {
	document
		.querySelectorAll("[data-inkline-announcer]")
		.forEach((region) => region.replaceChildren());
});

const PICTURE = "data:image/gif;base64,R0lGODlhAQABAAAAACw=";
const KEPT: Array<FileUploadItem> = [
	{ id: "s1", name: "contract.pdf", size: 120_000, href: "#contract" },
	{
		id: "s2",
		name: "plan.png",
		size: 4_200_000,
		image: PICTURE,
	},
];

/** Longer than failures and finished files gather. */
const GATHERED = 1300;

const wait = (time: number) => new Promise((resolve) => setTimeout(resolve, time));
const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
/** Enough frames for a change, for what the component does once it's drawn, and for what that draws. */
async function settle() {
	for (let count = 0; count < 6; count += 1) {
		await frame();
	}
}

const find = <T extends HTMLElement = HTMLElement>(selector: string) =>
	document.querySelector<T>(selector)!;
const input = () => find<HTMLInputElement>("#up");
const form = () => find<HTMLFormElement>("#form");
const area = () => find('[data-slot="area"]');
const message = () => find("#up-message");
const root = () => message().parentElement!;
const chooseButton = () => find<HTMLButtonElement>("#up-choose");
const text = (element: Element) => element.textContent.trim();
const errors = () => [...message().children].map(text);
const names = () => [...document.querySelectorAll('[data-slot="name"]')].map(text);
const files = () => text(find("#files"));
const log = () => text(find("#log")).split(" ").filter(Boolean);
/** The events the page heard, without the changes of the list. */
const events = () => log().filter((entry) => !entry.startsWith("files:"));
const changes = () => log().filter((entry) => entry.startsWith("files:"));
const row = (name: string) =>
	[...document.querySelectorAll<HTMLElement>("[data-file]")].find((element) =>
		element.textContent.includes(name),
	)!;
/** A button of the File Upload, by its words. */
const button = (name: string) =>
	[...root().querySelectorAll("button")].find((element) => text(element) === name)!;
const focused = () => text(document.activeElement ?? document.body);
/** The names of the files its form sends. */
const sent = () =>
	(new FormData(form()).getAll("docs") as Array<File>).map(({ name }) => name).filter(Boolean);
const heard = () => [...(find("[data-inkline-announcer]")?.children ?? [])].map(text);

const file = (name: string, size = 10, type = "text/plain") =>
	new File(["x".repeat(size)], name, { type });
const many = (count: number) =>
	Array.from({ length: count }, (_, index) => file(`f${index + 1}.txt`));
const EXE = file("run.exe", 1, "application/x-msdownload");

function transfer(...added: Array<File>) {
	const data = new DataTransfer();
	added.forEach((one) => data.items.add(one));
	return data;
}

async function mount(props: FileUploadCaseProps = {}) {
	const view = await mountCase(FileUploadCase, { props });
	await settle();
	return view;
}

/** What a browser does once people have picked files: it replaces the input's own, then fires `change`. */
function pick(...added: Array<File>) {
	input().files = transfer(...added).files;
	input().dispatchEvent(new Event("change", { bubbles: true }));
}
async function choose(...added: Array<File>) {
	pick(...added);
	await settle();
}
function fire(target: Element, event: Event) {
	target.dispatchEvent(event);
	return event;
}
const dragEvent = (type: string, data: DataTransfer | null, relatedTarget: Element | null = null) =>
	new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer: data, relatedTarget });
async function drop(target: Element, ...added: Array<File>) {
	const data = transfer(...added);
	fire(target, dragEvent("dragover", data));
	const event = fire(target, dragEvent("drop", data));
	await settle();
	return event;
}
async function paste(target: Element, data: DataTransfer) {
	const event = fire(
		target,
		new ClipboardEvent("paste", { bubbles: true, cancelable: true, clipboardData: data }),
	);
	await settle();
	return event;
}
const WAYS = {
	choosing: choose,
	dropping: (...added: Array<File>) => drop(area(), ...added),
	pasting: (...added: Array<File>) => paste(chooseButton(), transfer(...added)),
};

async function click(element: HTMLElement) {
	await userEvent.click(element, { force: true });
	await settle();
}
const app = (id: string) => click(find(`#${id}`));
async function keys(keyboard: string) {
	await userEvent.keyboard(keyboard);
	await settle();
}
/** Presses one of the File Upload's buttons with the keyboard. */
async function press(name: string) {
	button(name).focus();
	await keys("{Enter}");
}
/** What an app does as its uploads move on. */
async function patch(changed: Record<string, Partial<FileUploadItem>>) {
	find<HTMLInputElement>("#patch-data").value = JSON.stringify(changed);
	find("#patch").click();
	await settle();
}
/** Counts the presses on the input that would open a picker, once the component has had its say. It opens none here. */
let stopCounting = () => {};
afterEach(() => stopCounting());
function countPickers() {
	const opened = { count: 0 };
	const hear = (event: Event) => {
		if (event.target === input()) {
			opened.count += event.defaultPrevented ? 0 : 1;
			event.preventDefault();
		}
	};
	window.addEventListener("click", hear);
	stopCounting = () => window.removeEventListener("click", hear);
	return opened;
}
async function reset() {
	form().reset();
	await wait(20);
	await settle();
}

describeTargets("file-upload/file-upload", () => {
	for (const scenario of [
		"empty",
		"many",
		"uploads",
		"headless",
		"field",
		"custom",
		"persian",
		"readonly",
		"disabled",
	] as const) {
		it(
			`file-upload/deterministic-dom: renders ${scenario} the same on every target that runs in the page`,
			interactive,
			async () => {
				const view = await mountScenario(FileUploadCase, scenario);
				await settle();
				await view.expectParity(scenario);
				await expect(view.container).toHaveNoAxeViolations();
			},
		);
	}

	it("file-upload/before-script: is a native file field, and a plain form sends its files", async () => {
		await mountCase(FileUploadCase, { props: { multiple: true, start: KEPT, accept: ".txt" } });
		// On the targets with a script, its own markup from before that is in `ssr.*.html`.
		expect(input()).toHaveProperty("type", "file");
		expect(input()).toHaveProperty("name", "docs");
		expect(input()).toHaveProperty("accept", ".txt");
		expect(input()).toHaveProperty("multiple", true);
		const native = input().cloneNode() as HTMLInputElement;
		native.files = transfer(file("a.txt"), file("b.txt")).files;
		const plain = document.createElement("form");
		plain.method = "post";
		plain.enctype = "multipart/form-data";
		plain.append(native);
		const body = await new Response(new FormData(plain)).text();
		expect(body).toContain('name="docs"; filename="a.txt"');
		expect(body).toContain('name="docs"; filename="b.txt"');
		expect(names()).toEqual(["contract.pdf", "plan.png"]);
	});

	describe("adding files", () => {
		it(
			"file-upload/one-by-default: takes one file unless multiple is set",
			interactive,
			async () => {
				await mount();
				expect(input().multiple).toBe(false);
				expect(text(chooseButton())).toBe("Choose file");
				await drop(area(), file("a.txt"), file("b.txt"));
				expect(names()).toEqual(["a.txt"]);
				expect(errors()).toEqual(["Not added, since you can add up to 1: b.txt"]);
			},
		);

		it(
			"file-upload/choose-button: one press, Enter and Space each open the picker once",
			interactive,
			async () => {
				await mount();
				const opened = countPickers();
				await userEvent.tab();
				expect(document.activeElement).toBe(chooseButton());
				await keys("{Enter}");
				expect(opened.count).toBe(1);
				await keys(" ");
				expect(opened.count).toBe(2);
				await click(chooseButton());
				expect(opened.count).toBe(3);
			},
		);

		it(
			"file-upload/same-list: choosing, dropping and pasting give the same list, and the form sends it",
			interactive,
			async () => {
				for (const add of Object.values(WAYS)) {
					const view = await mount({ multiple: true });
					await add(file("a.txt"));
					await add(file("b.txt", 20), file("c.txt"));
					expect(names()).toEqual(["a.txt", "b.txt", "c.txt"]);
					expect(sent()).toEqual(["a.txt", "b.txt", "c.txt"]);
					expect(files()).toBe("a.txt*,b.txt*,c.txt*");
					expect(changes()).toHaveLength(2);
					await view.unmount();
				}
			},
		);

		it(
			"file-upload/whole-area: takes a drop on the list too, and a press beside the button opens the picker",
			interactive,
			async () => {
				await mount({ multiple: true, start: KEPT });
				const opened = countPickers();
				await click(find('[data-slot="hint"]'));
				expect(opened.count).toBe(1);
				// So a paste right after lands in here.
				expect(document.activeElement).toBe(chooseButton());
				await drop(row("plan.png"), file("a.txt"));
				expect(names()).toEqual(["contract.pdf", "plan.png", "a.txt"]);
			},
		);

		it(
			"file-upload/stray-drop: a file dropped beside it opens nothing, and other places that take files keep theirs",
			interactive,
			async () => {
				const view = await mount();
				const outside = document.createElement("p");
				const other = Object.assign(document.createElement("input"), { type: "file" });
				document.body.append(outside, other);
				// The page's own answer, so no browser opens the file in the test's tab.
				const prevented: Array<boolean> = [];
				const hear = (event: Event) => {
					prevented.push(event.defaultPrevented);
					event.preventDefault();
				};
				window.addEventListener("drop", hear);
				await drop(outside, file("a.txt"));
				await drop(other, file("a.txt"));
				// Dragged text is none of its business.
				const words = new DataTransfer();
				words.setData("text/plain", "Hi");
				fire(outside, dragEvent("drop", words));
				expect(prevented).toEqual([true, false, false]);
				expect(names()).toEqual([]);

				const own = document.createElement("div");
				own.addEventListener("dragover", (event) => event.preventDefault());
				document.body.append(own);
				// An app's own drop area keeps what it says on the pointer.
				const over = (target: Element, dropEffect: "copy" | "none") => {
					const data = transfer(file("a.txt"));
					data.dropEffect = dropEffect;
					const event = dragEvent("dragover", data);
					event.dataTransfer!.dropEffect = dropEffect;
					fire(target, event);
					return event.defaultPrevented;
				};
				expect(over(own, "copy")).toBe(true);
				expect(over(document.body, "copy")).toBe(true);
				await view.unmount();
				await drop(outside, file("a.txt"));
				expect(prevented.at(-1)).toBe(false);
				window.removeEventListener("drop", hear);
				[outside, other, own].forEach((element) => element.remove());
			},
		);

		it(
			"file-upload/drag-look: says files are over it until they leave, with a solid edge as well as a color",
			interactive,
			async () => {
				await mount();
				const height = area().offsetHeight;
				expect(getComputedStyle(area()).borderTopStyle).toBe("dashed");
				fire(area(), dragEvent("dragover", transfer(file("a.txt"))));
				await settle();
				expect(root().hasAttribute("data-dragging")).toBe(true);
				expect(getComputedStyle(area()).borderTopStyle).toBe("solid");
				// file-upload/stable-size
				expect(area().offsetHeight).toBe(height);
				fire(area(), dragEvent("dragleave", transfer(), chooseButton()));
				await settle();
				expect(root().hasAttribute("data-dragging")).toBe(true);
				fire(area(), dragEvent("dragleave", transfer()));
				await settle();
				expect(root().hasAttribute("data-dragging")).toBe(false);
				const words = new DataTransfer();
				words.setData("text/plain", "Hi");
				fire(area(), dragEvent("dragover", words));
				await settle();
				expect(root().hasAttribute("data-dragging")).toBe(false);
			},
		);

		it(
			"file-upload/paste-inside: leaves pasted text, and a paste outside it, alone",
			interactive,
			async () => {
				await mount({ multiple: true });
				const words = new DataTransfer();
				words.setData("text/plain", "Hi");
				expect((await paste(chooseButton(), words)).defaultPrevented).toBe(false);
				expect((await paste(document.body, transfer(file("a.txt")))).defaultPrevented).toBe(false);
				expect(names()).toEqual([]);
				expect((await paste(chooseButton(), transfer(file("a.txt")))).defaultPrevented).toBe(true);
				expect(names()).toEqual(["a.txt"]);
			},
		);

		it(
			"file-upload/refuses-folder: refuses a dropped folder by name, and takes the files beside it",
			interactive,
			async () => {
				await mount({ multiple: true });
				// A test can't drop a folder. A browser gives one as a file whose entry is a directory.
				const entry = DataTransferItem.prototype.webkitGetAsEntry;
				DataTransferItem.prototype.webkitGetAsEntry = function read(this: DataTransferItem) {
					const name = this.getAsFile()!.name;
					return { name, isDirectory: name === "album" } as FileSystemEntry;
				};
				await drop(area(), file("a.txt"), file("album"));
				DataTransferItem.prototype.webkitGetAsEntry = entry;
				expect(names()).toEqual(["a.txt"]);
				expect(errors()).toEqual(["Not added, since folders aren't allowed: album"]);
			},
		);

		it(
			"file-upload/replaces-one: a new file takes the old one's place, and the app hears which one went",
			interactive,
			async () => {
				await mount({ start: KEPT.slice(0, 1), accept: ".txt" });
				await choose(file("a.txt"));
				expect([names(), sent(), events()]).toEqual([["a.txt"], ["a.txt"], ["remove:s1"]]);
				await patch({ "a.txt": { status: "uploading" } });
				await choose(file("b.txt"));
				expect([names(), sent()]).toEqual([["b.txt"], ["b.txt"]]);
				expect(events()).toEqual(["remove:s1", "cancel:a.txt"]);
				// One that's refused replaces nothing.
				await choose(EXE);
				expect([names(), sent()]).toEqual([["b.txt"], ["b.txt"]]);
				expect(events()).toHaveLength(2);
			},
		);

		it(
			"file-upload/adds-many: with multiple, new files join the list in the order they came",
			interactive,
			async () => {
				await mount({ multiple: true });
				await choose(file("b.txt"), file("a.txt"));
				await choose(file("a.txt"));
				expect(names()).toEqual(["b.txt", "a.txt", "a.txt"]);
				expect(sent()).toEqual(["b.txt", "a.txt", "a.txt"]);
			},
		);

		it(
			"file-upload/closed-picker: closing the picker changes nothing, and leaves a Dialog around it open",
			interactive,
			async () => {
				await mount({ scenario: "dialog" });
				await choose(file("a.txt"));
				fire(input(), new Event("cancel", { bubbles: true }));
				await settle();
				// Some browsers empty the input as well.
				await choose();
				expect(find<HTMLDialogElement>("dialog").open).toBe(true);
				expect(names()).toEqual(["a.txt"]);
				expect(input().files).toHaveLength(1);
			},
		);

		it(
			"file-upload/closed-picker: nothing around it hears the picker's cancel, so any dialog stays open",
			interactive,
			async () => {
				await mount();
				let heardCancel = 0;
				form().addEventListener("cancel", () => (heardCancel += 1));
				fire(input(), new Event("cancel", { bubbles: true }));
				expect(heardCancel).toBe(0);
			},
		);
	});

	describe("the list", () => {
		it("file-upload/shows-files: shows each name, and the size when it's known", async () => {
			await mount({ start: [...KEPT, { id: "s3", name: "notes.md" }] });
			expect(text(row("contract.pdf"))).toContain("120 kB");
			expect(text(row("plan.png"))).toContain("4.2 MB");
			expect(row("notes.md").querySelector('[data-slot="size"]')).toBeNull();
			expect(row("contract.pdf").querySelector("a")!.getAttribute("href")).toBe("#contract");
		});

		it(
			"file-upload/remove-each: each file has its own button, which takes out that file alone",
			interactive,
			async () => {
				await mount({ multiple: true });
				await choose(...many(3));
				await click(button("Remove f2.txt"));
				expect([names(), sent()]).toEqual([
					["f1.txt", "f3.txt"],
					["f1.txt", "f3.txt"],
				]);
				expect(events()).toEqual(["remove:f2.txt"]);
			},
		);

		it(
			"file-upload/focus-after-remove: focus goes to the next file, then the one before, then Choose",
			interactive,
			async () => {
				await mount({ multiple: true });
				await choose(...many(4));
				await press("Remove f1.txt");
				expect(focused()).toBe("Remove f2.txt");
				await press("Remove f4.txt");
				expect(focused()).toBe("Remove f3.txt");
				await press("Remove f3.txt");
				expect(focused()).toBe("Remove f2.txt");
				await press("Remove f2.txt");
				expect(document.activeElement).toBe(chooseButton());
			},
		);

		it(
			"file-upload/list-semantics: the files are a named list, with one item each",
			interactive,
			async () => {
				await mount({ start: KEPT });
				await expect
					.element(page.getByRole("list", { name: "Files" }).getByRole("listitem"))
					.toHaveLength(2);
				// Safari needs it written out.
				expect(find('[data-slot="list"]').getAttribute("role")).toBe("list");
			},
		);

		it(
			"file-upload/row-names: each button in a row has its file's name in its own",
			interactive,
			async () => {
				await mount({
					start: [
						KEPT[0]!,
						{ id: "s3", name: "b.txt", status: "error", error: "Too slow" },
						{ id: "s4", name: "c.txt", status: "uploading" },
					],
				});
				for (const name of [
					"Remove contract.pdf",
					"Try again: b.txt",
					"Remove b.txt",
					"Cancel c.txt",
				]) {
					await expect.element(page.getByRole("button", { name, exact: true })).toBeVisible();
				}
			},
		);

		it("file-upload/picture-alt: a picture has an empty alt, and can't be dragged back in", async () => {
			await mount({ start: KEPT });
			const pictures = [...document.querySelectorAll("img")];
			expect(pictures.map((picture) => picture.getAttribute("alt"))).toEqual([""]);
			expect(pictures[0]!.draggable).toBe(false);
		});
	});

	describe("limits", () => {
		it(
			"file-upload/checks-each: each way in checks each file's type, size and count",
			interactive,
			async () => {
				for (const add of Object.values(WAYS)) {
					const view = await mount({
						multiple: true,
						accept: ".txt,image/*",
						maxSize: 5000,
						maxFiles: 2,
					});
					await add(
						file("a.txt"),
						EXE,
						file("big.txt", 5001),
						file("b.png", 5000, "image/png"),
						file("c.txt"),
					);
					expect(names()).toEqual(["a.txt", "b.png"]);
					expect(errors()).toHaveLength(3);
					await view.unmount();
				}
			},
		);

		it(
			"file-upload/error-text: an error names each file and the limit it broke",
			interactive,
			async () => {
				await mount({ multiple: true, accept: ".txt,image/*", maxSize: 5000, maxFiles: 1 });
				await choose(
					EXE,
					file("x.zip", 1, "application/zip"),
					file("big.txt", 5001),
					file("a.txt"),
					file("b.txt"),
				);
				expect(errors()).toEqual([
					"Not added, since only TXT and image files are allowed: run.exe and x.zip",
					"Not added, since the limit is 5 kB: big.txt (5.01 kB)",
					"Not added, since you can add up to 1: b.txt",
				]);
			},
		);

		it(
			"file-upload/keeps-good-files: the files that fit go in, and the form sends them",
			interactive,
			async () => {
				await mount({ multiple: true, maxSize: 100 });
				await choose(file("big.txt", 101), file("a.txt"), file("bigger.txt", 200), file("b.txt"));
				expect([names(), sent()]).toEqual([
					["a.txt", "b.txt"],
					["a.txt", "b.txt"],
				]);
			},
		);

		it(
			"file-upload/error-place: a refused file's error is under the area, and a failed upload's in its row",
			interactive,
			async () => {
				await mount({ multiple: true, accept: ".txt" });
				await choose(file("a.txt"), EXE);
				await patch({ "a.txt": { status: "error", error: "The connection was lost" } });
				expect(text(message())).toContain("run.exe");
				expect(text(message())).not.toContain("The connection was lost");
				expect(input().nextElementSibling).toBe(message());
				expect(text(row("a.txt"))).toContain("The connection was lost");
				// The next try is a new one.
				await choose(file("b.txt"));
				expect(errors()).toEqual([]);
			},
		);

		it(
			"file-upload/error-place: a refused file's error stays as people remove a file, until the next try",
			interactive,
			async () => {
				await mount({ multiple: true, maxFiles: 1 });
				await choose(file("a.txt"), file("b.txt"));
				const refused = ["Not added, since you can add up to 1: b.txt"];
				expect(errors()).toEqual(refused);
				await press("Remove a.txt");
				expect(errors()).toEqual(refused);
				await choose(file("b.txt"));
				expect(errors()).toEqual([]);
			},
		);

		it(
			"file-upload/error-place: shows no error in a field people can't change",
			interactive,
			async () => {
				await mount({ accept: ".txt", lateDisabled: true });
				await choose(EXE);
				expect(errors()).toHaveLength(1);
				await app("late");
				expect(errors()).toEqual([]);
			},
		);

		it("file-upload/state-look: a failed file and a finished one say so in words, with no error given too", async () => {
			await mount({
				start: [
					{ id: "s1", name: "a.txt", status: "done" },
					{ id: "s2", name: "b.txt", status: "error", error: "The connection was lost" },
					{ id: "s3", name: "c.txt", status: "error" },
				],
			});
			expect(text(row("a.txt"))).toContain("Uploaded");
			expect(text(row("b.txt"))).toContain("The connection was lost");
			expect(text(row("c.txt").querySelector('[data-slot="error"]')!)).toBe("c.txt failed");
		});

		it(
			"file-upload/required: an empty one stops the form, says so and takes focus",
			interactive,
			async () => {
				await mount({ required: true, multiple: true });
				await app("send");
				expect(form().checkValidity()).toBe(false);
				await settle();
				expect(errors()).toEqual(["Choose a file"]);
				expect(input().getAttribute("aria-invalid")).toBe("true");
				expect(document.activeElement).toBe(chooseButton());
				await choose(file("a.txt"));
				expect(errors()).toEqual([]);
				expect(form().checkValidity()).toBe(true);
				// Removing it isn't a new try.
				await press("Remove a.txt");
				expect(errors()).toEqual([]);
			},
		);

		it(
			"file-upload/required: a file on the server counts, and the first empty field keeps focus",
			interactive,
			async () => {
				const view = await mount({ required: true, start: KEPT.slice(0, 1) });
				expect(form().checkValidity()).toBe(true);
				await view.unmount();

				await mount({ required: true });
				const first = Object.assign(document.createElement("input"), { required: true });
				form().prepend(first);
				first.focus();
				form().checkValidity();
				await settle();
				expect(errors()).toEqual(["Choose a file"]);
				expect(document.activeElement).toBe(first);
				first.remove();
			},
		);

		it(
			"file-upload/late-limits: a limit that changes counts from the next file on",
			interactive,
			async () => {
				await mount({ multiple: true, maxSize: 5000, lateMaxSize: 100 });
				await choose(file("a.txt", 200));
				await app("late");
				expect(names()).toEqual(["a.txt"]);
				await choose(file("b.txt", 200), file("c.txt"));
				expect(names()).toEqual(["a.txt", "c.txt"]);
			},
		);
	});

	describe("uploads", () => {
		it("file-upload/progress-each: each uploading file has its own bar", interactive, async () => {
			await mount({
				start: [
					{ id: "a", name: "a.txt", status: "uploading", progress: 40 },
					{ id: "b", name: "b.txt", status: "uploading" },
					KEPT[0]!,
				],
			});
			const values = () =>
				[...root().querySelectorAll('[role="progressbar"]')].map((bar) =>
					bar.getAttribute("aria-valuenow"),
				);
			expect(values()).toEqual(["40", null]);
			await patch({ "a.txt": { progress: 80 } });
			expect(values()).toEqual(["80", null]);
		});

		it(
			"file-upload/progress-named: each bar's name has its file's name in it",
			interactive,
			async () => {
				await mount({ start: [{ id: "a", name: "a.txt", status: "uploading" }] });
				await expect
					.element(page.getByRole("progressbar", { name: "Uploading a.txt", exact: true }))
					.toBeInTheDocument();
			},
		);

		it(
			"file-upload/announces-outcomes: one file is added, uploaded and removed",
			interactive,
			async () => {
				await mount({ multiple: true, uploads: true });
				await choose(file("a.txt"));
				await patch({ "a.txt": { progress: 50 } });
				await patch({ "a.txt": { status: "done" } });
				await wait(GATHERED);
				await press("Remove a.txt");
				expect(heard()).toEqual(["a.txt added", "a.txt uploaded", "a.txt removed"]);
			},
		);

		it(
			"file-upload/announces-outcomes: what was added and what was refused are one message",
			interactive,
			async () => {
				await mount({ multiple: true, accept: ".txt" });
				await wait(150);
				await choose(file("a.txt"), file("b.txt"), EXE);
				expect(heard()).toEqual([
					"2 files added. Not added, since only TXT files are allowed: run.exe",
				]);
			},
		);

		it(
			"file-upload/announces-outcomes: a failure is said with the reason the app gave last",
			interactive,
			async () => {
				await mount({ multiple: true });
				await choose(file("a.txt"));
				await patch({ "a.txt": { status: "uploading" } });
				await patch({ "a.txt": { status: "error" } });
				await patch({ "a.txt": { error: "The connection was lost" } });
				await expect
					.poll(heard, { timeout: 3000 })
					.toContain("a.txt failed: The connection was lost");
			},
		);

		it(
			"file-upload/announces-little: twenty uploads with one failure are three messages, and none has a percentage",
			interactive,
			async () => {
				await mount({ multiple: true, uploads: true });
				await wait(150);
				await choose(...many(20));
				expect(root().querySelectorAll('[role="progressbar"]')).toHaveLength(20);
				await patch({ "*": { progress: 10 } });
				await patch({ "*": { progress: 90 } });
				await patch({
					"*": { status: "done" },
					"f7.txt": { status: "error", error: "The connection was lost" },
				});
				await wait(GATHERED);
				expect(heard()).toEqual([
					"20 files added",
					"f7.txt failed: The connection was lost",
					"19 files uploaded",
				]);
			},
		);

		it(
			"file-upload/announces-little: failures that come together are one message, and the end waits for the last file",
			interactive,
			async () => {
				await mount({ multiple: true, uploads: true });
				await wait(150);
				await choose(...many(4));
				await patch({ "f1.txt": { status: "done" } });
				await patch({ "f2.txt": { status: "error" }, "f3.txt": { status: "error" } });
				await wait(GATHERED);
				expect(heard()).toEqual(["4 files added", "2 files failed: f2.txt and f3.txt"]);
				await press("Cancel f4.txt");
				await wait(GATHERED);
				expect(heard().slice(-2)).toEqual(["f4.txt removed", "f1.txt uploaded"]);
			},
		);

		it(
			"file-upload/announces-little: a failed file that comes back isn't news, and neither is one whose field has gone",
			interactive,
			async () => {
				await mount({
					start: [{ id: "a", name: "a.txt", status: "error", error: "No" }],
					multiple: true,
				});
				await app("keep");
				await app("clear");
				await app("undo");
				expect(names()).toEqual(["a.txt"]);
				await patch({ "a.txt": { status: "done" } });
				await app("step");
				await wait(GATHERED);
				expect(heard()).toEqual([]);
			},
		);

		it(
			"file-upload/cancel: while a file uploads, its button says it cancels, and does",
			interactive,
			async () => {
				await mount({ multiple: true, uploads: true });
				await choose(file("a.txt"));
				const cancel = button("Cancel a.txt");
				cancel.focus();
				// The same button, so focus stays as the upload ends.
				await patch({ "a.txt": { status: "done" } });
				expect(button("Remove a.txt")).toBe(cancel);
				expect(document.activeElement).toBe(cancel);
				await patch({ "a.txt": { status: "uploading" } });
				await keys("{Enter}");
				expect([names(), sent(), events()]).toEqual([[], [], ["cancel:a.txt"]]);
			},
		);

		it(
			"file-upload/retry: a failed file has Try again, and focus stays on that file",
			interactive,
			async () => {
				await mount({ multiple: true, uploads: true });
				await choose(...many(3));
				await patch({ "f2.txt": { status: "error", error: "The connection was lost" } });
				await press("Try again: f2.txt");
				expect(events()).toEqual(["retry:f2.txt"]);
				await patch({ "f2.txt": { status: "uploading" } });
				expect(focused()).toBe("Cancel f2.txt");
			},
		);

		it(
			"file-upload/retry: an upload that starts by itself takes no focus, and neither does a retry people moved on from",
			interactive,
			async () => {
				await mount({ multiple: true, uploads: true });
				(document.activeElement as HTMLElement | null)?.blur();
				await choose(file("a.txt"));
				expect(document.activeElement).toBe(document.body);
				await patch({ "a.txt": { status: "error" } });
				await press("Try again: a.txt");
				chooseButton().focus();
				await patch({ "a.txt": { status: "uploading" } });
				expect(document.activeElement).toBe(chooseButton());
			},
		);

		it(
			"file-upload/event-ids: remove, cancel and retry each carry the file's id",
			interactive,
			async () => {
				await mount({
					start: [
						{ id: "a", name: "a.txt" },
						{ id: "b", name: "b.txt", status: "uploading" },
						{ id: "c", name: "c.txt", status: "error" },
					],
				});
				await press("Try again: c.txt");
				await press("Cancel b.txt");
				await press("Remove a.txt");
				expect(events()).toEqual(["retry:c", "cancel:b", "remove:a"]);
			},
		);

		it("file-upload/no-requests: makes no network request", interactive, async () => {
			const before = performance.getEntriesByType("resource").length;
			await mount({ multiple: true, uploads: true });
			await choose(...many(3));
			await patch({ "f1.txt": { status: "error" } });
			await press("Try again: f1.txt");
			await press("Cancel f2.txt");
			const requests = performance
				.getEntriesByType("resource")
				.slice(before)
				.map((entry) => (entry as PerformanceResourceTiming).initiatorType)
				.filter((type) => ["fetch", "xmlhttprequest", "beacon"].includes(type));
			expect(requests).toEqual([]);
		});
	});

	describe("value and form", () => {
		it(
			"file-upload/keeps-early-files: a file chosen before the script joins the list, by the same rules",
			interactive,
			async () => {
				// The server's native field, as a script finds it once people have chosen files.
				const early = document.createElement("input");
				early.type = "file";
				early.multiple = true;
				early.files = transfer(file("early.txt"), file("big.txt", 101)).files;
				const files = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "files")!;
				// A new field has no files of its own until something sets them.
				let isEarly = true;
				Object.defineProperty(HTMLInputElement.prototype, "files", {
					...files,
					get(this: HTMLInputElement) {
						return isEarly && this.id === "up"
							? early.files
							: (files.get!.call(this) as FileList | null);
					},
					set(this: HTMLInputElement, value: FileList) {
						isEarly = false;
						files.set!.call(this, value);
					},
				});
				await mount({ multiple: true, maxSize: 100 });
				Object.defineProperty(HTMLInputElement.prototype, "files", files);
				expect([names(), sent()]).toEqual([["early.txt"], ["early.txt"]]);
				expect(errors()).toEqual(["Not added, since the limit is 100 bytes: big.txt (101 bytes)"]);
				expect(changes()).toEqual(["files:early.txt*"]);
			},
		);

		it(
			"file-upload/controllable: reports each change once, and follows the app",
			interactive,
			async () => {
				await mount({ multiple: true });
				await choose(...many(2));
				await press("Remove f1.txt");
				expect(changes()).toHaveLength(2);
				await app("clear");
				expect([names(), sent()]).toEqual([[], []]);
			},
		);

		it("file-upload/controllable: works unbound", interactive, async () => {
			await mount({ scenario: "unbound" });
			await choose(file("a.txt"));
			await choose(file("b.txt"));
			expect([names(), sent()]).toEqual([
				["a.txt", "b.txt"],
				["a.txt", "b.txt"],
			]);
		});

		it("file-upload/controllable: two changes in one task both count", interactive, async () => {
			await mount({ multiple: true });
			fire(area(), dragEvent("drop", transfer(file("a.txt"))));
			fire(area(), dragEvent("drop", transfer(file("b.txt"))));
			await settle();
			expect([names(), sent()]).toEqual([
				["a.txt", "b.txt"],
				["a.txt", "b.txt"],
			]);
		});

		it(
			"file-upload/controllable: a change the app turns down leaves the list and the form as they were",
			interactive,
			async () => {
				await mount({ multiple: true, start: KEPT, refuses: true });
				await choose(file("a.txt"));
				expect([names(), sent()]).toEqual([["contract.pdf", "plan.png"], []]);
				await press("Remove plan.png");
				expect(names()).toEqual(["contract.pdf", "plan.png"]);
			},
		);

		it(
			"file-upload/controllable: keeps the picture, the link and the progress the app set, as people add a file",
			interactive,
			async () => {
				await mount({ multiple: true });
				await choose(file("a.txt"));
				await patch({ "a.txt": { status: "uploading", progress: 0 } });
				await patch({ "a.txt": { progress: 80, image: PICTURE, href: "#a" } });
				await choose(file("b.txt"));
				expect(row("a.txt").querySelector("img")).not.toBeNull();
				expect(row("a.txt").querySelector("a")).not.toBeNull();
				const bar = row("a.txt").querySelector('[role="progressbar"]')!;
				expect(bar.getAttribute("aria-valuenow")).toBe("80");
			},
		);

		it(
			"file-upload/controllable: keeps the picture the app set, as people remove another file",
			interactive,
			async () => {
				await mount({ multiple: true });
				await choose(...many(2));
				await patch({ "f1.txt": { image: PICTURE } });
				await press("Remove f2.txt");
				expect(row("f1.txt").querySelector("img")).not.toBeNull();
			},
		);

		it("file-upload/plain-list: fileOf has the File of a new one alone", interactive, async () => {
			await mount({ multiple: true, start: KEPT });
			await choose(file("a.txt"));
			expect(files()).toBe("contract.pdf,plan.png,a.txt*");
			const added = file("b.txt");
			const id = keepFile(added);
			expect(id).toMatch(/^added-\d+$/);
			expect(fileOf(id)).toBe(added);
		});

		it(
			"file-upload/server-files: the app can tell the files it kept, the removed and the new ones apart",
			interactive,
			async () => {
				await mount({ multiple: true, start: KEPT });
				expect(sent()).toEqual([]);
				await press("Remove contract.pdf");
				await choose(file("new.txt"));
				expect(files()).toBe("plan.png,new.txt*");
				expect(events()).toEqual(["remove:s1"]);
				expect(sent()).toEqual(["new.txt"]);
			},
		);

		it(
			"file-upload/submits-files: a form sent in the same task has the files",
			interactive,
			async () => {
				await mount({ multiple: true });
				pick(file("a.txt"));
				expect(sent()).toEqual(["a.txt"]);
				pick(file("b.txt"));
				expect(sent()).toEqual(["a.txt", "b.txt"]);
				await settle();
				expect(sent()).toEqual(["a.txt", "b.txt"]);
			},
		);

		it(
			"file-upload/readonly-submits: read-only, the list stays, nothing can change it and the form sends it",
			interactive,
			async () => {
				await mount({ multiple: true, required: true, lateReadonly: true });
				await choose(file("a.txt"));
				const opened = countPickers();
				await app("late");
				expect([names(), sent()]).toEqual([["a.txt"], ["a.txt"]]);
				expect(root().hasAttribute("data-readonly")).toBe(true);
				expect(root().querySelector("button")).toBeNull();
				// The label still points at the native input.
				await click(find('label[for="up"]'));
				expect(opened.count).toBe(0);
				expect((await drop(root(), file("b.txt"))).defaultPrevented).toBe(true);
				await paste(root(), transfer(file("b.txt")));
				await choose(file("b.txt"));
				expect([names(), sent()]).toEqual([["a.txt"], ["a.txt"]]);

				await app("early");
				await choose(file("b.txt"));
				expect([names(), sent()]).toEqual([
					["a.txt", "b.txt"],
					["a.txt", "b.txt"],
				]);
			},
		);

		it(
			"file-upload/readonly-submits: an empty read-only one never stops its form, and has the list alone",
			interactive,
			async () => {
				await mount({ readonly: true, required: true });
				expect(form().checkValidity()).toBe(true);
				expect(input().hidden).toBe(true);
			},
		);

		it(
			"file-upload/readonly-submits: disabled, it takes nothing and the form sends nothing",
			interactive,
			async () => {
				await mount({ multiple: true, lateDisabled: true });
				await choose(file("a.txt"));
				const opened = countPickers();
				await app("late");
				expect(sent()).toEqual([]);
				expect([...root().querySelectorAll("button")].every((one) => one.disabled)).toBe(true);
				// A drop does nothing here, so nothing says it would.
				expect(getComputedStyle(find('[data-slot="hint"]')).display).toBe("none");
				await click(area());
				expect(opened.count).toBe(0);
				await drop(area(), file("b.txt"));
				expect(names()).toEqual(["a.txt"]);
			},
		);

		it(
			"file-upload/files-come-back: a form step people come back to sends its list, after a reset too",
			interactive,
			async () => {
				await mount({ multiple: true });
				await choose(file("a.txt"));
				await app("step");
				expect(input()).toBeNull();
				await app("step");
				expect([names(), sent(), files()]).toEqual([["a.txt"], ["a.txt"], "a.txt*"]);

				await choose(file("b.txt"));
				await press("Remove a.txt");
				expect(sent()).toEqual(["b.txt"]);
				await reset();
				expect([names(), sent(), files()]).toEqual([["a.txt"], ["a.txt"], "a.txt*"]);
			},
		);

		it(
			"file-upload/files-come-back: an undo brings the file back, and the form sends it again",
			interactive,
			async () => {
				await mount({ multiple: true });
				await choose(file("a.txt"));
				await app("keep");
				await press("Remove a.txt");
				expect([names(), sent()]).toEqual([[], []]);
				await app("undo");
				expect([names(), sent(), files()]).toEqual([["a.txt"], ["a.txt"], "a.txt*"]);
			},
		);

		it(
			"file-upload/form-reset: brings back the first list, and clears what was refused",
			interactive,
			async () => {
				await mount({ multiple: true, accept: ".txt", start: KEPT });
				await press("Remove plan.png");
				await choose(file("a.txt"), EXE);
				await reset();
				expect([files(), names()]).toEqual(["contract.pdf,plan.png", ["contract.pdf", "plan.png"]]);
				expect([sent(), errors()]).toEqual([[], []]);
			},
		);

		it(
			"file-upload/form-reset: a reset the page prevents, and another form's, change nothing",
			interactive,
			async () => {
				await mount({ multiple: true });
				await choose(file("a.txt"));
				const other = document.createElement("form");
				document.body.append(other);
				other.reset();
				other.remove();
				form().addEventListener("reset", (event) => event.preventDefault());
				await reset();
				expect([names(), sent()]).toEqual([["a.txt"], ["a.txt"]]);
				expect(changes()).toHaveLength(1);
			},
		);

		it(
			"file-upload/language: its words come from labels, and its numbers and sizes from locale",
			interactive,
			async () => {
				await mount({
					multiple: true,
					locale: "de-DE",
					accept: "image/*",
					maxSize: 1500,
					labels: {
						choose: "Dateien auswählen",
						remove: "{name} entfernen",
						image: "Bilder",
						wrongType: "Nicht hinzugefügt, erlaubt sind nur {limit}: {names}",
						tooBig: "Nicht hinzugefügt, höchstens {limit}: {names}",
					},
				});
				await expect
					.element(page.getByRole("button", { name: "Dateien auswählen Photos", exact: true }))
					.toBeVisible();
				await choose(
					file("a.png", 1200, "image/png"),
					file("b.pdf", 1, "application/pdf"),
					file("c.png", 1600, "image/png"),
				);
				expect(text(row("a.png"))).toContain("1,2 kB");
				expect(button("a.png entfernen")).toBeDefined();
				expect(errors()).toEqual([
					"Nicht hinzugefügt, erlaubt sind nur Bilder: b.pdf",
					"Nicht hinzugefügt, höchstens 1,5 kB: c.png (1,6 kB)",
				]);
			},
		);

		it("a file's name goes into a sentence as it is", interactive, async () => {
			await mount();
			await choose(file("$& {name} $1.txt"));
			expect(button("Remove $& {name} $1.txt")).toBeDefined();
		});
	});

	describe("semantics", () => {
		it(
			"file-upload/works-in-field: a Field names it, describes it and marks it",
			interactive,
			async () => {
				await mount({ scenario: "field", error: "The server didn't get it", required: true });
				await expect
					.element(page.getByRole("button", { name: "Choose file Photos", exact: true }))
					.toHaveAccessibleDescription(/^PDF, up to 5 MB\. The server didn't get it\s*$/);
				expect(chooseButton().dataset.size).toBe("lg");
				expect(input().required).toBe(true);
				expect(input().getAttribute("aria-invalid")).toBe("true");
				expect(root().dataset.size).toBe("lg");
			},
		);

		it("file-upload/root-attributes: classes and attributes land on the root, and id on the native input", async () => {
			await mount({ scenario: "custom" });
			expect(root().classList.contains("mine")).toBe(true);
			expect(root().classList.contains("file-upload")).toBe(true);
			expect(root().dataset.testid).toBe("own");
			expect(root().title).toBe("Hi");
			expect(root().id).toBe("");
			expect(input()).toHaveProperty("type", "file");
		});

		it("takes an icon of your own", interactive, async () => {
			await mount({ scenario: "custom" });
			expect(find('[data-slot="icon"] [data-testid="icon"]')).not.toBeNull();
			expect(document.querySelectorAll('[data-slot="icon"] svg')).toHaveLength(1);
		});

		it(
			"file-upload/dev-warnings: warns about a missing name, two files with one id and a maxFiles alone",
			interactive,
			async () => {
				allowConsole(/\[IFileUpload\]/, "The case is wrong in the three ways it warns about.");
				await mount({ scenario: "wrong", start: [KEPT[0]!, KEPT[0]!] });
				const said = capturedConsole()
					.map((entry) => entry.message)
					.filter((line) => line.includes("[IFileUpload]"));
				expect(said).toEqual([
					expect.stringContaining("has no name"),
					expect.stringContaining("has a maxFiles of 3 and takes one file"),
					expect.stringContaining('has two files with the id "s1"'),
				]);
				expect(names()).toEqual(["contract.pdf", "contract.pdf"]);
			},
		);

		it(
			"file-upload/native-input: a native file input holds the files, hidden once the button is there",
			interactive,
			async () => {
				await mount();
				await choose(file("a.txt"));
				expect([...input().files!].map((one) => one.name)).toEqual(["a.txt"]);
				expect(getComputedStyle(input()).display).toBe("none");
				expect(chooseButton().tagName).toBe("BUTTON");
			},
		);

		it(
			"file-upload/button-name: starts with its visible words, then the label, and never changes with the files",
			interactive,
			async () => {
				const view = await mount({ multiple: true });
				const named = page.getByRole("button", { name: "Choose files Photos", exact: true });
				await expect.element(named).toBeVisible();
				await choose(file("a.txt"));
				await expect.element(named).toBeVisible();
				await view.unmount();
				await mount({ scenario: "headless" });
				await expect
					.element(page.getByRole("button", { name: "Choose file Photos", exact: true }))
					.toBeVisible();
			},
		);

		it(
			"file-upload/described: the button has the app's own description, then the message",
			interactive,
			async () => {
				await mount({ describedby: "hint", accept: ".txt" });
				expect(chooseButton()).toHaveAccessibleDescription(/^Text files only\.\s*$/);
				await choose(EXE);
				expect(chooseButton()).toHaveAccessibleDescription(
					"Text files only. Not added, since only TXT files are allowed: run.exe",
				);
			},
		);

		it(
			"file-upload/invalid-state: aria-invalid is on the native input, and never on the button",
			interactive,
			async () => {
				await mount({ invalid: true });
				expect(input().getAttribute("aria-invalid")).toBe("true");
				expect(root().querySelectorAll("[aria-invalid]")).toHaveLength(1);
			},
		);

		it(
			"file-upload/deterministic-dom: the native input is never replaced",
			interactive,
			async () => {
				await mount({ multiple: true, start: KEPT, lateReadonly: true });
				const field = input();
				await choose(file("a.txt"));
				await app("late");
				await app("early");
				expect(input()).toBe(field);
				expect(sent()).toEqual(["a.txt"]);
			},
		);

		it(
			"file-upload/data-attributes: parts have data-slot, a row its status, and the root its size",
			interactive,
			async () => {
				await mount({
					size: "lg",
					start: [
						{ ...KEPT[1]!, name: "a.txt", status: "uploading" },
						{ id: "b", name: "b.txt", status: "error", error: "No" },
						{ id: "c", name: "c.txt", status: "done" },
						{ id: "d", name: "d.txt" },
					],
				});
				const slots = (element: Element) =>
					[...element.querySelectorAll<HTMLElement>("[data-slot]")]
						.map(({ dataset }) => dataset.slot)
						.filter((slot) => !["label", "leading", "indicator"].includes(slot!));
				expect(root().dataset.size).toBe("lg");
				expect(slots(root()).slice(0, 7)).toEqual([
					"area",
					"icon",
					"choose",
					"hint",
					"control",
					"message",
					"list",
				]);
				expect(slots(row("a.txt"))).toEqual(["preview", "name", "size", "progress", "remove"]);
				expect(slots(row("b.txt"))).toEqual(["name", "error", "retry", "remove"]);
				expect(slots(row("c.txt"))).toEqual(["name", "status", "remove"]);
				expect(
					["a", "b", "c", "d"].map((name) => row(`${name}.txt`).getAttribute("data-status")),
				).toEqual(["uploading", "error", "done", null]);
			},
		);

		it(
			"file-upload/target-size: every button is at least 24 by 24px, at every size",
			interactive,
			async () => {
				for (const size of ["xs", "sm", "md", "lg", "xl"] as const) {
					const view = await mount({ size, start: [{ id: "b", name: "b.txt", status: "error" }] });
					for (const element of root().querySelectorAll("button")) {
						const { width, height } = element.getBoundingClientRect();
						expect(Math.min(width, height), `${size} ${text(element)}`).toBeGreaterThanOrEqual(24);
					}
					await view.unmount();
				}
			},
		);
	});

	describe("words", () => {
		it("reads accept as a browser does, and lets a type nobody can tell through to the server", () => {
			expect(accepts(file("PHOTO.JPG", 1, ""), ".jpg")).toBe(true);
			expect(accepts(file("a.png", 1, "image/png"), " IMAGE/* , .pdf")).toBe(true);
			expect(accepts(file("a.png", 1, "image/png"), "image/jpeg")).toBe(false);
			expect(accepts(file("a.heic", 1, ""), "image/*")).toBe(true);
			expect(accepts(file("a.heic", 1, ""), "image/*,.pdf")).toBe(false);
			expect(accepts(EXE, "")).toBe(true);
			expect(accepts(EXE, "*/*")).toBe(true);
		});

		it("says accept in words, once for each type", () => {
			const words = { image: "Bilder", video: "Videos", audio: "Audio" } as FileUploadLabels;
			expect(acceptText(".pdf,application/pdf, image/*", words, "de")).toBe("PDF und Bilder");
			expect(acceptText("image/svg+xml,text/plain,.tar.gz", words, "en")).toBe(
				"SVG, TXT, and TAR.GZ",
			);
			expect(acceptText("application/vnd.ms-excel", words, "en")).toBe("application/vnd.ms-excel");
		});

		it("never writes a refused size the same as its limit", () => {
			expect(sizeText(0, "en")).toBe("0 bytes");
			expect(sizeText(1, "en")).toBe("1 byte");
			expect(sizeText(999_960, "en")).toBe("1 MB");
			expect(sizeText(4_200_000, "de")).toBe("4,2 MB");
			for (const limit of [999, 1000, 999_999, 1_000_000, 5_242_880, 5_260_000]) {
				expect(sizeText(limit + 1, "en", "ceil")).not.toBe(sizeText(limit, "en", "floor"));
			}
		});
	});
});
