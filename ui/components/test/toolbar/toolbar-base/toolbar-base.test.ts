import {
	allowConsole,
	capturedConsole,
	describeTargets,
	it,
	mount,
	mountScenario,
} from "@unframework.dev/testing";
import type { View } from "@unframework.dev/testing";
import { expect, vi } from "vitest";
import { page, userEvent } from "vitest/browser";

import {
	connectToolbar,
	disconnectToolbar,
	unsupported,
} from "../../../src/components/toolbar/tools";
import {
	act,
	at,
	barOf,
	focusOn,
	hide,
	press,
	pressEach,
	ready,
	tabBack,
	useToolbarPage,
} from "../page";
import ToolbarBaseCase from "./ToolbarBaseCase.uf.tsx";

const interactive = { requires: ["interactivity"] } as const;

useToolbarPage();

const named = (view: View, name: string) =>
	[...view.container.querySelectorAll<HTMLElement>("#base-tools :is(a, button)")].find(
		(element) => element.textContent.trim() === name,
	)!;
const warnings = (text: string) =>
	capturedConsole().filter(({ message }) => message.includes(text));

/** Adds plain HTML tools at the end of the bar. */
const add = (view: View, html: string) => barOf(view).insertAdjacentHTML("beforeend", html);
const radio = (name: string, attributes: string) =>
	`<input type="radio" aria-label="${name}" ${attributes}>`;
/** The ways a page closes the panel around a bar. Only some of them change a tool's size. */
const CLOSINGS: Record<string, (panel: HTMLElement, isClosed: boolean) => void> = {
	hidden: (panel, isClosed) => {
		panel.hidden = isClosed;
	},
	"display: none": (panel, isClosed) => {
		panel.style.display = isClosed ? "none" : "";
	},
	"visibility: hidden": (panel, isClosed) => {
		panel.style.visibility = isClosed ? "hidden" : "";
	},
	"content-visibility: hidden": (panel, isClosed) => {
		panel.style.contentVisibility = isClosed ? "hidden" : "";
	},
	inert: (panel, isClosed) => {
		panel.inert = isClosed;
	},
	"aria-hidden": (panel, isClosed) => {
		panel.ariaHidden = isClosed ? "true" : null;
	},
};
/** Long enough for the toolbar to take in a change of size. */
const settled = () =>
	new Promise<void>((resolve) => {
		requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(resolve)));
	});

describeTargets("toolbar/toolbar-base", () => {
	it("renders the same on every target once its keys work", interactive, async () => {
		for (const scenario of ["default", "named", "vertical"]) {
			const view = await mountScenario(ToolbarBaseCase, scenario);
			await ready(view);
			await view.expectParity(scenario);
			await view.unmount();
		}
	});

	it("toolbar/named: takes its name from label, or from visible text", async () => {
		const view = await mountScenario(ToolbarBaseCase, "default");
		expect(barOf(view).getAttribute("aria-label")).toBe("Tools");
		expect(barOf(view).hasAttribute("aria-labelledby")).toBe(false);
		await view.unmount();

		const other = await mountScenario(ToolbarBaseCase, "named");
		expect(barOf(other).hasAttribute("aria-label")).toBe(false);
		expect(barOf(other).getAttribute("aria-labelledby")).toBe("base-name");
	});

	it(
		"toolbar/role: is a toolbar once its keys work, and says when it's a column",
		interactive,
		async () => {
			const view = await mountScenario(ToolbarBaseCase, "default");
			await ready(view);
			await expect.element(page.getByRole("toolbar", { name: "Tools" })).toBeVisible();
			expect(barOf(view).hasAttribute("aria-orientation")).toBe(false);
			await view.unmount();

			const column = await mountScenario(ToolbarBaseCase, "vertical");
			await ready(column);
			expect(barOf(column).getAttribute("aria-orientation")).toBe("vertical");
		},
	);

	it("toolbar/attributes: every attribute lands on the element", async () => {
		const view = await mountScenario(ToolbarBaseCase, "default");
		const root = barOf(view);
		expect(root.id).toBe("base-tools");
		expect(root.classList.contains("mine")).toBe(true);
		expect(root.getAttribute("lang")).toBe("en");
		expect(root.getAttribute("aria-controls")).toBe("base-editor");
	});

	it("toolbar/data-attributes: says which way it runs, and marks its separators", async () => {
		for (const [scenario, orientation] of [
			["default", "horizontal"],
			["vertical", "vertical"],
		] as const) {
			const view = await mountScenario(ToolbarBaseCase, scenario);
			expect(barOf(view).dataset["orientation"]).toBe(orientation);
			const separator = barOf(view).querySelector('[role="separator"]') as HTMLElement;
			expect(separator.dataset["slot"]).toBe("separator");
			await view.unmount();
		}
	});

	// The server's markup is held to `__expected__/ssr.*.html`, on every target.
	it("toolbar/deterministic-dom: the same props render the same markup", async () => {
		const markup: Array<string> = [];
		for (let time = 0; time < 2; time += 1) {
			const view = await mountScenario(ToolbarBaseCase, "default");
			if (view.target !== "astro") {
				await ready(view);
			}
			markup.push(barOf(view).outerHTML);
			await view.unmount();
		}
		expect(markup[0]).toBe(markup[1]);
	});

	it(
		"toolbar/plain-tools: any button or link is a tool as it is, and gets its own tabindex back",
		interactive,
		async () => {
			const view = await mountScenario(ToolbarBaseCase, "default");
			const root = await ready(view);
			focusOn(view, "before");
			// A link with no `href`, and a button that left the tab order, are no tools.
			expect(await press("Tab")).toBe("Cut");
			expect(await pressEach("ArrowRight", 4)).toEqual(["Help", "Print", "Copy", "Cut"]);
			expect(named(view, "Not a link").hasAttribute("tabindex")).toBe(false);

			const tools = ["Cut", "Help", "Print", "Clear", "Copy"].map((name) => named(view, name));
			const own = () => tools.map((tool) => tool.getAttribute("tabindex"));
			disconnectToolbar(root);
			expect(own()).toEqual([null, null, "0", "-1", null]);
			expect(await press("ArrowRight")).toBe("Cut");
			// Connected twice, it still moves one tool at a time.
			connectToolbar(root);
			connectToolbar(root);
			expect(await press("ArrowRight")).toBe("Help");

			// Taken away with focus in it, it leaves the element's tools as it found them.
			act(view, "there");
			await expect.poll(() => root.isConnected).toBe(false);
			expect(own()).toEqual([null, null, "0", "-1", null]);
		},
	);

	it(
		"toolbar/no-trap: an Input and a Slider keep their keys and their own tab stop",
		interactive,
		async () => {
			allowConsole(/doesn't support/, "the case holds two controls that belong beside the bar");
			const view = await mount(ToolbarBaseCase, { props: { scenario: "unsupported" } });
			await ready(view);
			const field = view.container.querySelector<HTMLInputElement>("#base-zoom")!;
			const slider = view.container.querySelector<HTMLInputElement>('input[type="range"]')!;
			focusOn(view, "before");
			expect(await press("Tab")).toBe("Cut");
			// The arrows pass both by.
			expect(await pressEach("ArrowRight", 2)).toEqual(["Help", "Print"]);
			await press("Home");

			await press("Tab");
			expect(document.activeElement).toBe(field);
			field.setSelectionRange(3, 3);
			await press("ArrowLeft");
			expect(field.selectionStart).toBe(2);
			await press("Home");
			expect(field.selectionStart).toBe(0);
			expect(document.activeElement).toBe(field);

			await press("Tab");
			expect(document.activeElement).toBe(slider);
			await press("ArrowRight");
			await expect.poll(() => slider.value).toBe("51");
			expect(document.activeElement).toBe(slider);
			expect(await press("Tab")).toBe("After");
		},
	);

	it(
		"toolbar/return-focus: a bar that's hidden as a whole comes back with its last tool",
		interactive,
		async () => {
			const view = await mountScenario(ToolbarBaseCase, "default");
			await ready(view);
			focusOn(view, "before");
			await press("Tab");
			await press("ArrowRight");
			expect(at()).toBe("Help");
			await tabBack();
			const drawn = () => barOf(view).checkVisibility();
			hide(view, "panel");
			await expect.poll(drawn).toBe(false);
			// A tool that isn't the last one used goes meanwhile.
			act(view, "print");
			await expect.poll(() => named(view, "Print")).toBeUndefined();
			hide(view, "panel", false);
			await expect.poll(drawn).toBe(true);
			expect(await press("Tab")).toBe("Help");
			expect(await press("ArrowRight")).toBe("Copy");
			expect(await press("Tab")).toBe("After");

			// Hidden by a style alone, with focus in it.
			await tabBack();
			expect(at()).toBe("Copy");
			barOf(view).style.display = "none";
			await expect.poll(drawn).toBe(false);
			await expect.poll(at).toBe("nothing");
			barOf(view).style.display = "";
			focusOn(view, "before");
			expect(await press("Tab")).toBe("Copy");
			expect(await press("Tab")).toBe("After");
		},
	);

	it(
		"toolbar/one-tab-stop: the stop moves on when only a style hides its tool, with focus elsewhere",
		interactive,
		async () => {
			const view = await mountScenario(ToolbarBaseCase, "default");
			await ready(view);
			focusOn(view, "before");
			expect(named(view, "Cut").tabIndex).toBe(0);
			named(view, "Cut").style.display = "none";
			await expect.poll(() => named(view, "Help").tabIndex).toBe(0);
			expect(await press("Tab")).toBe("Help");
		},
	);

	it(
		"toolbar/keeps-focus: leaves focus where the page moved it as the tool went",
		interactive,
		async () => {
			const view = await mountScenario(ToolbarBaseCase, "default");
			await ready(view);
			focusOn(view, "before");
			await press("Tab");
			expect(await press("End")).toBe("Copy");
			named(view, "Copy").remove();
			focusOn(view, "after");
			await expect.poll(() => named(view, "Print").tabIndex).toBe(0);
			expect(at()).toBe("After");
		},
	);

	it(
		"toolbar/before-script: a tool that has focus before the script runs keeps it, and the stop",
		interactive,
		async () => {
			const view = await mountScenario(ToolbarBaseCase, "default");
			const root = await ready(view);
			disconnectToolbar(root);
			named(view, "Help").focus();
			connectToolbar(root);
			expect(at()).toBe("Help");
			expect(named(view, "Help").tabIndex).toBe(0);
			expect(named(view, "Cut").tabIndex).toBe(-1);
			expect(await press("Tab")).toBe("After");
			expect(await tabBack()).toBe("Help");
		},
	);

	it(
		"toolbar/plain-tools: a tool that leaves the tab order right before a key is passed by",
		interactive,
		async () => {
			const view = await mountScenario(ToolbarBaseCase, "default");
			await ready(view);
			focusOn(view, "before");
			await press("Tab");
			named(view, "Copy").setAttribute("tabindex", "-1");
			// In the same task, so the toolbar hears the key first and the change after.
			const key = new KeyboardEvent("keydown", { key: "End", code: "End", bubbles: true });
			named(view, "Cut").dispatchEvent(key);
			expect(at()).toBe("Print");
		},
	);

	it(
		"toolbar/tools-keep-their-keys: a key that's part of composing text isn't the toolbar's",
		interactive,
		async () => {
			const view = await mountScenario(ToolbarBaseCase, "default");
			await ready(view);
			focusOn(view, "before");
			await press("Tab");
			const init = { key: "ArrowRight", code: "ArrowRight", bubbles: true, cancelable: true };
			const composing = new KeyboardEvent("keydown", { ...init, isComposing: true });
			named(view, "Cut").dispatchEvent(composing);
			expect(composing.defaultPrevented).toBe(false);
			expect(at()).toBe("Cut");
		},
	);

	for (const [way, close] of Object.entries(CLOSINGS)) {
		it(
			`toolbar/one-tab-stop: Tab reaches a bar whose tools changed while its panel was closed with ${way}`,
			interactive,
			async () => {
				const view = await mountScenario(ToolbarBaseCase, "default");
				await ready(view);
				const panel = view.container.querySelector<HTMLElement>('[data-test="panel"]')!;
				const copy = named(view, "Copy") as HTMLButtonElement;
				const turnsOff: Array<(isOff: boolean) => void> = [
					(isOff) => {
						copy.disabled = isOff;
					},
					(isOff) => {
						copy.hidden = isOff;
					},
					(isOff) => {
						copy.style.display = isOff ? "none" : "";
					},
				];
				for (const turnOff of turnsOff) {
					focusOn(view, "before");
					await press("Tab");
					expect(await press("End")).toBe("Copy");
					focusOn(view, "after");
					close(panel, true);
					await settled();
					turnOff(true);
					await settled();
					close(panel, false);
					await settled();
					// Before any key, since a phone's button for the next field presses no `Tab`.
					expect(named(view, "Print").tabIndex).toBe(0);
					expect(await tabBack()).toBe("Print");
					expect(await press("Tab")).toBe("After");
					// Back on, it's a tool again, and the last one used while nothing happens to it.
					turnOff(false);
					await settled();
					await tabBack();
					expect(await press("End")).toBe("Copy");
					focusOn(view, "before");
					close(panel, true);
					await settled();
					// Another tool goes, and the last one used stays.
					named(view, "Help").hidden = true;
					await settled();
					close(panel, false);
					await settled();
					expect(await press("Tab")).toBe("Copy");
					named(view, "Help").hidden = false;
					await settled();
				}
			},
		);
	}

	it(
		"toolbar/one-tab-stop: a tool that `visibility` hides in a closed panel isn't the stop",
		interactive,
		async () => {
			const view = await mountScenario(ToolbarBaseCase, "default");
			await ready(view);
			hide(view, "panel");
			await settled();
			named(view, "Cut").style.visibility = "hidden";
			// An attribute the toolbar watches, since a style alone changes no size here.
			named(view, "Copy").hidden = true;
			await settled();
			expect(named(view, "Help").tabIndex).toBe(0);
			hide(view, "panel", false);
			focusOn(view, "before");
			expect(await press("Tab")).toBe("Help");

			// `hidden` counts there too, even where a style still draws the tool.
			focusOn(view, "before");
			hide(view, "panel");
			await settled();
			named(view, "Help").style.display = "inline-flex";
			named(view, "Help").hidden = true;
			await settled();
			expect(named(view, "Print").tabIndex).toBe(0);
		},
	);

	it(
		"toolbar/plain-tools: every kind of native control that needs no arrow keys is a tool",
		interactive,
		async () => {
			const view = await mountScenario(ToolbarBaseCase, "default");
			await ready(view);
			const kinds = ["checkbox", "button", "submit", "reset"];
			add(
				view,
				kinds.map((type) => `<input type="${type}" aria-label="${type}">`).join("") +
					'<select aria-label="select"><option>A</option><option>B</option></select>',
			);
			await settled();
			focusOn(view, "before");
			await press("Tab");
			expect(await press("End")).toBe("select");
			expect(await pressEach("ArrowLeft", 5)).toEqual([...[...kinds].reverse(), "Copy"]);
			expect(barOf(view).querySelector("select")!.value).toBe("A");
		},
	);

	it(
		"toolbar/tools-keep-their-keys: a tool whose menu or list is open has the arrow keys",
		interactive,
		async () => {
			const view = await mountScenario(ToolbarBaseCase, "default");
			await ready(view);
			for (const opens of ['role="combobox"', 'aria-haspopup="menu"', 'aria-haspopup="listbox"']) {
				add(view, `<button aria-expanded="true" ${opens}>Opens</button>`);
				await settled();
				const tool = barOf(view).lastElementChild!;
				focusOn(view, "before");
				await press("Tab");
				expect(await press("End")).toBe("Opens");
				expect(await press("ArrowLeft"), opens).toBe("Opens");
				tool.setAttribute("aria-expanded", "false");
				expect(await press("ArrowLeft"), opens).toBe("Copy");
				tool.remove();
			}
		},
	);

	it(
		"toolbar/one-tab-stop: Tab reaches the bar whatever hid its last tool, and comes back in reach after",
		interactive,
		async () => {
			const view = await mountScenario(ToolbarBaseCase, "default");
			await ready(view);
			// Rules in a stylesheet change no attribute and no size, so nothing tells the toolbar.
			const rules = document.createElement("style");
			document.head.append(rules);
			try {
				focusOn(view, "before");
				await press("Tab");
				expect(await press("End")).toBe("Copy");
				named(view, "Copy").id = "faded";
				focusOn(view, "after");
				// An editor beside the bar can keep its key presses to itself.
				document.activeElement!.addEventListener("keydown", (event) => event.stopPropagation());
				rules.textContent = "#faded { visibility: hidden; }";
				expect(await tabBack()).toBe("Print");
				expect(await press("Tab")).toBe("After");

				// The same in a closed panel, where the tool can't be told from the panel.
				rules.textContent = "";
				await tabBack();
				expect(await press("End")).toBe("Copy");
				focusOn(view, "after");
				rules.textContent = '[data-test="panel"] { visibility: hidden; }';
				await settled();
				rules.textContent += "#faded { visibility: hidden; }";
				named(view, "Help").hidden = true;
				await settled();
				rules.textContent = "#faded { visibility: hidden; }";
				expect(await tabBack()).toBe("Print");
				expect(await press("Tab")).toBe("After");
			} finally {
				rules.remove();
			}
		},
	);

	it("toolbar/arrow-keys: works with `display: contents` on the bar", interactive, async () => {
		const view = await mountScenario(ToolbarBaseCase, "default");
		await ready(view);
		barOf(view).style.display = "contents";
		focusOn(view, "before");
		expect(await press("Tab")).toBe("Cut");
		expect(await pressEach("ArrowRight", 2)).toEqual(["Help", "Print"]);
		expect(await press("Tab")).toBe("After");
		expect(await tabBack()).toBe("Print");
	});

	it(
		"toolbar/arrow-keys: passes by a tool that's inert or hidden from screen readers",
		interactive,
		async () => {
			const view = await mountScenario(ToolbarBaseCase, "default");
			await ready(view);
			add(
				view,
				'<button aria-hidden="true">A</button><span aria-hidden="true"><button>B</button></span>' +
					"<button inert>C</button><span inert><button>D</button></span><button>Last</button>",
			);
			await settled();
			focusOn(view, "before");
			await press("Tab");
			expect(await press("End")).toBe("Last");
			expect(await press("ArrowLeft")).toBe("Copy");
			expect(await press("ArrowRight")).toBe("Last");
		},
	);

	it(
		"toolbar/arrow-keys: the other two arrows stay in a radio's own group",
		interactive,
		async () => {
			const view = await mountScenario(ToolbarBaseCase, "default");
			await ready(view);
			add(
				view,
				radio("One", 'name="size" form="first"') +
					radio("Elsewhere", 'name="size" form="second"') +
					radio("Weight", 'name="weight" form="first"') +
					radio("Two", 'name="size" form="first"') +
					radio("Alone", "") +
					radio("Alone too", ""),
			);
			view.container.insertAdjacentHTML(
				"beforeend",
				'<form id="first"></form><form id="second"></form>',
			);
			await settled();
			focusOn(view, "before");
			await press("Tab");
			await press("End");
			expect(at()).toBe("Alone too");
			expect(await press("ArrowDown")).toBe("Alone too");
			expect(await pressEach("ArrowLeft", 5)).toEqual([
				"Alone",
				"Two",
				"Weight",
				"Elsewhere",
				"One",
			]);
			expect(await pressEach("ArrowDown", 2)).toEqual(["Two", "One"]);
			expect(await press("ArrowUp")).toBe("Two");
		},
	);

	it(
		"toolbar/return-focus: comes back to the radio that's on after focus went to nothing",
		interactive,
		async () => {
			const view = await mountScenario(ToolbarBaseCase, "default");
			await ready(view);
			add(view, radio("On", 'name="align" checked') + radio("Off", 'name="align"'));
			await settled();
			focusOn(view, "before");
			await press("Tab");
			expect(await press("End")).toBe("Off");
			(document.activeElement as HTMLElement).blur();
			await settled();
			focusOn(view, "before");
			expect(await press("Tab")).toBe("On");
			expect(await press("Tab")).toBe("After");
		},
	);

	it(
		"toolbar/tools-keep-their-keys: a key with Control, Alt or Command isn't the toolbar's",
		interactive,
		async () => {
			const view = await mountScenario(ToolbarBaseCase, "default");
			await ready(view);
			focusOn(view, "before");
			await press("Tab");
			for (const modifier of ["ctrlKey", "altKey", "metaKey"]) {
				const init = { key: "ArrowRight", code: "ArrowRight", bubbles: true, cancelable: true };
				const event = new KeyboardEvent("keydown", { ...init, [modifier]: true });
				named(view, "Cut").dispatchEvent(event);
				expect(event.defaultPrevented, modifier).toBe(false);
				expect(at(), modifier).toBe("Cut");
			}
		},
	);

	it(
		"toolbar/one-tab-stop: goes out from a radio whose group has a disabled one that's on",
		interactive,
		async () => {
			const view = await mountScenario(ToolbarBaseCase, "default");
			await ready(view);
			add(view, radio("On", 'name="align" checked disabled') + radio("Off", 'name="align"'));
			await settled();
			focusOn(view, "before");
			await press("Tab");
			expect(await press("End")).toBe("Off");
			expect(await tabBack()).toBe("Before");
		},
	);

	it(
		"toolbar/return-focus: comes back to the radio that's on after the focused one went",
		interactive,
		async () => {
			const view = await mountScenario(ToolbarBaseCase, "default");
			await ready(view);
			const align = 'name="align"';
			add(view, radio("On", `${align} checked`) + radio("Between", align) + radio("Off", align));
			await settled();
			focusOn(view, "before");
			await press("Tab");
			expect(await press("End")).toBe("Off");
			document.activeElement!.remove();
			focusOn(view, "after");
			await settled();
			expect(at()).toBe("After");
			expect(await tabBack()).toBe("On");
		},
	);

	it(
		"toolbar/plain-tools: what a tool opens holds no tools, even while it's open",
		interactive,
		async () => {
			const view = await mountScenario(ToolbarBaseCase, "default");
			await ready(view);
			add(view, '<div popover="manual"><button>In the layer</button></div>');
			barOf(view).querySelector<HTMLElement>("[popover]")!.showPopover();
			await settled();
			focusOn(view, "before");
			await press("Tab");
			expect(await press("End")).toBe("Copy");
			expect(barOf(view).querySelector("[popover] button")!.hasAttribute("tabindex")).toBe(false);
		},
	);

	it(
		"toolbar/held-keys: a key that's let go is forgotten, so the next one to come up is the tool's",
		interactive,
		async () => {
			const view = await mountScenario(ToolbarBaseCase, "default");
			await ready(view);
			/** Lets `Enter` go on what has focus, as after a press that began outside the bar. */
			const isTaken = () => {
				const init = { key: "Enter", code: "Enter", bubbles: true, cancelable: true };
				return !document.activeElement!.dispatchEvent(new KeyboardEvent("keyup", init));
			};
			focusOn(view, "before");
			await press("Tab");
			await press("Enter");
			named(view, "Cut").hidden = true;
			await expect.poll(at).toBe("Help");
			expect(isTaken()).toBe(false);

			// Still down as focus moves: its own release is taken, and the one after isn't.
			await userEvent.keyboard("{End}{Enter>}");
			named(view, "Copy").hidden = true;
			await expect.poll(at).toBe("Print");
			let releases = 0;
			named(view, "Print").addEventListener("keyup", () => {
				releases += 1;
			});
			await userEvent.keyboard("{/Enter}");
			expect(releases).toBe(0);
			expect(isTaken()).toBe(false);
		},
	);

	it(
		"toolbar/tools-keep-their-keys: a tool hears only the keys the toolbar leaves it",
		interactive,
		async () => {
			const view = await mountScenario(ToolbarBaseCase, "default");
			await ready(view);
			const heard: Array<string> = [];
			named(view, "Cut").addEventListener("keydown", ({ key }) => heard.push(key));
			focusOn(view, "before");
			await press("Tab");
			await press("ArrowDown");
			await press("ArrowRight");
			expect(at()).toBe("Help");
			expect(heard).toEqual(["ArrowDown"]);
		},
	);

	it(
		"toolbar/moving-changes-nothing: Enter on the radio that's on presses nothing",
		interactive,
		async () => {
			const view = await mountScenario(ToolbarBaseCase, "default");
			await ready(view);
			add(view, radio("On", 'name="align" checked'));
			let clicks = 0;
			barOf(view).lastElementChild!.addEventListener("click", () => {
				clicks += 1;
			});
			await settled();
			focusOn(view, "before");
			await press("Tab");
			expect(await press("End")).toBe("On");
			await press("Enter");
			expect(clicks).toBe(0);
		},
	);

	it(
		"toolbar/return-focus: a tool that's clicked without focus, as in Safari, is the last one used",
		interactive,
		async () => {
			const view = await mountScenario(ToolbarBaseCase, "default");
			await ready(view);
			named(view, "Copy").click();
			expect(named(view, "Copy").tabIndex).toBe(0);
			expect(named(view, "Cut").tabIndex).toBe(-1);
		},
	);

	it(
		"toolbar/one-tab-stop: hears each attribute that makes a tool or takes one away",
		interactive,
		async () => {
			const view = await mountScenario(ToolbarBaseCase, "default");
			await ready(view);
			const cut = named(view, "Cut");
			const stop = (name: string) => expect.poll(() => named(view, name).tabIndex).toBe(0);
			await stop("Cut");
			for (const [attribute, value] of [
				["aria-hidden", "true"],
				["inert", ""],
				["disabled", ""],
				["hidden", ""],
			] as const) {
				cut.click();
				cut.setAttribute(attribute, value);
				await stop("Help");
				cut.removeAttribute(attribute);
				await expect.poll(() => cut.getAttribute("tabindex")).toBe("-1");
				cut.click();
				await stop("Cut");
			}
			named(view, "Help").focus();
			focusOn(view, "after");
			await stop("Help");
			named(view, "Help").removeAttribute("href");
			await stop("Print");

			add(view, '<input type="text" value="Turns into a button">');
			const input = barOf(view).lastElementChild!;
			await settled();
			expect(input.hasAttribute("tabindex")).toBe(false);
			input.setAttribute("type", "button");
			await expect.poll(() => input.getAttribute("tabindex")).toBe("-1");
			input.setAttribute("tabindex", "-1");
		},
	);

	it(
		"toolbar/plain-tools: writes nothing once it's taken away, whatever was on its way",
		interactive,
		async () => {
			const view = await mountScenario(ToolbarBaseCase, "default");
			const root = await ready(view);
			const cut = named(view, "Cut");
			cut.focus();
			cut.blur();
			disconnectToolbar(root);
			await settled();
			expect(cut.hasAttribute("tabindex")).toBe(false);
			cut.style.display = "none";
			named(view, "Copy").hidden = true;
			await settled();
			expect(named(view, "Help").hasAttribute("tabindex")).toBe(false);
		},
	);

	it("toolbar/plain-tools: stops watching a tool that went", interactive, async () => {
		const view = await mountScenario(ToolbarBaseCase, "default");
		await ready(view);
		const unobserve = vi.spyOn(ResizeObserver.prototype, "unobserve");
		add(view, "<button>Goes</button>");
		const tool = barOf(view).lastElementChild!;
		await settled();
		tool.remove();
		await settled();
		expect(unobserve).toHaveBeenCalledWith(tool);
		unobserve.mockRestore();
	});

	it("toolbar/arrow-keys: passes by a tool that only a style hides", interactive, async () => {
		const view = await mountScenario(ToolbarBaseCase, "default");
		await ready(view);
		const copy = named(view, "Copy");
		focusOn(view, "before");
		await press("Tab");
		copy.style.visibility = "hidden";
		expect(await press("End")).toBe("Print");
		copy.style.visibility = "";
		expect(await press("End")).toBe("Copy");
		await press("Home");
		copy.style.display = "inline-flex";
		copy.hidden = true;
		expect(await press("End")).toBe("Print");
	});

	it(
		"toolbar/one-tab-stop: a radio group's stop follows focus out of the bar, not out of the window",
		interactive,
		async () => {
			const view = await mountScenario(ToolbarBaseCase, "default");
			await ready(view);
			add(view, radio("On", 'name="align" checked') + radio("Off", 'name="align"'));
			await settled();
			focusOn(view, "before");
			await press("Tab");
			expect(await press("End")).toBe("Off");
			const on = barOf(view).querySelector<HTMLInputElement>("input:checked")!;
			expect(on.tabIndex).toBe(-1);
			// Another window takes focus: the event comes, and the radio is still the active element.
			document.activeElement!.dispatchEvent(new FocusEvent("focusout", { bubbles: true }));
			await settled();
			expect(on.tabIndex).toBe(-1);
			// At once, so a script that moves focus out and back in lands on the radio that's on.
			focusOn(view, "after");
			expect(on.tabIndex).toBe(0);
		},
	);

	it(
		"toolbar/keeps-focus: hands focus on once, and never after people left the page",
		interactive,
		async () => {
			const view = await mountScenario(ToolbarBaseCase, "default");
			await ready(view);
			// Some browsers send no event as an element with focus is removed.
			const mute = (event: Event) => event.stopImmediatePropagation();
			window.addEventListener("focusout", mute, true);
			focusOn(view, "before");
			await press("Tab");
			expect(await press("End")).toBe("Copy");
			named(view, "Copy").remove();
			focusOn(view, "after");
			await settled();
			(document.activeElement as HTMLElement).blur();
			named(view, "Help").hidden = true;
			await settled();
			window.removeEventListener("focusout", mute, true);
			expect(at()).toBe("nothing");
		},
	);

	it("toolbar/dev-warnings: knows which controls don't belong in it", () => {
		const root = document.createElement("div");
		const count = (html: string) => {
			root.innerHTML = html;
			return unsupported(root).length;
		};
		for (const html of [
			"<textarea></textarea>",
			"<p contenteditable></p>",
			'<p contenteditable="plaintext-only"></p>',
			'<p role="slider"></p>',
			'<p role="spinbutton"></p>',
			"<input>",
			'<input type="text">',
			'<input type="range">',
		]) {
			expect(count(html), html).toBe(1);
		}
		for (const html of [
			"<button></button><a href='#'></a><select></select>",
			'<p contenteditable="false"></p>',
			...["radio", "checkbox", "button", "submit", "reset", "hidden"].map(
				(type) => `<input type="${type}">`,
			),
			// What a tool opens can hold anything.
			"<div popover><input></div>",
			"<dialog><input></dialog>",
			'<div role="menu"><input></div>',
			'<div role="listbox"><input></div>',
			'<div role="dialog"><input></div>',
		]) {
			expect(count(html), html).toBe(0);
		}
	});

	it("toolbar/dev-warnings: warns when it has no name", interactive, async () => {
		allowConsole(/has no name/, "the case gives it none");
		await mount(ToolbarBaseCase, { props: { scenario: "nameless" } });
		await expect.poll(() => warnings("[IToolbar] has no name")).toHaveLength(1);
	});

	it("toolbar/dev-warnings: warns about each control it doesn't support", interactive, async () => {
		allowConsole(/doesn't support/, "the case holds two controls that belong beside the bar");
		await mount(ToolbarBaseCase, { props: { scenario: "unsupported" } });
		await expect
			.poll(() => warnings("[IToolbar] holds a control it doesn't support"))
			.toHaveLength(2);
	});
});
