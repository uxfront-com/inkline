import {
	allowConsole,
	capturedConsole,
	describeTargets,
	it,
	mount as mountCase,
	mountScenario,
} from "@unframework.dev/testing";
import { afterAll, afterEach, beforeAll, beforeEach, expect } from "vitest";
import { page, userEvent } from "vitest/browser";

import { at, drag, emulate, press as pressAt } from "../../slider/pointer";
import ColorPickerCase from "./ColorPickerCase.uf.tsx";
import type { ColorPickerCaseProps } from "./ColorPickerCase.uf.tsx";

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

// Whether a browser has one depends on its platform, so each test that needs one brings its own.
const ownEyeDropper = Object.getOwnPropertyDescriptor(window, "EyeDropper");
const removeEyeDropper = () => Reflect.deleteProperty(window, "EyeDropper");
beforeEach(() => {
	removeEyeDropper();
});
afterEach(async () => {
	await emulate();
	document
		.querySelectorAll("[data-inkline-announcer]")
		.forEach((region) => region.replaceChildren());
});
afterAll(() => {
	if (ownEyeDropper) {
		Object.defineProperty(window, "EyeDropper", ownEyeDropper);
	}
});
function giveEyeDropper(open: () => Promise<{ sRGBHex: string }>) {
	Object.defineProperty(window, "EyeDropper", {
		configurable: true,
		value: class {
			open = open;
		},
	});
}

const BLUE = "#3b82f6";
const EXAMPLE = "For example, #3b82f6";
const NOT_A_COLOR = "Enter a color like #3b82f6";
const NO_OPACITY = "Enter a color with no opacity, like #3b82f6";
const SWATCHES = [
	{ value: "#16a34a", label: "Leaf" },
	{ value: "#ea580c", label: "Clay" },
];

/** Two frames, enough for anything that was going to happen to have happened. */
const frames = () =>
	new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
/** After a reset, whose timeouts come after the frames that are already waiting. */
const settled = async () => {
	await new Promise((resolve) => setTimeout(resolve, 20));
	await frames();
};

async function mount(props: ColorPickerCaseProps = {}) {
	const view = await mountCase(ColorPickerCase, { props });
	await frames();
	return view;
}

const find = <T extends HTMLElement = HTMLElement>(selector: string) =>
	document.querySelector<T>(selector)!;
const field = () => find<HTMLInputElement>("#color");
const form = () => find<HTMLFormElement>("#form");
const line = () => find("#color-message");
const message = () => line().textContent.trim();
const root = () => line().parentElement!;
const button = () => find<HTMLButtonElement>('button[data-slot="toggle"]');
const popup = () => find("#color-popup");
const isOpen = () => popup().matches(":popover-open");
const square = () => find('[data-slot="square"]');
type Channel = "saturation" | "brightness" | "hue" | "opacity";
const slider = (channel: Channel) => find<HTMLInputElement>(`#color-${channel}`);
const said = (channel: Channel) => slider(channel).getAttribute("aria-valuetext");
const swatch = (label: string) =>
	find<HTMLButtonElement>(`[data-slot="swatch"][aria-label="${label}"]`);
const eyedropper = () => document.querySelector<HTMLElement>('[data-slot="eyedropper"]');
const isMarked = () => field().getAttribute("aria-invalid") === "true";
const output = (id: string) => find(`#${id}`).textContent.trim();
const value = () => output("value");
/** Each change the page heard of, and each `commit`, in order. */
const changes = () => output("values");
const commits = () => output("commits");
const sent = () => (new FormData(form()).getAll("color") as Array<string>).join(" ");
const announced = () => find("[data-inkline-announcer]").textContent;

const press = async (element: Element, x = 0.5, y = 0.5) => {
	await pressAt(at(element, x, y));
	await frames();
};
const app = async (id: string) => {
	await userEvent.click(find(`#${id}`));
	await frames();
};
async function keys(text: string) {
	await userEvent.keyboard(text);
	await frames();
}
/** Selects what's in the field and types over it, with real keys, and stays there. */
async function retype(text: string) {
	field().focus();
	field().select();
	await keys(text ? text.replaceAll(/[{[]/g, "$&$&") : "{Backspace}");
}
/** Types a color in place of the one there, and leaves. */
async function enter(text: string) {
	await retype(text);
	await keys("{Tab}");
}
/** Copies the text somewhere else on the page, and pastes it over the one in the field. */
async function paste(text: string) {
	const source = find<HTMLTextAreaElement>("#clipboard");
	source.value = text;
	source.focus();
	source.select();
	await userEvent.copy();
	field().focus();
	field().select();
	await userEvent.paste();
	await keys("{Tab}");
}
async function open() {
	button().focus();
	await keys("{Enter}");
	await expect.poll(isOpen).toBe(true);
	await expect.poll(() => popup().contains(document.activeElement)).toBe(true);
	await frames();
}

/** The server's field as a script finds it, with what people entered while it loaded. */
async function mountOver(
	early: string,
	props: ColorPickerCaseProps,
	type: "color" | "text" = "color",
) {
	const input = document.createElement("input");
	input.type = type;
	if (type === "text") {
		input.pattern = "#[0-9a-fA-F]{6}";
	}
	input.id = "color";
	input.dataset["slot"] = "control";
	input.value = early;
	document.body.prepend(input);
	// Headless, since a label would point at the first of two fields with one id.
	await mountCase(ColorPickerCase, { props: { scenario: "headless", ...props } });
	input.remove();
	await frames();
}

describeTargets("color-picker/color-picker", () => {
	for (const scenario of [
		"color",
		"empty",
		"alpha",
		"inline",
		"headless",
		"field",
		"custom",
		"german",
		"readonly",
		"disabled",
	] as const) {
		it(
			`color-picker/deterministic-dom: renders ${scenario} the same on every target that runs in the page`,
			interactive,
			async () => {
				const view = await mountScenario(ColorPickerCase, scenario);
				await frames();
				await view.expectParity(scenario);
				await expect(view.container).toHaveNoAxeViolations();
			},
		);
	}

	it("color-picker/deterministic-dom: picking replaces no input", interactive, async () => {
		await mount({ start: BLUE, inline: true, alpha: true, swatches: SWATCHES });
		const before = [...document.querySelectorAll("#form input")];
		await press(square(), 0.3, 0.3);
		await press(slider("hue"), 0.5, 0.3);
		await userEvent.click(swatch("Leaf"));
		await enter("#ff0000");
		expect([...document.querySelectorAll("#form input")]).toEqual(before);
	});

	// Typing.

	for (const scenario of ["default", "headless"] as const) {
		it(
			`color-picker/typing-works: takes a typed color, with no need for the panel, ${scenario}`,
			interactive,
			async () => {
				await mount({ scenario });
				await enter(BLUE);
				expect([value(), field().value, message(), sent()]).toEqual([
					BLUE,
					BLUE,
					"vibrant blue",
					BLUE,
				]);
				expect(isOpen()).toBe(false);
			},
		);
	}

	for (const [how, put] of [
		["typed", enter],
		["pasted", paste],
	] as const) {
		it(`color-picker/formats: reads one color in every format, ${how}`, interactive, async () => {
			await mount();
			for (const text of [
				"#3b82f6",
				"3B82F6",
				"rgb(59, 130, 246)",
				"rgb(59 130 246)",
				"hsl(217.2, 91.2%, 59.8%)",
				"hsl(217.2deg 91.2% 59.8%)",
				"oklch(62.3% 0.188 259.8)",
			]) {
				await put(text);
				expect([field().value, value(), sent(), isMarked()], text).toEqual([
					BLUE,
					BLUE,
					BLUE,
					false,
				]);
				await enter("#000");
				expect(value(), text).toBe("#000000");
			}
		});

		it(`color-picker/formats: reads an opacity in every format, ${how}`, interactive, async () => {
			await mount({ alpha: true });
			for (const text of [
				"#3b82f680",
				"rgba(59, 130, 246, 0.5)",
				"rgb(59 130 246 / 50%)",
				"hsl(217.2 91.2% 59.8% / 0.5)",
				"oklch(62.3% 0.188 259.8 / 50%)",
			]) {
				await put(text);
				expect([field().value, value()], text).toEqual(["#3b82f680", "#3b82f680"]);
				await enter("#000");
			}
		});
	}

	it(
		"color-picker/formats: leaves out the characters nobody sees, which come along with a copied color",
		interactive,
		async () => {
			await mount();
			await paste("\u200E#3b82f6\u200B;  ");
			expect(value()).toBe(BLUE);
		},
	);

	it(
		"color-picker/shows-example: shows one under an empty field, and never as a placeholder",
		interactive,
		async () => {
			await mount();
			expect(message()).toBe(EXAMPLE);
			expect(field().hasAttribute("placeholder")).toBe(false);
		},
	);

	for (const [text, error] of [
		["#12", NOT_A_COLOR],
		["blue", NOT_A_COLOR],
		["rgb(1, 2)", NOT_A_COLOR],
		["#00000080", NO_OPACITY],
	] as const) {
		it(
			`color-picker/keeps-last-color: ${text} stays with its error, and the value stays the last color`,
			interactive,
			async () => {
				await mount({ start: "#16a34a" });
				await enter(text);
				expect([field().value, value(), changes(), commits()]).toEqual([text, "#16a34a", "", ""]);
				expect(message()).toBe(error);
			},
		);
	}

	it(
		"color-picker/error-text: says what's wrong, with an example that works",
		interactive,
		async () => {
			await mount();
			await enter("blueish");
			expect(message()).toBe(NOT_A_COLOR);
			await enter(message().split(" ").at(-1)!);
			expect([value(), isMarked()]).toEqual([BLUE, false]);
		},
	);

	it("color-picker/error-look: an error is in words, under the field", interactive, async () => {
		await mount();
		await enter("#12");
		expect(line().dataset["error"]).toBe("");
		expect(line().getBoundingClientRect().top).toBeGreaterThanOrEqual(
			field().getBoundingClientRect().bottom - 2,
		);
		expect(message()).toBe(NOT_A_COLOR);
	});

	it(
		"color-picker/refuses-lost-opacity: a color with opacity is an error without alpha",
		interactive,
		async () => {
			await mount({ start: BLUE });
			await enter("rgb(0 0 0 / 50%)");
			expect([value(), message()]).toEqual([BLUE, NO_OPACITY]);
			await enter("#ff0000ff");
			expect([value(), isMarked()]).toEqual(["#ff0000", false]);
		},
	);

	it(
		"color-picker/validate-late: shows an error once people leave, and takes it away once it's right",
		interactive,
		async () => {
			await mount({ start: BLUE });
			await retype("#12");
			expect([isMarked(), message()]).toEqual([false, "vibrant blue"]);
			await keys("{Tab}");
			expect([isMarked(), message()]).toEqual([true, NOT_A_COLOR]);
			// It's still wrong on the next key, so it still says so.
			field().focus();
			await keys("{End}g");
			expect(isMarked()).toBe(true);
			await retype("#ff0000");
			expect([isMarked(), message()]).toEqual([false, "vibrant blue"]);
			await keys("{Tab}");
			expect(message()).toBe("vibrant red");
			// The same text again fires no change, and it's as wrong as it was.
			await enter("#12");
			await retype("#ff0000");
			await retype("#12");
			expect(isMarked()).toBe(false);
			await keys("{Tab}");
			expect(isMarked()).toBe(true);
		},
	);

	it("color-picker/validate-late: Enter checks the text too", interactive, async () => {
		await mount();
		form().addEventListener("submit", (event) => event.preventDefault());
		await retype("#12");
		await keys("{Enter}");
		expect([isMarked(), message()]).toEqual([true, NOT_A_COLOR]);
	});

	it(
		"color-picker/says-closest: a color outside sRGB becomes the closest one, and the line says so",
		interactive,
		async () => {
			await mount();
			await enter("oklch(65% 0.4 150)");
			expect(value()).toMatch(/^#[\da-f]{6}$/);
			expect(field().value).toBe(value());
			expect(message()).toBe("The closest color a screen can show everywhere: vibrant green");
			expect(isMarked()).toBe(false);
			const closest = field().value;
			await retype(closest);
			await keys("{Tab}");
			expect(message()).toBe("The closest color a screen can show everywhere: vibrant green");
			await enter(BLUE);
			expect(message()).toBe("vibrant blue");
		},
	);

	// Words.

	it(
		"color-picker/in-words: the color shows in words under the field, and follows it",
		interactive,
		async () => {
			await mount({ start: "#1e3a8a", alpha: true, inline: true });
			expect(message()).toBe("dark blue");
			await app("preset");
			expect(message()).toBe("vibrant green");
			await press(slider("hue"), 0.5, 0.5);
			expect(message()).toContain("cyan");
			await enter("#ffffff80");
			expect(message()).toBe("white, 50% opacity");
		},
	);

	it(
		"color-picker/language: the words and the numbers are in the page's language",
		interactive,
		async () => {
			await mount({
				start: "#3b82f680",
				alpha: true,
				inline: true,
				locale: "de-DE",
				labels: {
					saturation: "Sättigung",
					translucent: "{color}, {opacity} Deckkraft",
					words: { vibrant: "kräftiges", blue: "Blau" },
				},
			});
			expect(message()).toBe("kräftiges Blau, 50\u00a0% Deckkraft");
			expect(line().lang).toBe("de-DE");
			expect(slider("saturation").getAttribute("aria-label")).toBe("Sättigung");
			expect(said("saturation")).toBe("76\u00a0%, kräftiges Blau, 50\u00a0% Deckkraft");
			expect(said("hue")).toBe("217°, kräftiges Blau");
		},
	);

	// The square and the tracks.

	it(
		"color-picker/two-sliders: the square is two native range inputs in a named group",
		interactive,
		async () => {
			await mount({ start: BLUE, inline: true });
			expect(square().getAttribute("role")).toBe("group");
			expect(square().getAttribute("aria-label")).toBe("Saturation and brightness");
			const inputs = [...square().querySelectorAll("input")];
			expect(inputs.map((input) => [input.type, input.getAttribute("role")])).toEqual([
				["range", null],
				["range", null],
			]);
			expect(slider("brightness").getAttribute("aria-orientation")).toBe("vertical");
		},
	);

	it(
		"color-picker/value-text: each slider says its number, and the color or the hue in words",
		interactive,
		async () => {
			await mount({ start: "#3b82f680", inline: true, alpha: true });
			expect([said("saturation"), said("brightness"), said("hue"), said("opacity")]).toEqual([
				"76%, vibrant blue, 50% opacity",
				"96%, vibrant blue, 50% opacity",
				"217°, vibrant blue",
				"50%, vibrant blue",
			]);
		},
	);

	it(
		"color-picker/square-keys: the arrows move the thumb from either slider, and focus follows",
		interactive,
		async () => {
			await mount({ start: BLUE, inline: true });
			slider("saturation").focus();
			const seen = [];
			for (const key of [
				"{ArrowRight}",
				"{ArrowLeft}",
				"{ArrowUp}",
				"{ArrowDown}",
				"{Shift>}{ArrowLeft}{/Shift}",
				"{Shift>}{ArrowDown}{/Shift}",
				"{PageDown}",
				"{PageUp}",
				"{Home}",
				"{End}",
			]) {
				await keys(key);
				expect(sent(), key).toBe(value());
				seen.push([
					slider("saturation").value,
					slider("brightness").value,
					document.activeElement?.id.replace("color-", ""),
				]);
			}
			expect(seen).toEqual([
				["77", "96", "saturation"],
				["76", "96", "saturation"],
				["76", "97", "brightness"],
				["76", "96", "brightness"],
				["66", "96", "saturation"],
				["66", "86", "brightness"],
				["66", "76", "brightness"],
				["66", "86", "brightness"],
				["0", "86", "saturation"],
				["100", "86", "saturation"],
			]);
		},
	);

	it(
		"color-picker/square-keys: leaves an arrow with Ctrl, Alt or Meta to the browser",
		interactive,
		async () => {
			await mount({ start: BLUE, inline: true });
			// The page hears each key after the panel, and stops what the browser would do with it.
			const taken: Array<boolean> = [];
			const listen = (event: KeyboardEvent) => {
				if (event.key === "ArrowUp") {
					taken.push(event.defaultPrevented);
					event.preventDefault();
				}
			};
			document.addEventListener("keydown", listen);
			for (const channel of ["saturation", "hue"] as const) {
				slider(channel).focus();
				for (const modifier of ["Control", "Alt", "Meta"]) {
					await keys(`{${modifier}>}{ArrowUp}{/${modifier}}`);
				}
			}
			document.removeEventListener("keydown", listen);
			expect(taken).toEqual([false, false, false, false, false, false]);
			expect(value()).toBe(BLUE);
			expect(commits()).toBe("");
		},
	);

	it("color-picker/keyboard: keys alone reach every edge", interactive, async () => {
		await mount({ start: BLUE, inline: true, alpha: true });
		slider("saturation").focus();
		await keys("{End}");
		await keys("{PageUp}");
		expect([slider("saturation").value, slider("brightness").value]).toEqual(["100", "100"]);
		await keys("{Home}");
		for (let press = 0; press < 10; press += 1) {
			await keys("{PageDown}");
		}
		expect([slider("saturation").value, slider("brightness").value]).toEqual(["0", "0"]);
		expect(value()).toBe("#000000");
		for (const track of ["hue", "opacity"] as const) {
			await keys("{Tab}");
			expect(document.activeElement).not.toBe(slider("saturation"));
			slider(track).focus();
			await keys("{Home}");
			expect(slider(track).value).toBe("0");
			await keys("{End}");
			expect(slider(track).value).toBe(track === "hue" ? "360" : "100");
		}
	});

	for (const [track, start, stops] of [
		["hue", "#00ffff", ["181", "180", "179", "180", "144", "180", "360", "0"]],
		["opacity", "#3b82f680", ["51", "50", "51", "50", "60", "50", "100", "0"]],
	] as const) {
		it(
			`color-picker/keys-follow-thumb: each key moves the ${track}, the app and the form, and commits once`,
			interactive,
			async () => {
				await mount({ start, inline: true, alpha: true });
				slider(track).focus();
				const seen = [];
				const committed = [];
				for (const key of [
					"ArrowRight",
					"ArrowLeft",
					"ArrowUp",
					"ArrowDown",
					"PageUp",
					"PageDown",
					"End",
					"Home",
				]) {
					const before = value();
					await keys(`{${key}}`);
					expect(sent(), key).toBe(value());
					// Both ends of the hue are the same red.
					if (key !== "Home" || track === "opacity") {
						expect(value(), key).not.toBe(before);
					}
					committed.push(value());
					seen.push(slider(track).value);
				}
				expect(seen).toEqual(stops);
				expect(commits()).toBe(committed.join(" "));
			},
		);
	}

	it(
		"color-picker/no-drag: one press on the square or a track moves the thumb there",
		interactive,
		async () => {
			await mount({ start: "#ff0000", inline: true, alpha: true });
			await press(square(), 0.5, 0.5);
			expect([slider("saturation").value, slider("brightness").value]).toEqual(["50", "50"]);
			expect(document.activeElement).toBe(slider("saturation"));
			await press(slider("hue"), 0.5, 0.5);
			expect(slider("hue").value).toBe("180");
			await press(slider("opacity"), 0.5, 0.5);
			expect(slider("opacity").value).toBe("50");
			expect(value()).toMatch(/^#[\da-f]{6}80$/);
			expect(sent()).toBe(value());
			expect(commits().split(" ")).toHaveLength(3);
		},
	);

	it("color-picker/no-drag: the drawn thumb is where people pressed", interactive, async () => {
		await mount({ start: BLUE, inline: true, alpha: true });
		for (const track of ["hue", "opacity"] as const) {
			const drawn = find(`[data-slot="${track}"]`);
			for (const share of [0, 0.25, 1]) {
				await press(drawn, 0.5, share === 1 ? 0.999 : share);
				const thumb = drawn.querySelector('[data-slot="thumb"]')!.getBoundingClientRect();
				const track2 = drawn.getBoundingClientRect();
				expect(thumb.top + thumb.height / 2 - track2.top, `${track} ${share}`).toBeCloseTo(
					share * track2.height,
					-0.5,
				);
			}
		}
	});

	it("color-picker/no-drag: a right press changes nothing", interactive, async () => {
		await mount({ start: BLUE, inline: true });
		await userEvent.click(square(), { button: "right", position: { x: 5, y: 5 } });
		await frames();
		expect(value()).toBe(BLUE);
		expect(commits()).toBe("");
	});

	it("color-picker/no-drag: a second finger does nothing during a drag", interactive, async () => {
		await mount({ start: BLUE, inline: true });
		// The browser captures only pointers of its own, and these two are the test's.
		square().setPointerCapture = () => undefined;
		const finger = (type: string, pointerId: number, x: number, y: number) => {
			const point = at(square(), x, y);
			square().dispatchEvent(
				new PointerEvent(type, {
					pointerId,
					pointerType: "touch",
					clientX: point.x,
					clientY: point.y,
					bubbles: true,
					cancelable: true,
				}),
			);
		};
		finger("pointerdown", 11, 0.5, 0.5);
		await frames();
		const first = value();
		expect(first).not.toBe(BLUE);
		finger("pointerdown", 12, 0.9, 0.1);
		finger("pointermove", 12, 0.8, 0.2);
		finger("pointerup", 12, 0.8, 0.2);
		await frames();
		expect(value()).toBe(first);
		expect(commits()).toBe("");
		finger("pointermove", 11, 0.2, 0.2);
		finger("pointerup", 11, 0.2, 0.2);
		await frames();
		expect(value()).not.toBe(first);
		expect(commits()).toBe(value());
	});

	it("color-picker/no-drag: a press does nothing in a disabled fieldset", interactive, async () => {
		await mount({ start: BLUE, inline: true, fieldset: true });
		await press(square(), 0.1, 0.9);
		expect([value(), changes(), message()]).toEqual([BLUE, "", "vibrant blue"]);
	});

	it(
		"color-picker/keeps-hue: it's still there after black, white and gray",
		interactive,
		async () => {
			await mount({ start: "#ff0000", inline: true });
			await press(slider("hue"), 0.5, 0.6);
			const hue = slider("hue").value;
			expect(Number(hue)).toBeGreaterThan(200);
			for (const [x, y, color] of [
				[0.5, 1, "#000000"],
				[0, 0, "#ffffff"],
				[0, 0.5, "#808080"],
			] as const) {
				const box = square().getBoundingClientRect();
				await drag(at(square(), 0.5, 0.5), {
					x: box.left + box.width * x - (x === 0 ? 5 : 0),
					y: box.top + box.height * y + (y === 1 ? 5 : y === 0 ? -5 : 0),
				});
				await frames();
				expect([value(), slider("hue").value]).toEqual([color, hue]);
			}
			// A gray people type, or the page sets, has no hue either.
			await enter("#777777");
			expect(slider("hue").value).toBe(hue);
			await press(square(), 0.95, 0.05);
			expect(message()).toContain("blue");
		},
	);

	// The popup.

	it("color-picker/opens-by-button: focus never opens it", interactive, async () => {
		await mount({ start: BLUE });
		field().focus();
		await frames();
		button().focus();
		await frames();
		expect(isOpen()).toBe(false);
		await open();
		expect(button().getAttribute("aria-expanded")).toBe("true");
	});

	it("color-picker/opens-on-square: opening puts focus on it", interactive, async () => {
		await mount({ start: BLUE });
		await open();
		expect(document.activeElement).toBe(slider("saturation"));
	});

	for (const way of ["Escape", "Close"] as const) {
		it(`color-picker/returns-focus: ${way} puts it back on the button`, interactive, async () => {
			await mount({ start: BLUE });
			await open();
			if (way === "Escape") {
				await keys("{Escape}");
			} else {
				await userEvent.click(popup().querySelector('[data-slot="close"]')!);
			}
			await expect.poll(isOpen).toBe(false);
			await frames();
			expect(document.activeElement).toBe(button());
		});
	}

	it(
		"color-picker/stays-open: picking a color or a swatch keeps it open",
		interactive,
		async () => {
			await mount({ start: BLUE, swatches: SWATCHES });
			await open();
			await press(square(), 0.2, 0.2);
			await keys("{ArrowRight}");
			await userEvent.click(swatch("Leaf"));
			await frames();
			expect([isOpen(), value()]).toEqual([true, "#16a34a"]);
		},
	);

	it(
		"color-picker/button-name: says what it does, then the color in words",
		interactive,
		async () => {
			await mount();
			expect(button().getAttribute("aria-label")).toBe("Choose color");
			await enter(BLUE);
			expect(button().getAttribute("aria-label")).toBe("Change color, vibrant blue");
			expect(button().getAttribute("aria-haspopup")).toBe("dialog");
		},
	);

	it("color-picker/popup-named: is a dialog with a name", interactive, async () => {
		await mount({ start: BLUE });
		await open();
		const title = popup().getAttribute("aria-labelledby")!;
		expect(popup().getAttribute("role")).toBe("dialog");
		expect(find(`#${title}`).textContent.trim()).toBe("Choose color");
	});

	it("shows no button and no popup with inline", interactive, async () => {
		await mount({ start: BLUE, inline: true });
		expect([button(), popup()]).toEqual([null, null]);
		expect(find('[data-slot="preview"]').getAttribute("aria-hidden")).toBe("true");
		expect(root().dataset["inline"]).toBe("");
	});

	// The swatches and the eyedropper.

	it(
		"color-picker/swatch-pressed: each is a native button named by its label, and says whether it's the color",
		interactive,
		async () => {
			await mount({ inline: true, swatches: [...SWATCHES, { value: "#ff0000", label: "Red" }] });
			const pressed = () =>
				[...document.querySelectorAll<HTMLButtonElement>('[data-slot="swatch"]')].map(
					(one) => `${one.ariaLabel} ${one.ariaPressed}`,
				);
			// The panel starts on pure red, and there's no color yet.
			expect(pressed()).toEqual(["Leaf false", "Clay false", "Red false"]);
			await userEvent.click(swatch("Clay"));
			await frames();
			expect(pressed()).toEqual(["Leaf false", "Clay true", "Red false"]);
			// The page's color in upper case is the same one.
			await app("preset");
			expect(pressed()).toEqual(["Leaf true", "Clay false", "Red false"]);
		},
	);

	it(
		"color-picker/eyedropper: shows only where the browser has one, and everything works without it",
		interactive,
		async () => {
			await mount({ start: BLUE, inline: true, swatches: SWATCHES });
			expect(eyedropper()).toBeNull();
			await enter("#ff0000");
			await press(slider("hue"), 0.5, 0.5);
			await userEvent.click(swatch("Leaf"));
			await frames();
			expect(value()).toBe("#16a34a");
		},
	);

	it("color-picker/eyedropper: calling it off changes nothing", interactive, async () => {
		giveEyeDropper(() => Promise.reject(new DOMException("Called off", "AbortError")));
		await mount({ start: BLUE, inline: true });
		await userEvent.click(eyedropper()!);
		await frames();
		expect([value(), changes(), commits()]).toEqual([BLUE, "", ""]);
	});

	it(
		"color-picker/says-picked: a color from the screen is announced politely, in words",
		interactive,
		async () => {
			giveEyeDropper(() => Promise.resolve({ sRGBHex: "#16a34a" }));
			await mount({ start: BLUE, inline: true });
			await userEvent.click(eyedropper()!);
			await expect.poll(value).toBe("#16a34a");
			await expect.poll(announced).toBe("vibrant green");
			expect(find("[data-inkline-announcer]").getAttribute("role")).toBe("status");
			expect(commits()).toBe("#16a34a");
		},
	);

	// Before the script. These run on Astro too, where that's all there is.

	it("color-picker/before-script: is the browser's own color field, whose line never names its color", async () => {
		await mount({ start: BLUE });
		const native = field().type === "color";
		expect(message()).toBe(native ? "" : "vibrant blue");
		expect(sent()).toBe(BLUE);
		if (native) {
			await userEvent.fill(field(), "#ff0000");
			expect([sent(), message()]).toEqual(["#ff0000", ""]);
			expect(button()).toBeNull();
		}
	});

	it("color-picker/before-script: is a text field that checks hex when it's empty or can have an opacity", async () => {
		for (const props of [{}, { start: "#3b82f680", alpha: true }]) {
			const { unmount } = await mount(props);
			expect(field().type).toBe("text");
			if (field().hasAttribute("pattern")) {
				expect(message()).toBe(EXAMPLE);
				field().value = "blue";
				expect(field().checkValidity()).toBe(false);
				field().value = "#ff0000";
				expect([field().checkValidity(), sent()]).toEqual([true, "#ff0000"]);
			}
			await unmount();
		}
	});

	it("color-picker/readonly: nobody can change it, and the form sends it", async () => {
		await mount({ start: BLUE, readonly: true });
		expect([field().type, field().readOnly]).toEqual(["text", true]);
		field().focus();
		await keys("{End}{Backspace}");
		expect([field().value, value(), sent(), message()]).toEqual([BLUE, BLUE, BLUE, "vibrant blue"]);
		expect([button(), find('[data-slot="panel"]')]).toEqual([null, null]);
	});

	it("color-picker/readonly: drops what changed it before the script", interactive, async () => {
		const input = document.createElement("input");
		input.id = "color";
		input.pattern = "#[0-9a-fA-F]{6}";
		input.readOnly = true;
		input.dataset["slot"] = "control";
		input.value = "#ff0000";
		document.body.prepend(input);
		await mountCase(ColorPickerCase, {
			props: { scenario: "headless", start: BLUE, readonly: true },
		});
		input.remove();
		await frames();
		expect([field().value, value(), sent(), changes()]).toEqual([BLUE, BLUE, BLUE, ""]);
	});

	for (const [early, type, start, now] of [
		["#ff0000", "color", BLUE, "#ff0000"],
		["#ff0000", "text", "", "#ff0000"],
		["", "text", BLUE, "none"],
	] as const) {
		it(
			`color-picker/keeps-early-color: ${early || "an emptied field"} over ${start || "no color"} becomes the value`,
			interactive,
			async () => {
				await mountOver(early, { start }, type);
				expect([value(), field().value, sent()]).toEqual([now, early, early]);
				expect(changes()).toBe(now);
			},
		);
	}

	it(
		"color-picker/keeps-early-color: text that isn't a color stays, with its error",
		interactive,
		async () => {
			await mountOver("blue", { start: BLUE }, "text");
			expect([value(), field().value, message(), field().validationMessage]).toEqual([
				BLUE,
				"blue",
				NOT_A_COLOR,
				NOT_A_COLOR,
			]);
		},
	);

	it("color-picker/keeps-early-color: an untouched one says nothing", interactive, async () => {
		await mountOver(BLUE, { start: "#3B82F6" });
		expect([field().value, changes(), commits()]).toEqual(["#3B82F6", "", ""]);
	});

	// The value and the form.

	it(
		"color-picker/hex-value: is #rrggbb, #rrggbbaa only when it isn't opaque, or empty",
		interactive,
		async () => {
			await mount({ alpha: true });
			for (const [text, hex] of [
				["#F00", "#ff0000"],
				["#f008", "#ff000088"],
				["#ff0000ff", "#ff0000"],
				["", "none"],
			] as const) {
				await enter(text);
				expect(value(), text).toBe(hex);
			}
		},
	);

	for (const start of [BLUE, "#808080", "#000000", "#ffffff", "#010203", "#ABCDEF"]) {
		it(
			`color-picker/round-trips: ${start} comes back as it was, and says nothing`,
			interactive,
			async () => {
				await mount({ start });
				await open();
				await keys("{Escape}");
				field().focus();
				await keys("{Tab}");
				expect([value(), field().value, sent()]).toEqual([start, start, start]);
				expect([changes(), commits()]).toEqual(["", ""]);
			},
		);
	}

	it(
		"color-picker/controllable: reports each change once, and shows the page's own",
		interactive,
		async () => {
			await mount({ start: BLUE, inline: true });
			await enter("#ff0000");
			expect(changes()).toBe("#ff0000");
			await app("preset");
			expect([field().value, sent(), slider("hue").value]).toEqual(["#16A34A", "#16A34A", "142"]);
			await app("clear");
			expect([field().value, sent(), message()]).toEqual(["", "", EXAMPLE]);
			expect(changes()).toBe("#ff0000 #16A34A none");
		},
	);

	it(
		"color-picker/controllable: goes back to the page's color when the page refuses one",
		interactive,
		async () => {
			await mount({ start: BLUE, inline: true, swatches: SWATCHES, refused: "#16a34a" });
			await enter("#16a34a");
			await settled();
			expect([value(), field().value, sent(), message()]).toEqual([
				BLUE,
				BLUE,
				BLUE,
				"vibrant blue",
			]);
			await userEvent.click(swatch("Leaf"));
			await settled();
			expect([value(), field().value, sent(), slider("hue").value]).toEqual([
				BLUE,
				BLUE,
				BLUE,
				"217",
			]);
		},
	);

	it("color-picker/controllable: works with nothing bound", interactive, async () => {
		await mount({ scenario: "unbound" });
		await enter("#ff0000");
		expect([field().value, sent(), message()]).toEqual(["#ff0000", "#ff0000", "vibrant red"]);
	});

	it(
		"color-picker/commits-once: at the end of a drag, and never when it ends where it started",
		interactive,
		async () => {
			await mount({ start: "#ff0000", inline: true });
			await drag(at(square(), 0.5, 0.5), at(square(), 0.7, 0.3), at(square(), 1.4, -0.3));
			await frames();
			// It passed through two other colors, and ended on the one it started with.
			expect([value(), commits()]).toEqual(["#ff0000", ""]);
			expect(changes().split(" ").length).toBeGreaterThan(1);
			await drag(at(square(), 0.5, 0.5), at(square(), 0.6, 0.6), at(square(), 0.2, 0.2));
			await frames();
			expect(commits()).toBe(value());
			await drag(at(slider("hue"), 0.5, 0.2), at(slider("hue"), 0.5, 0.4));
			await settled();
			expect(commits().split(" ")).toHaveLength(2);
		},
	);

	it(
		"color-picker/commits-once: for a typed color, a swatch, and never for the same one again",
		interactive,
		async () => {
			await mount({ start: BLUE, inline: true, swatches: SWATCHES });
			await enter("#ff0000");
			await enter("rgb(255 0 0)");
			for (let press = 0; press < 2; press += 1) {
				await userEvent.click(swatch("Leaf"));
				await frames();
			}
			expect(commits()).toBe("#ff0000 #16a34a");
		},
	);

	it(
		"color-picker/submits-hex: sends the value, and nothing under its name with no color",
		interactive,
		async () => {
			await mount();
			expect(new FormData(form()).getAll("color")).toEqual([""]);
			await enter("rgb(255 0 0)");
			expect(new FormData(form()).getAll("color")).toEqual(["#ff0000"]);
			expect([...new FormData(form()).keys()]).toEqual(["color"]);
		},
	);

	it(
		"color-picker/submits-hex: sends the color when Enter follows the last digit at once",
		interactive,
		async () => {
			await mount({ start: BLUE });
			let posted = "";
			form().addEventListener("submit", (event) => {
				event.preventDefault();
				posted = sent();
			});
			field().focus();
			field().select();
			await userEvent.keyboard("#ff0000{Enter}");
			expect(posted).toBe("#ff0000");
			field().select();
			await userEvent.keyboard("#12{Enter}");
			await frames();
			expect([posted, isMarked()]).toEqual(["#ff0000", true]);
		},
	);

	it(
		"color-picker/submits-hex: sends to the form it names from outside it",
		interactive,
		async () => {
			await mount({ scenario: "outside", start: BLUE });
			expect(sent()).toBe(BLUE);
			expect([...new FormData(find<HTMLFormElement>("#other")).keys()]).toEqual([]);
		},
	);

	it(
		"color-picker/form-reset: brings back the first color, and tells the page only that",
		interactive,
		async () => {
			await mount({ start: BLUE, inline: true });
			form().reset();
			await settled();
			expect([changes(), slider("saturation").value, slider("hue").value]).toEqual([
				"",
				"76",
				"217",
			]);
			await press(slider("hue"), 0.5, 0.95);
			const moved = changes();
			form().reset();
			await settled();
			expect([value(), field().value, sent(), slider("hue").value]).toEqual([
				BLUE,
				BLUE,
				BLUE,
				"217",
			]);
			expect([changes(), commits()]).toEqual([`${moved} ${BLUE}`, moved]);
		},
	);

	it(
		"color-picker/form-reset: gives a gray the hue it started with, and clears a refused text",
		interactive,
		async () => {
			await mount({ start: "#808080", inline: true });
			await press(slider("hue"), 0.5, 0.5);
			expect(slider("hue").value).toBe("180");
			await enter("#12");
			form().reset();
			await settled();
			expect([slider("hue").value, field().value, isMarked(), changes()]).toEqual([
				"0",
				"#808080",
				false,
				"",
			]);
			expect(field().validationMessage).toBe("");
		},
	);

	it(
		"color-picker/form-reset: another form's reset, and one the page stops, change nothing",
		interactive,
		async () => {
			await mount({ scenario: "outside", start: BLUE, inline: true });
			await press(slider("hue"), 0.5, 0.95);
			const moved = value();
			const hue = slider("hue").value;
			// The Color Picker is inside this one, so the browser resets its Sliders.
			find<HTMLFormElement>("#other").reset();
			await settled();
			expect([value(), field().value, slider("hue").value]).toEqual([moved, moved, hue]);
			form().addEventListener("reset", (event) => event.preventDefault());
			form().reset();
			await settled();
			expect([value(), field().value]).toEqual([moved, moved]);
		},
	);

	it(
		"color-picker/native-validity: an error is the input's own, and stops the form",
		interactive,
		async () => {
			await mount({ start: BLUE });
			await enter("#12");
			expect([field().validationMessage, form().checkValidity()]).toEqual([NOT_A_COLOR, false]);
			await enter("#123");
			expect([field().validationMessage, form().checkValidity()]).toEqual(["", true]);
		},
	);

	it("color-picker/native-validity: required stops an empty field", interactive, async () => {
		await mount({ required: true });
		expect([field().validity.valueMissing, form().checkValidity()]).toEqual([true, false]);
		await enter(BLUE);
		expect(form().checkValidity()).toBe(true);
	});

	it(
		"color-picker/native-validity: the error goes when the page allows an opacity",
		interactive,
		async () => {
			await mount({ start: BLUE, lateAlpha: true });
			await enter("#00000080");
			expect(form().checkValidity()).toBe(false);
			await app("late");
			expect([isMarked(), form().checkValidity(), sent()]).toEqual([false, true, "#00000080"]);
		},
	);

	// The markup.

	it(
		"color-picker/works-in-field: a Field names it, describes it and marks it",
		interactive,
		async () => {
			await mount({ scenario: "field", start: BLUE, error: "Too pale", required: true });
			expect(field().getAttribute("aria-describedby")).toBe("color-hint color-error color-message");
			expect(field().labels).toHaveLength(1);
			expect([isMarked(), field().required]).toEqual([true, true]);
		},
	);

	it(
		"color-picker/root-attributes: classes and attributes land on the root, and id on the text field",
		interactive,
		async () => {
			await mount({ scenario: "custom", start: BLUE });
			const own = find('[data-testid="root"]');
			expect(own).toBe(root());
			expect([own.classList.contains("mine"), own.title, field().localName]).toEqual([
				true,
				"Hi",
				"input",
			]);
		},
	);

	it(
		"color-picker/root-attributes: draws the eyedropper with an icon of yours",
		interactive,
		async () => {
			giveEyeDropper(() => Promise.resolve({ sRGBHex: "#16a34a" }));
			await mount({ scenario: "custom", start: BLUE, inline: true });
			expect(eyedropper()!.querySelector("i.own")).not.toBeNull();
			expect(eyedropper()!.querySelector("svg")).toBeNull();
		},
	);

	it("color-picker/named: every control has a name", interactive, async () => {
		giveEyeDropper(() => Promise.resolve({ sRGBHex: "#16a34a" }));
		const view = await mount({ start: BLUE, alpha: true, inline: true, swatches: SWATCHES });
		const names = [...root().querySelectorAll<HTMLElement>("button, input:not([type=hidden])")].map(
			(control) => control.ariaLabel ?? (control as HTMLInputElement).labels?.[0]?.textContent,
		);
		expect(names).toEqual([
			"Brand color",
			"Saturation",
			"Brightness",
			"Hue",
			"Opacity",
			"Pick a color from the screen",
			"Leaf",
			"Clay",
		]);
		await expect(view.container).toHaveNoAxeViolations();
	});

	it(
		"color-picker/described: the line comes after the page's own description, and isn't a live region",
		interactive,
		async () => {
			await mount({ start: BLUE, describedby: "hint" });
			expect(field().getAttribute("aria-describedby")).toBe("hint color-message");
			expect([line().getAttribute("role"), line().getAttribute("aria-live")]).toEqual([null, null]);
		},
	);

	it(
		"color-picker/invalid-state: is on the field only while its error shows",
		interactive,
		async () => {
			await mount({ start: BLUE });
			expect(field().hasAttribute("aria-invalid")).toBe(false);
			await enter("#12");
			expect(isMarked()).toBe(true);
			await enter("#123");
			expect(field().hasAttribute("aria-invalid")).toBe(false);
		},
	);

	it(
		"color-picker/data-attributes: parts have a slot, and the root its size",
		interactive,
		async () => {
			await mount({ start: BLUE, alpha: true, size: "lg", swatches: SWATCHES });
			expect(root().dataset["size"]).toBe("lg");
			const slots = new Set(
				[...root().querySelectorAll<HTMLElement>("[data-slot]")].map(
					(part) => part.dataset["slot"],
				),
			);
			for (const slot of [
				"field",
				"toggle",
				"control",
				"value",
				"message",
				"panel",
				"surfaces",
				"square",
				"thumb",
				"hue",
				"opacity",
				"swatches",
				"swatch",
			]) {
				expect(slots, slot).toContain(slot);
			}
		},
	);

	it(
		"color-picker/dev-warnings: warns about a missing name, a value and a swatch it can't use",
		interactive,
		async () => {
			allowConsole(/\[IColorPicker\]/, "The case sets it up wrong on purpose.");
			await mount({
				scenario: "nameless",
				start: "#3b82f680",
				swatches: [
					{ value: "blue", label: "Blue" },
					{ value: "#16a34a", label: "" },
				],
			});
			const warned = capturedConsole().map((entry) => entry.message);
			for (const problem of [
				/has no name/,
				/can't read its value, "#3b82f680"/,
				/leaves out the swatch "blue"/,
				/has a swatch with no label, #16a34a/,
			]) {
				expect(
					warned.filter((text) => problem.test(text)),
					String(problem),
				).toHaveLength(1);
			}
			expect([field().value, message()]).toEqual(["", EXAMPLE]);
			expect(document.querySelectorAll('[data-slot="swatch"]')).toHaveLength(1);
		},
	);

	// The look.

	for (const size of ["xs", "sm", "md", "lg", "xl"] as const) {
		it(
			`color-picker/target-size: each target is 24px or more, and none covers another, ${size}`,
			interactive,
			async () => {
				giveEyeDropper(() => Promise.resolve({ sRGBHex: "#16a34a" }));
				await mount({ start: BLUE, inline: true, alpha: true, size, swatches: SWATCHES });
				const boxOf = (element: Element) => element.getBoundingClientRect();
				const targets = [
					square(),
					slider("hue"),
					slider("opacity"),
					eyedropper()!,
					swatch("Leaf"),
					swatch("Clay"),
				].map(boxOf);
				for (const [index, one] of targets.entries()) {
					expect(Math.min(one.width, one.height), `target ${index}`).toBeGreaterThanOrEqual(24);
					for (const other of targets.slice(index + 1)) {
						const covers =
							one.left < other.right - 0.01 &&
							other.left < one.right - 0.01 &&
							one.top < other.bottom - 0.01 &&
							other.top < one.bottom - 0.01;
						expect(covers, `target ${index}`).toBe(false);
					}
				}
				for (const track of ["hue", "opacity"] as const) {
					const line = boxOf(find(`[data-slot="${track}"]`));
					const thumb = boxOf(find(`[data-slot="${track}"] > [data-slot="thumb"]`));
					expect(thumb.left + thumb.width / 2).toBeCloseTo(line.left + line.width / 2, 0);
				}
				expect(boxOf(field()).height).toBeGreaterThanOrEqual(24);
			},
		);
	}

	it(
		"color-picker/thumb-contrast: each thumb has a white ring and a black one",
		interactive,
		async () => {
			await mount({ start: BLUE, inline: true, alpha: true });
			const thumbs = [...document.querySelectorAll('[data-slot="thumb"]')];
			expect(thumbs).toHaveLength(3);
			for (const thumb of thumbs) {
				expect(getComputedStyle(thumb).boxShadow).toBe(
					"rgb(255, 255, 255) 0px 0px 0px 2px, rgb(0, 0, 0) 0px 0px 0px 4px",
				);
			}
		},
	);

	it(
		"color-picker/forced-colors: the colors stay, and so do both rings, with focus and without",
		interactive,
		async () => {
			await emulate({ name: "forced-colors", value: "active" });
			await mount({ start: BLUE, alpha: true, inline: true, swatches: SWATCHES });
			expect(matchMedia("(forced-colors: active)").matches).toBe(true);
			const style = (element: Element, part?: string) => getComputedStyle(element, part);
			for (const slot of ["square", "hue", "opacity"]) {
				expect(style(find(`[data-slot="${slot}"]`)).backgroundImage, slot).toContain("gradient");
			}
			expect(style(find('[data-slot="preview"]'), "::before").backgroundImage).toContain(
				"59, 130, 246",
			);
			expect(style(swatch("Leaf"), "::before").backgroundImage).toContain("22, 163, 74");
			const thumbOf = {
				saturation: find('[data-slot="square"] > [data-slot="thumb"]'),
				brightness: find('[data-slot="square"] > [data-slot="thumb"]'),
				hue: find('[data-slot="hue"] > [data-slot="thumb"]'),
				opacity: find('[data-slot="opacity"] > [data-slot="thumb"]'),
			};
			const rings = (thumb: Element) => style(thumb).boxShadow.match(/rgb\([^)]*\)/g);
			const [white, black] = ["rgb(255, 255, 255)", "rgb(0, 0, 0)"];
			field().focus();
			await frames();
			for (const thumb of Object.values(thumbOf)) {
				expect(rings(thumb)).toEqual([white, black]);
			}
			for (const channel of ["saturation", "brightness", "hue", "opacity"] as const) {
				await keys("{Tab}");
				expect(document.activeElement).toBe(slider(channel));
				expect(rings(thumbOf[channel]), channel).toEqual([white, black, white, black]);
			}
		},
	);

	it(
		"color-picker/keeps-its-picture: right to left, Right still raises the saturation, and the rest mirrors",
		interactive,
		async () => {
			await mount({ start: BLUE, inline: true, dir: "rtl" });
			slider("saturation").focus();
			await keys("{ArrowRight}");
			expect(slider("saturation").value).toBe("77");
			await press(square(), 0.9, 0.5);
			expect(slider("saturation").value).toBe("90");
			const thumb = find('[data-slot="square"] > [data-slot="thumb"]').getBoundingClientRect();
			const box = square().getBoundingClientRect();
			expect(thumb.left + thumb.width / 2 - box.left).toBeCloseTo(box.width * 0.9, -0.5);
			const preview = find('[data-slot="preview"]').getBoundingClientRect();
			expect(preview.left).toBeGreaterThan(field().getBoundingClientRect().left);
		},
	);

	it(
		"color-picker/readonly: the button goes when the page makes it read-only",
		interactive,
		async () => {
			await mount({ start: BLUE, lateReadonly: true });
			expect(button()).not.toBeNull();
			await app("late");
			expect([button(), field().readOnly, sent()]).toEqual([null, true, BLUE]);
		},
	);
});
