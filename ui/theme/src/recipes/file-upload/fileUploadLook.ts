import { FIELD_MUTED_TEXT, fieldSurfaceCompoundVariants } from "../input/createFieldRecipe";

/** The variants the area takes. There's no `ghost`, since an area with no edge can't show where to drop. */
export const fileUploadVariants = ["default", "soft"] as const;
export const fileUploadColors = ["light", "dark", "neutral"] as const;

/** What each size sets, by the tokens' names without `file-upload.`. The text and the corners are the Input's. */
export const fileUploadSizes = {
	xs: {
		"font-size": "@font-size.xs",
		radius: "@border-radius.sm",
		"area.height": "4.25rem",
		"area.padding": "0.5rem",
		"icon.size": "1rem",
		"message.font-size": "@font-size.xs",
		"item.padding": "0.375rem",
		"preview.size": "2rem",
	},
	sm: {
		"font-size": "@font-size.xs",
		radius: "@border-radius.sm",
		"area.height": "5rem",
		"area.padding": "0.625rem",
		"icon.size": "1.25rem",
		"message.font-size": "@font-size.sm",
		"item.padding": "0.5rem",
		"preview.size": "2.5rem",
	},
	md: {
		"font-size": "@font-size.sm",
		radius: "@border-radius.md",
		"area.height": "5.5rem",
		"area.padding": "0.75rem",
		"icon.size": "1.25rem",
		"message.font-size": "@font-size.sm",
		"item.padding": "0.5rem",
		"preview.size": "2.5rem",
	},
	lg: {
		"font-size": "@font-size.md",
		radius: "@border-radius.md",
		"area.height": "6.25rem",
		"area.padding": "0.875rem",
		"icon.size": "1.5rem",
		"message.font-size": "@font-size.sm",
		"item.padding": "0.625rem",
		"preview.size": "3rem",
	},
	xl: {
		"font-size": "@font-size.md",
		radius: "@border-radius.lg",
		"area.height": "7rem",
		"area.padding": "1rem",
		"icon.size": "1.5rem",
		"message.font-size": "@font-size.sm",
		"item.padding": "0.75rem",
		"preview.size": "3.5rem",
	},
};

/**
 * How strong the focus color is behind files that are over the area, in percent. With the standard's 8,
 * the words and the button's edge lose their contrast on the `soft` areas.
 */
export const DRAGGING_TINT = 5;

/** The colors it draws outside the area, on the page, and in it. `fileUploadContrast.test.ts` measures them. */
export const fileUploadLook = {
	/** In the area: the icon and the words about dropping. */
	muted: FIELD_MUTED_TEXT,
	/** On the page: a file's name, and "Uploaded". */
	text: "@color.text",
	/** On the page: a file's size. It's the Field's hint. */
	size: "@color.text-weak",
	/** On the page: the message, and what went wrong with a file. They're the Field's. */
	error: "@color.error",
	errorDark: "@color.error-400",
	/** The area's edge with an error. It's the Input's. */
	invalid: "@color.error",
};

/** The area's colors in one theme: the Input's own. */
export interface FileUploadSurface {
	background: string;
	text: string;
	edge: string;
	hoverEdge: string;
}

/** What the Input's surface sets in one state. */
type Surface = Partial<Record<"background" | "borderColor" | "color", string>>;
type Surfaces = Surface &
	Record<"&:hover-capable:hover" | "&:dark" | "&:dark:hover-capable:hover", Surface>;

const surfaceOf = (rest: Surface, hover: Surface): FileUploadSurface => ({
	background: rest.background ?? "",
	text: rest.color ?? "",
	edge: rest.borderColor ?? "",
	hoverEdge: hover.borderColor ?? "",
});

/** The area's colors, for each color and variant, in both themes. */
export const fileUploadSurfaces = fieldSurfaceCompoundVariants().flatMap(({ match, css }) => {
	const color = fileUploadColors.find((name) => name === match.color);
	const variant = fileUploadVariants.find((name) => name === match.variant);
	if (!color || !variant) {
		return [];
	}
	const surfaces = css as Surfaces;
	return [
		{
			color,
			variant,
			light: surfaceOf(surfaces, surfaces["&:hover-capable:hover"]),
			dark: surfaceOf(surfaces["&:dark"], surfaces["&:dark:hover-capable:hover"]),
		},
	];
});
