// Text to a color and back, and a color in words. No library, no page and no framework, so the server
// and Astro run it too. It's the Open Components reference's, so fix a bug in how it reads there too.
import type { ColorNaming, ColorParts, ColorWords } from "./types.ts";

/** Red, green, blue and the opacity, from 0 to 1. */
type Rgba = [red: number, green: number, blue: number, alpha: number];
type Rgb = [red: number, green: number, blue: number];

const clamp = (value: number, max = 1) => Math.min(max, Math.max(0, value));

/** Where the panel starts with no color: the purest red, so the first move already shows one. */
export const START: ColorParts = { hue: 0, saturation: 100, brightness: 100, opacity: 100 };

function toRgba({ hue, saturation, brightness, opacity }: ColorParts): Rgba {
	const strength = saturation / 100;
	const value = brightness / 100;
	const channel = (offset: number) => {
		const at = (offset + hue / 60) % 6;
		return value - value * strength * Math.max(0, Math.min(at, 4 - at, 1));
	};
	return [channel(5), channel(3), channel(1), opacity / 100];
}

/** The parts of a color. A gray has no hue and black has no saturation, so those stay as `last` had them. */
function toParts([red, green, blue, alpha]: Rgba, last: ColorParts): ColorParts {
	const max = Math.max(red, green, blue);
	const range = max - Math.min(red, green, blue);
	let { hue } = last;
	if (range > 0) {
		if (max === red) {
			hue = 60 * (((green - blue) / range + 6) % 6);
		} else if (max === green) {
			hue = 60 * ((blue - red) / range + 2);
		} else {
			hue = 60 * ((red - green) / range + 4);
		}
	}
	return {
		hue,
		saturation: max > 0 ? (range / max) * 100 : last.saturation,
		brightness: max * 100,
		opacity: alpha * 100,
	};
}

const byte = (value: number) =>
	Math.round(clamp(value) * 255)
		.toString(16)
		.padStart(2, "0");

/** `#rrggbb`, or `#rrggbbaa` when it isn't opaque. */
export function toHex(parts: ColorParts): string {
	const [red, green, blue, alpha] = toRgba(parts).map(byte);
	return `#${red}${green}${blue}${alpha === "ff" ? "" : alpha}`;
}

// OKLCH, with the matrices of CSS Color 4: https://www.w3.org/TR/css-color-4/#color-conversion-code
const toLinear = (channel: number) =>
	channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
const fromLinear = (channel: number) =>
	channel <= 0.0031308 ? channel * 12.92 : 1.055 * channel ** (1 / 2.4) - 0.055;

type Oklab = [lightness: number, a: number, b: number];

function toOklab(color: Rgb): Oklab {
	const [red, green, blue] = color.map(toLinear) as Rgb;
	const l = Math.cbrt(0.4122214708 * red + 0.5363325363 * green + 0.0514459929 * blue);
	const m = Math.cbrt(0.2119034982 * red + 0.6806995451 * green + 0.1073969566 * blue);
	const s = Math.cbrt(0.0883024619 * red + 0.2817188376 * green + 0.6299787005 * blue);
	return [
		0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
		1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
		0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
	];
}

/** Outside 0 to 1 for a color sRGB can't hold. */
function fromOklab([lightness, a, b]: Oklab): Rgb {
	const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
	const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
	const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
	return [
		fromLinear(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
		fromLinear(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
		fromLinear(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
	];
}

/** A tenth of the least difference people see, as CSS Color 4 has it. Tools round the numbers people copy by less. */
const SLACK = 0.002;

/** The color with each channel cut to what sRGB holds, or nothing when that's another color. */
function cutToSrgb(color: Oklab): Rgb | undefined {
	const cut = fromOklab(color).map((channel) => clamp(channel)) as Rgb;
	const [lightness, a, b] = toOklab(cut);
	return Math.hypot(lightness - color[0], a - color[1], b - color[2]) <= SLACK ? cut : undefined;
}

/** More chroma than any color sRGB has. */
const MAX_CHROMA = 0.5;

/** The closest color sRGB holds: the same lightness and hue, with as much chroma as fits. */
function intoSrgb([lightness, a, b]: Oklab): Rgb {
	let closest: Rgb = [lightness, lightness, lightness];
	let low = 0;
	let high = 1;
	for (let tries = 0; tries < 24; tries += 1) {
		const share = (low + high) / 2;
		const cut = cutToSrgb([lightness, a * share, b * share]);
		if (cut) {
			closest = cut;
			low = share;
		} else {
			high = share;
		}
	}
	return closest;
}

export interface ReadColor {
	parts: ColorParts;
	/** sRGB can't hold it, so `parts` are the closest color that it can. */
	isWide: boolean;
}

const HEX = /^#?([\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/;
const NUMBER = String.raw`([+-]?(?:\d+(?:\.\d*)?|\.\d+))`;
const GAP = " ?[ ,] ?";
const CALL = new RegExp(
	`^(rgb|hsl|oklch)a? ?\\( ?${NUMBER}(%|deg)?${GAP}${NUMBER}(%?)${GAP}${NUMBER}(%|deg)?(?: ?[,/] ?${NUMBER}(%?))? ?\\)$`,
);

/** The color some text says: hex, `rgb()`, `hsl()` or `oklch()`, with commas or spaces. Nothing when it says none. */
export function readColor(text: string, last: ColorParts = START): ReadColor | undefined {
	// A copied color can bring characters nobody sees, like a zero-width space or a direction mark.
	// Spaces are made single first, so a long paste can't slow the match down.
	const typed = text
		.normalize("NFKC")
		.replaceAll(/\p{Cf}/gu, "")
		.replaceAll(/\s+/g, " ")
		.trim()
		.toLowerCase()
		.replace(/ ?;$/, "");
	const digits = HEX.exec(typed)?.[1];
	if (digits) {
		const full = digits.length < 6 ? digits.replaceAll(/./g, "$&$&") : digits;
		const channel = (at: number) => Number.parseInt(full.slice(at, at + 2) || "ff", 16) / 255;
		return {
			parts: toParts([channel(0), channel(2), channel(4), channel(6)], last),
			isWide: false,
		};
	}

	const call = CALL.exec(typed);
	if (!call) {
		return undefined;
	}
	const [, kind, one, oneUnit, two, twoUnit, three, threeUnit, four = "1", fourUnit] = call;
	const [first, second, third, fourth] = [
		Number(one),
		Number(two),
		Number(three),
		Number(four),
	] as const;
	if (![first, second, third, fourth].every(Number.isFinite)) {
		return undefined;
	}
	const alpha = clamp(fourUnit ? fourth / 100 : fourth);

	if (kind === "rgb") {
		if (oneUnit === "deg" || threeUnit === "deg") {
			return undefined;
		}
		const channel = (value: number, unit?: string) => clamp(value / (unit ? 100 : 255));
		return {
			parts: toParts(
				[channel(first, oneUnit), channel(second, twoUnit), channel(third, threeUnit), alpha],
				last,
			),
			isWide: false,
		};
	}
	if (kind === "hsl") {
		if (oneUnit === "%" || threeUnit === "deg") {
			return undefined;
		}
		const lightness = clamp(third / 100);
		const brightness = lightness + clamp(second / 100) * Math.min(lightness, 1 - lightness);
		// It says its own hue, a gray's too.
		const parts = {
			hue: ((first % 360) + 360) % 360,
			saturation: brightness ? 200 * (1 - lightness / brightness) : last.saturation,
			brightness: brightness * 100,
			opacity: alpha * 100,
		};
		return { parts, isWide: false };
	}
	if (oneUnit === "deg" || threeUnit === "%") {
		return undefined;
	}
	const lightness = clamp(oneUnit ? first / 100 : first);
	// `100%` of the chroma is 0.4, as in CSS.
	const chroma = clamp(twoUnit ? (second * 0.4) / 100 : second, MAX_CHROMA);
	const angle = (third * Math.PI) / 180;
	const asked: Oklab = [lightness, chroma * Math.cos(angle), chroma * Math.sin(angle)];
	const cut = cutToSrgb(asked);
	const [red, green, blue] = (cut ?? intoSrgb(asked)).map(
		// The nearest byte, so a gray is a gray, with no hue left over from the sums.
		(channel) => Math.round(channel * 255) / 255,
	) as Rgb;
	return { parts: toParts([red, green, blue, alpha], last), isWide: !cut };
}

/** Where each hue starts, in degrees of OKLCH. */
const HUES: Array<[from: number, word: keyof ColorWords]> = [
	[0, "pink"],
	[15, "red"],
	[48, "orange"],
	[94, "yellow"],
	[135, "green"],
	[175, "cyan"],
	[230, "blue"],
	[290, "purple"],
	[320, "magenta"],
	[349, "pink"],
];

function lightnessWord(lightness: number): keyof ColorWords | undefined {
	if (lightness < 0.3) {
		return "veryDark";
	}
	if (lightness < 0.5) {
		return "dark";
	}
	if (lightness >= 0.85) {
		return "veryLight";
	}
	return lightness >= 0.7 ? "light" : undefined;
}

function chromaWord(chroma: number, lightness: number): keyof ColorWords | undefined {
	if (chroma < 0.1) {
		return lightness >= 0.7 ? "pale" : "grayish";
	}
	return chroma >= 0.15 ? "vibrant" : undefined;
}

type NameParts = Partial<Record<"lightness" | "chroma" | "hue", keyof ColorWords>>;

/** The words for a color. The limits follow React Aria's: https://react-aria.adobe.com/blog/accessible-color-descriptions */
function wordsFor(parts: ColorParts): NameParts {
	const [red, green, blue] = toRgba(parts);
	const [lightness, a, b] = toOklab([red, green, blue]);
	const chroma = Math.hypot(a, b);
	const hue = ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360;
	if (chroma < 0.01) {
		if (lightness > 0.995) {
			return { hue: "white" };
		}
		return lightness < 0.05
			? { hue: "black" }
			: { hue: "gray", lightness: lightnessWord(lightness) };
	}
	const word = HUES.filter(([from]) => hue >= from).at(-1)?.[1] ?? "pink";
	if (word === "orange") {
		// A dark orange is what people call brown, and orange itself is lighter than the other hues.
		return lightness < 0.68
			? { hue: "brown", lightness: lightnessWord(lightness), chroma: chromaWord(chroma, lightness) }
			: {
					hue: "orange",
					lightness: lightnessWord(lightness - 0.13),
					chroma: chromaWord(chroma, lightness),
				};
	}
	return { hue: word, lightness: lightnessWord(lightness), chroma: chromaWord(chroma, lightness) };
}

export const percent = (value: number, locale: string) =>
	new Intl.NumberFormat(locale, { style: "percent" }).format(Math.round(value) / 100);
export const degrees = (value: number, locale: string) =>
	new Intl.NumberFormat(locale, { style: "unit", unit: "degree", unitDisplay: "narrow" }).format(
		Math.round(value),
	);

/** A color in a few plain words, like "dark vibrant blue", or "vibrant blue, 50% opacity". */
export function nameOf(parts: ColorParts, naming: ColorNaming, locale: string): string {
	const words = wordsFor(parts);
	const word = (which: keyof NameParts) => {
		const key = words[which];
		return key ? naming.words[key] : "";
	};
	const name = naming.name
		.replace("{lightness}", () => word("lightness"))
		.replace("{chroma}", () => word("chroma"))
		.replace("{hue}", () => word("hue"))
		.replaceAll(/\s+/g, " ")
		.trim();
	if (byte(parts.opacity / 100) === "ff") {
		return name;
	}
	// It isn't opaque, so it never says 100%.
	const opacity = percent(Math.min(parts.opacity, 99), locale);
	return naming.translucent.replace("{color}", () => name).replace("{opacity}", () => opacity);
}

/** The purest color of a hue, for the hue's own words. */
export const pureHue = (hue: number): ColorParts => ({ ...START, hue });
