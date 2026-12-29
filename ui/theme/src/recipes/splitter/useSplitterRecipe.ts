import { createUseRecipe } from "@styleframe/theme";

import { onLight, splitterPalettes } from "./splitterLook";

/** A dark theme around the splitter, as Styleframe's `dark` modifier reads it. */
const DARK = ':is(.dark-theme, [data-theme="dark"])';

/** The size a finger needs on a touch screen. */
const MIN_TOUCH_TARGET = "2.75rem";
const COARSE = "@media (any-pointer: coarse)";
const HOVER = "@media (hover: hover)";
const FORCED_COLORS = "@media (forced-colors: active)";
const MORE_CONTRAST = "@media (prefers-contrast: more)";
/** The width of the Splitter itself, not of the screen, under which side by side panels stack. */
const STACKED = "@container (width < 30rem)";

const panels = (root = ".splitter") => `${root} > [data-slot="panels"]`;

/**
 * Splitter recipe — two panels that share the room, with a handle between them that people move.
 *
 * It styles the parts inside it by the `data-slot` `ISplitter` renders: `panels`, with the `start`
 * panel, the `handle` and the `end` panel. The handle holds the `control`, a range input nobody sees,
 * the `grip` that draws it, and the `decrease` and `increase` buttons. `color` says which surface the
 * handle is on.
 *
 * It also lays the panels out, with no script, from two variables the component writes on the root:
 * `--splitter--start` and `--splitter--end`, each panel's share of the room. A folded panel goes, by the
 * root's `data-folded`. A side by side one goes by its own width: under 30rem it stacks its panels, shows
 * both and has no handle.
 *
 * The look goes through `--splitter--…` tokens, each set at zero specificity, so one class of yours that
 * sets one wins. So does a height of yours, on a vertical one too, which is 18.75rem tall with none.
 *
 * Those selectors use `:has()`, `:dir()` and container queries, which are raw CSS rather than registered
 * modifiers, so they're declared in the `setup` callback.
 */
export const useSplitterRecipe = createUseRecipe(
	"splitter",
	{
		base: {},
		variants: {
			color: {
				light: {},
				dark: {},
				neutral: {},
			},
		},
		compoundVariants: splitterPalettes.map(({ color }) => ({
			match: { color },
			className: `-color-${color}`,
		})),
		defaultVariants: {
			color: "neutral",
		},
	},
	(s) => {
		const { selector, variable } = s;

		// Projects that replace the default colors may not define `color.focus`, so the ring falls
		// back to the primary color it references.
		const focusColor = s.root.variables.some((v) => v.name === "color.focus")
			? "@color.focus"
			: "@color.primary";

		const defaults: Record<string, string> = {
			...onLight,
			// Each panel's share of the room, in percent. The component writes both on the root.
			start: "50",
			end: "50",
			// The room the handle takes between the panels.
			"handle.size": "0.75rem",
			"line.size": "1px",
			// What people press: wider than the handle, so it's 24px. Each button is as wide.
			"grip.size": "1.5rem",
			"grip.length": "3rem",
			// The bar in it, which is all that's drawn.
			"grip.bar.size": "0.25rem",
			"grip.bar.length": "2rem",
			// Drawn inside each button and the grip, which stay square: a round corner takes no press.
			"button.radius": "@border-radius.sm",
			"button.disabled.opacity": "0.5",
			"icon.size": "1rem",
			// A vertical one's. Side by side, it's as tall as its panels, unless a class of yours sets a height.
			height: "18.75rem",
			// Between the panels once they're stacked.
			"stacked.gap": "1rem",
			// For the recipe alone: how long the Splitter is, and how much of that is before the handle.
			length: "100cqi",
			place: "@splitter.start",
			before: "calc((@splitter.length - @splitter.handle.size) * @splitter.place / 100)",
			// In the middle of the handle, and never past either end of the Splitter.
			"grip.start":
				"clamp(-1 * @splitter.before, (@splitter.handle.size - @splitter.grip.size) / 2, @splitter.length - @splitter.before - @splitter.grip.size)",
			// The two buttons are a pair, twice as wide as the grip.
			"button.start":
				"clamp(-1 * @splitter.before, @splitter.handle.size / 2 - @splitter.grip.size, @splitter.length - @splitter.before - 2 * @splitter.grip.size)",
		};
		const tokens = Object.fromEntries(
			Object.entries(defaults).map(([name, value]) => [
				name,
				variable(`splitter.${name}`, value, { default: true }),
			]),
		);
		/** Sets each token in `values` on `target`, by its name without `splitter.`. */
		const set = (target: string, values: Record<string, string>) =>
			selector(`:where(${target})`, ({ variable }) => {
				for (const [name, value] of Object.entries(values)) {
					const token = tokens[name];
					if (!token) {
						throw new Error(`useSplitterRecipe: no \`splitter.${name}\` token to set.`);
					}
					variable(token, value);
				}
			});

		const vertical = '.splitter[data-orientation="vertical"]';
		const horizontal = '.splitter[data-orientation="horizontal"]';

		// Every token on every Splitter, so one inside another's panel starts from its own.
		set(".splitter", defaults);
		set(vertical, { length: "100cqb" });
		set('.splitter[data-folded="start"]', { place: "0" });
		set('.splitter[data-folded="end"]', { place: "100" });
		for (const { color, light, dark } of splitterPalettes) {
			set(`.splitter.-color-${color}`, light);
			set(`${DARK} .splitter.-color-${color}`, dark);
		}
		// With a touch screen, or any other coarse pointer, there's room for a fingertip.
		selector(":where(.splitter)", {
			[COARSE]: { "--splitter--grip--size": MIN_TOUCH_TARGET },
		});
		selector(":where(.splitter)", {
			[MORE_CONTRAST]: {
				"--splitter--line--color": "var(--splitter--grip--hover--color)",
				"--splitter--grip--color": "var(--splitter--grip--hover--color)",
				"--splitter--button--border-color": "var(--splitter--button--color)",
			},
		});

		selector(".splitter", {
			// It stacks by its own width, in a narrow place on a wide screen too.
			containerType: "inline-size",
			// A container has no width from its content, so in a parent that shrinks to fit it would have none.
			containIntrinsicInlineSize: "18rem",
			display: "grid",
			gridTemplate: "minmax(0, 1fr) / minmax(0, 1fr)",
			boxSizing: "border-box",
			minWidth: "0",
			maxWidth: "100%",
			// The handle goes over the panels, and never over the page around them.
			isolation: "isolate",
		});
		// Room for the grip and the buttons after it, with the grip in the middle.
		selector(`:where(${horizontal})`, {
			minHeight: "calc(@splitter.grip.length + 2 * @splitter.grip.size)",
		});
		// The place of the grip follows from its height, so it's a container for that too.
		selector(vertical, { containerType: "size" });
		selector(`:where(${vertical})`, { height: "@splitter.height" });

		// Each part, under a root that an attribute can narrow down.
		const panel = (side: "start" | "end", root?: string) =>
			`${panels(root)} > [data-slot="${side}"]`;
		const handle = (root?: string) => `${panels(root)} > [data-slot="handle"]`;
		const control = `${handle()} > [data-slot="control"]`;
		const grip = (root?: string) => `${handle(root)} > [data-slot="grip"]`;
		const button = (root?: string) => `${handle(root)} > button`;
		const slotted = (slot: "decrease" | "increase", root?: string) =>
			`${handle(root)} > [data-slot="${slot}"]`;
		const off = '[aria-disabled="true"]';
		const ring = `${control}:focus-visible + [data-slot="grip"]::after`;

		selector(panels(), { display: "flex", minWidth: "0", minHeight: "0" });
		selector(panels(vertical), { flexDirection: "column" });
		// What doesn't fit scrolls in its panel.
		const fits = { minWidth: "0", minHeight: "0", overflow: "auto" };
		selector(panel("start"), { flex: "@splitter.start 1 0", ...fits });
		selector(panel("end"), { flex: "@splitter.end 1 0", ...fits });
		// Out of the page and out of the tab order. The handle stays, as the way back.
		selector(
			`${panel("start", '.splitter[data-folded="start"]')}, ${panel("end", '.splitter[data-folded="end"]')}`,
			{ display: "none" },
		);

		// The handle has its room and its line before the script, and the rest comes with the control.
		selector(handle(), {
			position: "relative",
			zIndex: "1",
			flex: "0 0 @splitter.handle.size",
			// On the handle alone, so a swipe on a panel still scrolls.
			touchAction: "none",
			"-webkit-tap-highlight-color": "transparent",
		});
		selector(`${handle()}::before`, {
			content: '""',
			position: "absolute",
			insetBlock: "0",
			insetInlineStart: "calc(50% - @splitter.line.size / 2)",
			// A border, since forced colors mode keeps it and drops backgrounds.
			borderInlineStart: "@splitter.line.size solid @splitter.line.color",
		});
		selector(`${handle(vertical)}::before`, {
			insetBlock: "calc(50% - @splitter.line.size / 2) auto",
			insetInline: "0",
			borderInlineStart: "0",
			borderBlockStart: "@splitter.line.size solid @splitter.line.color",
		});
		selector(`${handle()}:has(> [data-slot="control"])`, { cursor: "col-resize" });
		selector(`${handle(vertical)}:has(> [data-slot="control"])`, { cursor: "row-resize" });

		selector(control, {
			position: "absolute",
			inset: "0",
			width: "100%",
			height: "100%",
			margin: "0",
			opacity: "0",
			pointerEvents: "none",
			// The browser's own thumb is wider than the handle. Nobody sees it, and it would scroll the page sideways.
			contain: "paint",
		});

		selector(grip(), {
			position: "absolute",
			insetBlockStart: "calc(50% - @splitter.grip.length / 2)",
			insetInlineStart: "@splitter.grip.start",
			display: "grid",
			placeItems: "center",
			width: "@splitter.grip.size",
			height: "@splitter.grip.length",
		});
		selector(`${grip()}::before`, {
			content: '""',
			width: "@splitter.grip.bar.size",
			height: "@splitter.grip.bar.length",
			borderRadius: "999px",
			background: "@splitter.grip.color",
		});
		// Where the focus ring goes.
		selector(`${grip()}::after`, {
			content: '""',
			position: "absolute",
			inset: "0",
			borderRadius: "@splitter.button.radius",
		});
		selector(grip(vertical), {
			insetBlockStart: "@splitter.grip.start",
			insetInlineStart: "calc(50% - @splitter.grip.length / 2)",
			width: "@splitter.grip.length",
			height: "@splitter.grip.size",
		});
		selector(`${grip(vertical)}::before`, {
			width: "@splitter.grip.bar.length",
			height: "@splitter.grip.bar.size",
		});

		// The two buttons, at the end of the grip and in the order the arrows point.
		selector(button(), {
			position: "absolute",
			insetBlockStart: "calc(50% + @splitter.grip.length / 2)",
			isolation: "isolate",
			display: "grid",
			placeItems: "center",
			boxSizing: "border-box",
			width: "@splitter.grip.size",
			height: "@splitter.grip.size",
			margin: "0",
			padding: "0",
			border: "0",
			background: "none",
			color: "@splitter.button.color",
			cursor: "pointer",
		});
		selector(`${button()}::before`, {
			content: '""',
			position: "absolute",
			zIndex: "-1",
			inset: "0",
			border: "1px solid @splitter.button.border-color",
			borderRadius: "@splitter.button.radius",
			background: "@splitter.button.background",
		});
		selector(slotted("decrease"), { insetInlineStart: "@splitter.button.start" });
		selector(slotted("increase"), {
			insetInlineStart: "calc(@splitter.button.start + @splitter.grip.size)",
		});
		selector(button(vertical), { insetInlineStart: "calc(50% + @splitter.grip.length / 2)" });
		selector(slotted("decrease", vertical), {
			insetBlockStart: "@splitter.button.start",
		});
		selector(slotted("increase", vertical), {
			insetBlockStart: "calc(@splitter.button.start + @splitter.grip.size)",
		});
		selector(`${button()} > svg`, { width: "@splitter.icon.size", height: "@splitter.icon.size" });
		// The root's direction, since Chrome misses the buttons' own: they come after a press.
		selector(`${button(`${horizontal}:dir(rtl)`)} > svg`, { scale: "-1 1" });
		// Left becomes up, and right becomes down.
		selector(`${button(vertical)} > svg`, { rotate: "90deg" });

		selector(`${handle()}:hover > [data-slot="grip"]::before`, {
			[HOVER]: { background: "@splitter.grip.hover.color" },
		});
		selector(`${handle()}:active > [data-slot="grip"]::before`, {
			background: "@splitter.grip.hover.color",
		});
		selector(`${button()}:not(${off}):hover::before`, {
			[HOVER]: { background: "@splitter.button.hover.background" },
		});
		// Inside the grip's edge, or the page would cut it off beside a folded panel.
		selector(ring, { outline: `2px solid ${focusColor}`, outlineOffset: "-2px" });
		// Dashed too, so it never rests on the color alone.
		selector(`${button()}${off}`, { cursor: "default" });
		selector(`${button()}${off}::before`, { borderStyle: "dashed" });
		selector(`${button()}${off} > svg`, { opacity: "@splitter.button.disabled.opacity" });

		// Too narrow for two panels side by side. There's no handle to bring a folded one back, so it shows.
		selector(panels(horizontal), {
			[STACKED]: { flexDirection: "column", gap: "@splitter.stacked.gap", overflow: "auto" },
		});
		for (const side of ["start", "end"] as const) {
			selector(
				`${panel(side, horizontal)}, ${panel(side, `${horizontal}[data-folded="${side}"]`)}`,
				{ [STACKED]: { display: "block", flex: "none" } },
			);
		}
		selector(handle(horizontal), { [STACKED]: { display: "none" } });

		// Forced colors mode swaps in the system's colors, so what rests on one names its own.
		selector(`${handle()}::before`, { [FORCED_COLORS]: { borderColor: "CanvasText" } });
		// Hovered and dragged too, since those rules win over the one at rest.
		for (const state of ["", ":hover", ":active"]) {
			selector(`${handle()}${state} > [data-slot="grip"]::before`, {
				[FORCED_COLORS]: { background: "ButtonText" },
			});
		}
		selector(ring, { [FORCED_COLORS]: { outlineColor: "Highlight" } });
		selector(button(), { [FORCED_COLORS]: { color: "ButtonText" } });
		selector(`${button()}::before`, {
			[FORCED_COLORS]: { borderColor: "ButtonBorder", background: "ButtonFace" },
		});
		selector(`${button()}:not(${off}):hover::before`, {
			[FORCED_COLORS]: { background: "ButtonFace" },
		});
		selector(`${button()}${off}`, { [FORCED_COLORS]: { color: "GrayText" } });
		selector(`${button()}${off}::before`, { [FORCED_COLORS]: { borderColor: "GrayText" } });
		selector(`${button()}${off} > svg`, { [FORCED_COLORS]: { opacity: "1" } });
	},
);
