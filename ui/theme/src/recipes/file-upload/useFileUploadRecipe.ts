import { createUseRecipe } from "@styleframe/theme";

import {
	DRAGGING_TINT,
	fileUploadColors,
	fileUploadLook,
	fileUploadSizes,
	fileUploadSurfaces,
	fileUploadVariants,
} from "./fileUploadLook";
import type { FileUploadSurface } from "./fileUploadLook";

const sizes = ["xs", "sm", "md", "lg", "xl"] as const;

/** The height a finger needs on a touch screen. */
const MIN_TOUCH_TARGET = "2.75rem";

/** A dark theme around it, as Styleframe's `dark` modifier reads it. */
const DARK = ':is(.dark-theme, [data-theme="dark"])';

/** The neutral `default` area's, in the light theme, for a root with no other class. */
const defaultSurface: FileUploadSurface = {
	background: "@color.white",
	text: "@color.text",
	edge: "@color.gray-450",
	hoverEdge: "@color.gray-500",
};

const slot = (name: string) => `[data-slot="${name}"]`;

const areaTokens = ({ background, text, edge, hoverEdge }: FileUploadSurface) => ({
	"area.background": background,
	"area.color": text,
	"area.border-color": edge,
	"area.hover.border-color": hoverEdge,
});

/**
 * File Upload recipe: the area people drop files on, the message under it and a row for each file. The
 * Buttons and the Progress in it keep their own recipes. `color` and `variant` draw the area as the
 * Input's do, and the message and the rows are on the page, in its colors. `size` sets all three.
 *
 * It styles every part from the root, by the `data-slot` `IFileUpload` renders, and reads each state from
 * the attribute that exposes it. The look goes through `--file-upload--…` tokens, each set at zero
 * specificity, so a single class of yours that sets one wins.
 */
export const useFileUploadRecipe = createUseRecipe(
	"file-upload",
	{
		base: {},
		variants: {
			color: {
				light: {},
				dark: {},
				neutral: {},
			},
			variant: {
				default: {},
				soft: {},
			},
			size: {
				xs: {},
				sm: {},
				md: {},
				lg: {},
				xl: {},
			},
		},
		// Hook classes, which the tokens in `setup` read.
		compoundVariants: [
			...fileUploadColors.map((color) => ({ match: { color }, className: `-color-${color}` })),
			...fileUploadVariants.map((variant) => ({
				match: { variant },
				className: `-variant-${variant}`,
			})),
			...sizes.map((size) => ({ match: { size }, className: `-size-${size}` })),
		],
		defaultVariants: {
			color: "neutral",
			variant: "default",
			size: "md",
		},
	},
	(s) => {
		const { selector, variable } = s;

		// Projects that replace the default colors may not define `color.focus`, so what marks focus and
		// files over the area falls back to the primary color it references.
		const focusColor = s.root.variables.some((v) => v.name === "color.focus")
			? "@color.focus"
			: "@color.primary";

		const defaults = {
			...fileUploadSizes.md,
			...areaTokens(defaultSurface),
			"area.dragging.border-color": focusColor,
			"area.dragging.background": `color-mix(in srgb, ${focusColor} ${DRAGGING_TINT}%, @file-upload.area.background)`,
			"area.invalid.border-color": fileUploadLook.invalid,
			"icon.color": fileUploadLook.muted,
			"hint.color": fileUploadLook.muted,
			"message.color": fileUploadLook.error,
			"item.border-color": `color-mix(in srgb, ${fileUploadLook.text} 20%, transparent)`,
			"item.size.color": fileUploadLook.size,
		};
		type Token = keyof typeof defaults;
		const tokens = Object.fromEntries(
			(Object.entries(defaults) as Array<[Token, string]>).map(([name, value]) => [
				name,
				variable(`file-upload.${name}`, value, { default: true }),
			]),
		) as Record<Token, ReturnType<typeof variable>>;
		/** Sets each token in `values` on `target`. */
		const set = (target: string, values: Partial<Record<Token, string>>) =>
			selector(target, ({ variable }) => {
				for (const [name, value] of Object.entries(values) as Array<[Token, string]>) {
					variable(tokens[name], value);
				}
			});

		set(":where(.file-upload)", defaults);
		set(`:where(${DARK} .file-upload)`, { "message.color": fileUploadLook.errorDark });
		for (const size of sizes.filter((size) => size !== "md")) {
			set(`:where(.file-upload.-size-${size})`, {
				...fileUploadSizes[size],
			});
		}
		for (const { color, variant, light, dark } of fileUploadSurfaces) {
			const drawn = `.file-upload.-color-${color}.-variant-${variant}`;
			set(`:where(${drawn})`, areaTokens(light));
			set(`:where(${DARK} ${drawn})`, areaTokens(dark));
		}
		// With more contrast, the lines and the quieter text take the text color at full strength.
		selector(":where(.file-upload)", {
			"@media (prefers-contrast: more)": {
				"--file-upload--area--border-color": "@file-upload.area.color",
				"--file-upload--area--hover--border-color": "@file-upload.area.color",
				"--file-upload--icon--color": "currentColor",
				"--file-upload--hint--color": "currentColor",
				"--file-upload--item--border-color": "currentColor",
				"--file-upload--item--size--color": "currentColor",
			},
		});

		const root = ".file-upload";
		const area = `${root} > ${slot("area")}`;
		const icon = `${area} > ${slot("icon")}`;
		const hint = `${area} > ${slot("hint")}`;
		const native = `${root} > ${slot("control")}:not([hidden])`;
		const message = `${root} > ${slot("message")}`;
		const list = `${root} > ${slot("list")}`;
		const item = `${list} > ${slot("item")}`;
		const disabled = `${root}:has(> ${slot("control")}:disabled)`;

		selector(root, {
			display: "grid",
			gridTemplateColumns: "minmax(0, 1fr)",
			gap: "0.5rem",
			boxSizing: "border-box",
			width: "100%",
			minWidth: "0",
			color: fileUploadLook.text,
			fontSize: "@file-upload.font-size",
			lineHeight: "1.25",
		});

		// The area, and the browser's own field before the script. They share a box, so nothing on the page
		// moves as one takes the other's place.
		selector(`${area}, ${native}`, {
			boxSizing: "border-box",
			width: "100%",
			minWidth: "0",
			// A minimum rather than a height, so it grows with larger text.
			minHeight: "@file-upload.area.height",
			margin: "0",
			padding: "@file-upload.area.padding",
			border: "2px dashed @file-upload.area.border-color",
			borderRadius: "@file-upload.radius",
			background: "@file-upload.area.background",
			color: "@file-upload.area.color",
		});
		selector(area, {
			display: "flex",
			flexWrap: "wrap",
			alignItems: "center",
			alignContent: "center",
			justifyContent: "center",
			gap: "0.25rem 0.75rem",
			cursor: "pointer",
			// No delay or double-tap zoom on a tap.
			touchAction: "manipulation",
		});
		selector(native, {
			fontFamily: "inherit",
			fontSize: "inherit",
			// Centers the browser's button and its text, which sit on one line.
			lineHeight: "calc(@file-upload.area.height - 2 * @file-upload.area.padding - 4px)",
		});
		selector(`${root} > ${slot("control")}[hidden]`, {
			display: "none",
		});
		// Before the script, a read-only one has the list alone too.
		selector(`${root}[data-readonly] > ${slot("control")}`, {
			display: "none",
		});
		selector(icon, {
			display: "inline-flex",
			flex: "none",
			width: "@file-upload.icon.size",
			height: "@file-upload.icon.size",
			color: "@file-upload.icon.color",
		});
		selector(`${icon} > *`, {
			width: "100%",
			height: "100%",
		});
		selector(hint, {
			color: "@file-upload.hint.color",
			// A finger can't drag a file in, and the words about it would only get in the way.
			"@media (pointer: coarse)": {
				display: "none",
			},
		});

		// It's there while it's empty, for the button's description to point at, and takes no room.
		selector(`${message}:not(:has(> p))`, {
			position: "absolute",
		});
		selector(`${message} > p`, {
			margin: "0",
			color: "@file-upload.message.color",
			fontSize: "@file-upload.message.font-size",
			lineHeight: "1.5",
			overflowWrap: "anywhere",
		});

		// The rows. The picture and the button stand beside what's said about the file.
		selector(list, {
			display: "grid",
			gap: "0.375rem",
			margin: "0",
			padding: "0",
			listStyle: "none",
		});
		selector(item, {
			display: "grid",
			gridTemplateColumns: "auto minmax(0, 1fr) auto",
			alignItems: "start",
			boxSizing: "border-box",
			margin: "0",
			padding: "@file-upload.item.padding",
			border: "1px solid @file-upload.item.border-color",
			borderRadius: "@file-upload.radius",
			// A finger's hit area is 44px tall, so a row is too, and two buttons never share one.
			"@media (any-pointer: coarse)": {
				minHeight: MIN_TOUCH_TARGET,
			},
		});
		// The Buttons and the Progress are components, which Angular puts in a host element of their own, so
		// none of these has a child combinator before one.
		const inItem = (...names: Array<string>) =>
			names.map((name) => `${item} ${slot(name)}`).join(", ");
		selector(inItem("preview"), {
			// Beside every row the others take.
			gridArea: "1 / 1 / span 5",
			width: "@file-upload.preview.size",
			height: "@file-upload.preview.size",
			// The parts bring their own space, so a row with no picture leaves none for it.
			marginInlineEnd: "0.5rem",
			borderRadius: "calc(@file-upload.radius / 2)",
			objectFit: "cover",
		});
		// Each on a line of its own, so larger text or a longer language never breaks a word of "Uploaded",
		// which comes where the bar was.
		selector(inItem("name", "size", "progress", "status", "error", "retry"), {
			gridColumn: "2",
		});
		selector(inItem("name"), {
			justifySelf: "start",
			// It wraps and is never cut, since its end says what kind of file it is.
			overflowWrap: "anywhere",
			color: "inherit",
			fontWeight: "@font-weight.medium",
		});
		selector(`${item} > a${slot("name")}`, {
			borderRadius: "0.125rem",
			textDecorationLine: "underline",
			textUnderlineOffset: "0.25em",
			"&:focus-visible": {
				outline: `2px solid ${focusColor}`,
				outlineOffset: "2px",
			},
		});
		selector(inItem("size", "status", "error"), {
			fontSize: "@file-upload.message.font-size",
			lineHeight: "1.5",
		});
		selector(inItem("size"), {
			color: "@file-upload.item.size.color",
		});
		selector(inItem("progress"), {
			marginBlock: "0.375rem 0.25rem",
		});
		selector(inItem("error"), {
			color: "@file-upload.message.color",
			overflowWrap: "anywhere",
		});
		selector(inItem("retry"), {
			justifySelf: "start",
			maxWidth: "100%",
			marginBlockStart: "0.375rem",
			overflowWrap: "anywhere",
		});
		selector(inItem("remove"), {
			gridArea: "1 / 3 / span 5",
			marginInlineStart: "0.5rem",
		});

		// States. Each reads the attribute that exposes it.
		selector(`${root}:not(:has(> ${slot("control")}:disabled)) > ${slot("area")}:hover`, {
			"@media (hover: hover)": {
				borderColor: "@file-upload.area.hover.border-color",
			},
		});
		const invalid = `:has(> ${slot("control")}[aria-invalid="true"])`;
		selector(
			`${root}${invalid} > ${slot("area")}, ${root}${invalid} > ${slot("area")}:hover, ${native}[aria-invalid="true"]`,
			{
				borderColor: "@file-upload.area.invalid.border-color",
			},
		);
		// The line turns solid along with its color, so nobody has to tell two colors apart. The attribute
		// is there three times, so it also wins over an error.
		const dragging = `${root}[data-dragging][data-dragging][data-dragging] > ${slot("area")}`;
		selector(dragging, {
			borderStyle: "solid",
			borderColor: "@file-upload.area.dragging.border-color",
			background: "@file-upload.area.dragging.background",
		});
		// The Buttons in it fade by themselves.
		selector(`${disabled} > ${slot("area")}`, {
			borderColor: "color-mix(in srgb, @file-upload.area.border-color 50%, transparent)",
			cursor: "not-allowed",
		});
		selector(`${disabled} > ${slot("area")} > ${slot("icon")}, ${native}:disabled`, {
			opacity: "0.5",
		});
		// A drop does nothing here, so nothing says it would.
		selector(`${disabled} > ${slot("area")} > ${slot("hint")}`, {
			display: "none",
		});

		// Forced colors swap in the system's colors, so the states that rest on one name theirs.
		selector(dragging, {
			"@media (forced-colors: active)": {
				borderColor: "Highlight",
			},
		});
		selector(`${item} > a${slot("name")}:focus-visible`, {
			"@media (forced-colors: active)": {
				outlineColor: "Highlight",
			},
		});
		selector(`${disabled} > ${slot("area")}`, {
			"@media (forced-colors: active)": {
				borderColor: "GrayText",
			},
		});
		selector(`${disabled} > ${slot("area")} > ${slot("icon")}`, {
			"@media (forced-colors: active)": {
				color: "GrayText",
				opacity: "1",
			},
		});
	},
);
