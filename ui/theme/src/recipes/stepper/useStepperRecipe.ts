import { createUseRecipe } from "@styleframe/theme";

const colors = ["primary", "neutral"] as const;
const orientations = ["horizontal", "vertical"] as const;
const sizes = ["sm", "md", "lg"] as const;

/** Each size's text, space and mark. A mark is all there is to press in the compact layout, so it's never under 24px. */
const sizeTokens = {
	sm: {
		fontSize: "@font-size.xs",
		gap: "0.5rem",
		markerSize: "1.5rem",
		noteFontSize: "@font-size.xs",
	},
	md: {
		fontSize: "@font-size.sm",
		gap: "0.5rem",
		markerSize: "1.75rem",
		noteFontSize: "@font-size.xs",
	},
	lg: {
		fontSize: "@font-size.md",
		gap: "0.75rem",
		markerSize: "2.25rem",
		noteFontSize: "@font-size.sm",
	},
};

/** The width of the Stepper itself, not of the screen, under which a horizontal one goes compact. */
const COMPACT = "@container (width < 40rem)";
const WIDE = "@container (width >= 40rem)";
const FORCED_COLORS = "@media (forced-colors: active)";
const HOVER = "@media (hover: hover)";

/** How thick the line between two marks is. */
const LINE = "1px";
/** The space between a mark and a line beside it, with room for the focus ring. */
const RING_ROOM = "0.375rem";

/** Out of sight, and still read by screen readers. */
const HIDDEN = {
	position: "absolute",
	width: "1px",
	height: "1px",
	padding: "0",
	overflow: "hidden",
	clipPath: "inset(50%)",
	whiteSpace: "nowrap",
};

/**
 * Stepper recipe: the steps of a task, in order. Its axes are `color` (`primary`, `neutral`),
 * `orientation` (`horizontal`, `vertical`) and `size` (`sm`, `md`, `lg`).
 *
 * It styles the parts `IStepper` renders by their `data-slot`: `summary`, with its `trigger`, then
 * `list`, and in each `step` a `control` with the `marker`, `label` and `note`. Each state has a mark of
 * its own without its color: a check, an exclamation mark, a heavy outline for the current step, a
 * dashed one for an optional step and a plain one for a step not done yet.
 *
 * A horizontal one narrower than 40rem goes compact: the marks in a row, under the `summary` line,
 * which opens every name and note. It goes by its own width, so it needs one from its parent.
 *
 * Its look comes from `--stepper--…` tokens, set in `:where()` at zero specificity, so a single class
 * of yours that sets one wins.
 */
export const useStepperRecipe = createUseRecipe(
	"stepper",
	{
		base: {},
		variants: {
			color: {
				primary: {},
				neutral: {},
			},
			orientation: {
				horizontal: {},
				vertical: {},
			},
			size: {
				sm: {},
				md: {},
				lg: {},
			},
		},
		compoundVariants: [
			...colors.map((color) => ({ match: { color }, className: `-color-${color}` })),
			...orientations.map((orientation) => ({
				match: { orientation },
				className: `-orientation-${orientation}`,
			})),
			...sizes.map((size) => ({ match: { size }, className: `-size-${size}` })),
		],
		defaultVariants: {
			color: "primary",
			orientation: "horizontal",
			size: "md",
		},
	},
	(s) => {
		const { selector, variable } = s;

		// Projects that replace the default colors may not define all of these, so each falls back to
		// one it stands for, and then to the text's.
		const color = (...names: Array<string>) => {
			const found = names.find((name) => s.root.variables.some((v) => v.name === name));
			return found ? `@${found}` : "currentColor";
		};
		const focusColor = color("color.focus", "color.primary");
		const errorColor = color("color.error");
		const errorDarkColor = color("color.error-400", "color.error");

		const defaults = {
			...sizeTokens.md,
			markerBorderColor: color("color.text-weaker", "color.text"),
			noteColor: color("color.text-weaker", "color.text"),
			currentColor: color("color.primary"),
			doneBackground: color("color.primary"),
			doneColor: color("color.white", "color.background"),
			errorBackground: errorColor,
			errorColor: color("color.white", "color.background"),
			errorNoteColor: errorColor,
			// Decoration: the marks and the words already say what's done.
			lineColor: "color-mix(in srgb, currentColor 30%, transparent)",
		};
		const token = (name: string, value: string) =>
			variable(`stepper.${name}`, value, { default: true });
		const tokens = {
			fontSize: token("font-size", defaults.fontSize),
			gap: token("gap", defaults.gap),
			markerSize: token("marker.size", defaults.markerSize),
			markerBorderColor: token("marker.border-color", defaults.markerBorderColor),
			noteFontSize: token("note.font-size", defaults.noteFontSize),
			noteColor: token("note.color", defaults.noteColor),
			currentColor: token("current.color", defaults.currentColor),
			doneBackground: token("done.background", defaults.doneBackground),
			doneColor: token("done.color", defaults.doneColor),
			errorBackground: token("error.background", defaults.errorBackground),
			errorColor: token("error.color", defaults.errorColor),
			errorNoteColor: token("error.note.color", defaults.errorNoteColor),
			lineColor: token("line.color", defaults.lineColor),
		};
		/** Sets tokens on every element `target` matches, at zero specificity. */
		const set = (target: string, values: Partial<Record<keyof typeof tokens, string>>) =>
			selector(`:where(${target})`, ({ variable }) => {
				for (const [name, value] of Object.entries(values)) {
					variable(tokens[name as keyof typeof tokens], value);
				}
			});

		set(".stepper", defaults);
		set(':is(.dark-theme, [data-theme="dark"]) .stepper', { errorNoteColor: errorDarkColor });
		// `primary` and `md` are the defaults. `neutral` is the text's own color, and the page's on it.
		set(".stepper.-color-neutral", {
			currentColor: color("color.text"),
			doneBackground: color("color.text"),
			doneColor: color("color.text-inverted", "color.background"),
		});
		set(".stepper.-size-sm", sizeTokens.sm);
		set(".stepper.-size-lg", sizeTokens.lg);

		const summary = '.stepper > [data-slot="summary"]';
		const trigger = `${summary} > [data-slot="trigger"]`;
		const list = '.stepper > [data-slot="list"]';
		const step = `${list} > [data-slot="step"]`;
		const stepNotLast = `${step}:not(:last-child)`;
		const control = `${step} > [data-slot="control"]`;
		const content = `${control} > [data-slot="content"]`;
		const marker = `${content} > [data-slot="marker"]`;
		const label = `${content} > [data-slot="label"]`;
		const note = `${content} > [data-slot="note"]`;
		/** A part of the steps in one state. */
		const inState = (state: string, part: "label" | "marker" | "note") =>
			`${list} > ${state} > [data-slot="control"] > [data-slot="content"] > [data-slot="${part}"]`;

		selector(".stepper", {
			// The layout goes by the Stepper's own width, in a sidebar or a Dialog too.
			containerType: "inline-size",
			// A container has no width from its content, so in a parent that shrinks to fit it would have none.
			containIntrinsicInlineSize: "18rem",
			boxSizing: "border-box",
			minWidth: "0",
			maxWidth: "100%",
			color: color("color.text"),
			fontSize: "@stepper.font-size",
			lineHeight: "1.5",
			// Long words, like a German compound, wrap rather than overflow. The page's `lang` gives them a
			// hyphen, and a language the browser can't hyphenate still wraps.
			overflowWrap: "anywhere",
			hyphens: "auto",
			hyphenateLimitChars: "10",
		});

		// Top to bottom is where every layout starts: the vertical one, and the compact one once it's open.
		selector(list, {
			display: "flex",
			flexDirection: "column",
			margin: "0",
			padding: "0",
			listStyle: "none",
		});
		selector(step, {
			position: "relative",
			boxSizing: "border-box",
			minWidth: "0",
			margin: "0",
			padding: "0",
		});
		selector(stepNotLast, { paddingBlockEnd: "1.25rem" });
		selector(control, {
			display: "block",
			boxSizing: "border-box",
			width: "fit-content",
			minWidth: "1.5rem",
			maxWidth: "100%",
			minHeight: "1.5rem",
			margin: "0",
			padding: "0",
			borderWidth: "0",
			background: "none",
			color: "inherit",
			font: "inherit",
			letterSpacing: "inherit",
			textAlign: "start",
			textDecoration: "none",
		});
		selector(`${step} > :is(a, button)[data-slot="control"]`, { cursor: "pointer" });
		selector(content, {
			display: "grid",
			gridTemplateColumns: "auto minmax(0, 1fr)",
			columnGap: "@stepper.gap",
			alignItems: "start",
		});

		// The line to the next step. A border, since forced colors take a background away.
		selector(`${stepNotLast}::after`, {
			content: '""',
			position: "absolute",
			insetBlock: `calc(@stepper.marker.size + ${RING_ROOM}) ${RING_ROOM}`,
			insetInlineStart: `calc(@stepper.marker.size / 2 - ${LINE} / 2)`,
			borderInlineStartWidth: LINE,
			borderInlineStartStyle: "solid",
			borderInlineStartColor: "@stepper.line.color",
			pointerEvents: "none",
		});

		selector(marker, {
			display: "grid",
			gridRow: "1 / span 2",
			placeItems: "center",
			boxSizing: "border-box",
			width: "@stepper.marker.size",
			height: "@stepper.marker.size",
			borderWidth: "1px",
			borderStyle: "solid",
			borderColor: "@stepper.marker.border-color",
			borderRadius: "50%",
			fontVariantNumeric: "tabular-nums",
			lineHeight: "1",
			// A number of two digits stays on one line.
			overflowWrap: "normal",
		});
		selector(`${marker} > svg`, { width: "62.5%", height: "62.5%" });
		selector(label, {
			gridColumn: "2",
			// Level with the middle of the mark.
			paddingBlockStart: "max(0px, (@stepper.marker.size - 1.5em) / 2)",
		});
		selector(note, {
			gridColumn: "2",
			color: "@stepper.note.color",
			fontSize: "@stepper.note.font-size",
		});

		selector(inState('[data-optional][data-status="todo"]', "marker"), { borderStyle: "dashed" });
		selector(inState('[data-status="done"]', "marker"), {
			borderColor: "@stepper.done.background",
			background: "@stepper.done.background",
			color: "@stepper.done.color",
		});
		selector(inState('[data-status="error"]', "marker"), {
			borderColor: "@stepper.error.background",
			background: "@stepper.error.background",
			color: "@stepper.error.color",
		});
		selector(inState('[data-status="error"]', "note"), { color: "@stepper.error.note.color" });
		// Not filled, so the heavy outline shows on a step that's done or failed too. An optional one keeps
		// its dashes.
		selector(inState("[data-current][data-status]", "marker"), {
			borderWidth: "3px",
			borderColor: "@stepper.current.color",
			background: "transparent",
			color: "inherit",
			fontWeight: "@font-weight.bold",
		});
		selector(inState('[data-current][data-status="error"]', "marker"), {
			borderColor: "@stepper.error.background",
		});
		selector(inState("[data-current]", "label"), { fontWeight: "@font-weight.bold" });

		// Around the mark, clear of the lines, and in the same place in every layout.
		const underline = { textDecorationLine: "underline", textUnderlineOffset: "0.2em" };
		const focused = `${step} > [data-slot="control"]:focus-visible`;
		selector(focused, { outline: "none" });
		selector(`${focused} > [data-slot="content"] > [data-slot="marker"]`, {
			outline: `2px solid ${focusColor}`,
			outlineOffset: "2px",
			[FORCED_COLORS]: { outlineColor: "Highlight" },
		});
		selector(`${focused} > [data-slot="content"] > [data-slot="label"]`, underline);
		selector(
			`${step} > :is(a, button)[data-slot="control"]:hover > [data-slot="content"] > [data-slot="label"]`,
			{ [HOVER]: underline },
		);

		// A mark with an icon keeps its number this way.
		selector(
			`${content} > [data-slot="state"], ${list} > [data-slot="step"]:not([data-status="todo"]) > [data-slot="control"] > [data-slot="content"] > [data-slot="marker"] > [data-slot="number"]`,
			HIDDEN,
		);

		selector(summary, { display: "none" });
		selector(trigger, {
			display: "block",
			position: "relative",
			boxSizing: "border-box",
			minHeight: "1.5rem",
			marginBlockEnd: "0.75rem",
			paddingInlineEnd: "1.5rem",
			borderRadius: "0.125rem",
			listStyle: "none",
			cursor: "pointer",
		});
		selector(`${trigger}::-webkit-details-marker`, { display: "none" });
		// An arrow that says the line opens. Two borders, so it survives forced colors.
		selector(`${trigger}::after`, {
			content: '""',
			position: "absolute",
			insetBlockStart: "0.375em",
			insetInlineEnd: "0.375rem",
			width: "0.4375rem",
			height: "0.4375rem",
			borderStyle: "solid",
			borderColor: "currentColor",
			borderWidth: "0 1.5px 1.5px 0",
			rotate: "45deg",
		});
		selector(`${summary}[open] > [data-slot="trigger"]::after`, {
			insetBlockStart: "0.625em",
			rotate: "225deg",
		});
		selector(`${trigger}:focus-visible`, {
			outline: `2px solid ${focusColor}`,
			outlineOffset: "2px",
			[FORCED_COLORS]: { outlineColor: "Highlight" },
		});
		selector(`${trigger} > [data-slot="name"]`, { fontWeight: "@font-weight.bold" });
		selector(`${trigger} > [data-slot="problem"]`, {
			display: "block",
			color: "@stepper.error.note.color",
		});

		// Compact: the line, over a row of marks. Opening the line brings back every name and note.
		const horizontal = ".stepper.-orientation-horizontal";
		const row = `${horizontal} > [data-slot="summary"]:not([open]) + [data-slot="list"]`;
		const inRow = `${row} > [data-slot="step"]`;
		selector(`${horizontal} > [data-slot="summary"]`, { [COMPACT]: { display: "block" } });
		selector(row, {
			[COMPACT]: { flexDirection: "row", flexWrap: "wrap", rowGap: "0.5rem" },
		});
		selector(inRow, { [COMPACT]: { flex: "1 0 auto", padding: "0" } });
		selector(`${inRow}:last-child`, { [COMPACT]: { flexGrow: "0" } });
		selector(`${inRow}:not(:last-child)`, { [COMPACT]: { paddingInlineEnd: RING_ROOM } });
		selector(`${inRow}:not(:last-child)::after`, {
			[COMPACT]: {
				insetBlock: "calc(@stepper.marker.size / 2) auto",
				insetInline: `calc(@stepper.marker.size + ${RING_ROOM}) ${RING_ROOM}`,
				borderBlockStartWidth: LINE,
				borderBlockStartStyle: "solid",
				borderBlockStartColor: "@stepper.line.color",
				borderInlineStartWidth: "0",
			},
		});
		const inRowContent = `${inRow} > [data-slot="control"] > [data-slot="content"]`;
		selector(inRowContent, { [COMPACT]: { display: "block" } });
		selector(`${inRowContent} > :is([data-slot="label"], [data-slot="note"])`, {
			[COMPACT]: HIDDEN,
		});

		// With room, a row, with each name under its mark.
		const wide = `${horizontal} > [data-slot="list"]`;
		const wideStep = `${wide} > [data-slot="step"]`;
		const wideControl = `${wideStep} > [data-slot="control"]`;
		const wideContent = `${wideControl} > [data-slot="content"]`;
		selector(wide, { [WIDE]: { flexDirection: "row" } });
		selector(wideStep, { [WIDE]: { flex: "1 1 0", padding: "0 0.25rem" } });
		selector(wideControl, { [WIDE]: { marginInline: "auto", textAlign: "center" } });
		selector(wideContent, {
			[WIDE]: { display: "flex", flexDirection: "column", alignItems: "center" },
		});
		selector(`${wideContent} > [data-slot="label"]`, {
			[WIDE]: { paddingBlockStart: "0.375rem" },
		});
		selector(`${wideStep}:not(:last-child)::after`, {
			[WIDE]: {
				insetBlock: "calc(@stepper.marker.size / 2) auto",
				insetInlineStart: "calc(50% + @stepper.marker.size / 2 + @stepper.gap)",
				width: "calc(100% - @stepper.marker.size - 2 * @stepper.gap)",
				borderBlockStartWidth: LINE,
				borderBlockStartStyle: "solid",
				borderBlockStartColor: "@stepper.line.color",
				borderInlineStartWidth: "0",
			},
		});

		// Forced colors take the fills away, so the outline and the icon tell the states apart.
		selector(
			`${list} > [data-status] > [data-slot="control"] > [data-slot="content"] > [data-slot="marker"]`,
			{
				[FORCED_COLORS]: { borderColor: "currentColor", color: "inherit" },
			},
		);
	},
);
