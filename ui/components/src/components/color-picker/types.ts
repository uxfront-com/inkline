import type { ColorPickerRecipeProps, InputRecipeProps } from "../../recipes.ts";

/** A color as the panel moves it: its hue from 0 to 360, and the rest from 0 to 100. Hex can't say the hue of a gray. */
export interface ColorParts {
	hue: number;
	saturation: number;
	brightness: number;
	opacity: number;
}

/** A color people can pick with one press. */
export interface ColorSwatch {
	/** The color, as `#rrggbb`, or `#rrggbbaa` with `alpha`. */
	value: string;
	/** Its name, like "Leaf", which screen readers read in place of the hex. */
	label: string;
}

/** The words that make up a color's name. */
export interface ColorWords {
	veryDark: string;
	dark: string;
	light: string;
	veryLight: string;
	grayish: string;
	pale: string;
	vibrant: string;
	white: string;
	gray: string;
	black: string;
	brown: string;
	pink: string;
	red: string;
	orange: string;
	yellow: string;
	green: string;
	cyan: string;
	blue: string;
	purple: string;
	magenta: string;
}

/** How a color is said: its words, and the two sentences they go in. */
export interface ColorNaming {
	/** How the words go together. "{lightness} {chroma} {hue}" by default, and another language can put them in another order. */
	name: string;
	/** A color that isn't opaque. "{color}, {opacity} opacity" by default. */
	translucent: string;
	words: ColorWords;
}

/** The Color Picker's words, in the language of `locale`. `{color}` is where a color goes. */
export interface ColorPickerLabels extends Omit<ColorNaming, "words"> {
	/** Names the button before there's a color, and the popup. "Choose color" by default. */
	open: string;
	/** Names the button once there's a color. "Change color, {color}" by default. */
	change: string;
	/** Names the popup's close button. "Close" by default. */
	close: string;
	/** Names the square. "Saturation and brightness" by default. */
	area: string;
	/** Names the square's first slider. "Saturation" by default. */
	saturation: string;
	/** Names the square's second slider. "Brightness" by default. */
	brightness: string;
	/** Names the hue's track. "Hue" by default. */
	hue: string;
	/** Names the opacity's track. "Opacity" by default. */
	opacity: string;
	/** Names the set of swatches. "Swatches" by default. */
	swatches: string;
	/** Names the eyedropper's button. "Pick a color from the screen" by default. */
	eyedropper: string;
	/** Shows under an empty field. "For example, {color}" by default. */
	example: string;
	/** The error for text that isn't a color. "Enter a color like {color}" by default. */
	notColor: string;
	/** The error for a color with opacity, when `alpha` is off. "Enter a color with no opacity, like {color}" by default. */
	noOpacity: string;
	/** Shows for a color outside sRGB, which became the closest one inside. "The closest color a screen can show everywhere: {color}" by default. */
	closest: string;
	/** The words of a color's name, like `{ blue: "Blau" }`. Each one left out stays in English. */
	words: Partial<ColorWords>;
}

/** What the panel and the whole Color Picker share. */
interface ColorPickerSharedProps extends Pick<ColorPickerRecipeProps, "size"> {
	/** People can set the opacity too, on a track of its own, and the value can be `#rrggbbaa`. */
	alpha?: boolean;
	/** A short set of colors to pick with one press, under the panel. */
	swatches?: Array<ColorSwatch>;
	/** A button that picks a color from the screen. It shows only where the browser can. */
	eyedropper?: boolean;
	/** The language of the numbers, and the one the line under the field says it's in. */
	locale?: string;
	disabled?: boolean;
	/** Its own words, for any language but English. Each one left out stays in English. */
	labels?: Partial<ColorPickerLabels>;
}

/** The classes of the headless panel's own parts. Its root takes `class` itself. */
export interface ColorPickerPanelClasses {
	/** The row that holds the square and the tracks. */
	surfaces?: string;
	square?: string;
	/** Each track, the hue's and the opacity's. */
	track?: string;
	/** Each thumb, on the square and the tracks. */
	thumb?: string;
}

export interface ColorPickerPanelBaseProps extends ColorPickerSharedProps {
	/** The parts' ids start with it. In a Color Picker, it's the field's. */
	id: string;
	/** A class for each part of it that takes one. */
	classes?: ColorPickerPanelClasses;
}

/** What both Color Pickers take. */
interface ColorPickerFieldProps extends ColorPickerSharedProps {
	/** The text field's id, which a `<label for>` points at. The other parts' ids start with it. */
	id: string;
	/** The form sends the color under this name, as the same hex. */
	name?: string;
	/** The id of the form it belongs to, when it isn't inside it. */
	form?: string;
	/** The panel is in the page, with no button and no popup. */
	inline?: boolean;
	/** The form can't be sent while it's empty. */
	required?: boolean;
	/** People can read the color and not change it. Its form still sends it. */
	readonly?: boolean;
	/** Names the text field, when there's no visible label to point at it. */
	ariaLabel?: string;
	/** The id of a visible label, exposed as `aria-labelledby` on the text field. */
	ariaLabelledby?: string;
	/** The ids of what describes it, like a hint. The line under the field comes after them. */
	ariaDescribedby?: string;
	/** Marks it as wrong for a reason only the page knows, like a color its server refused. */
	ariaInvalid?: boolean;
}

/** The classes of the headless Color Picker's own parts. Its root takes `class` itself. */
export interface ColorPickerClasses {
	/** The part around the button and the text, which draws the field's one border. */
	field?: string;
}

export interface ColorPickerBaseProps extends ColorPickerFieldProps {
	/** A class for each part of it that takes one. */
	classes?: ColorPickerClasses;
}

export interface ColorPickerProps
	extends ColorPickerFieldProps, Pick<InputRecipeProps, "color" | "variant"> {}
