import type { CarouselLabels } from "../types.ts";

/** Draws a picture as an address an `<img>` takes, so the examples download nothing. */
const picture = (shapes: string) =>
	`data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 90">${shapes}</svg>`)}`;

/** The rooms of a flat, which the examples show, by the slides' values. */
export const PICTURES: Record<string, string> = {
	kitchen: picture(
		'<path fill="#d5e8d4" d="M0 0h160v90H0z"/><path fill="#bfe3f5" stroke="#fff" stroke-width="3" d="M56 12h48v28H56z"/><path stroke="#fff" stroke-width="3" d="M80 12v28"/><path fill="#4b7f5c" d="M12 54h136v36H12z"/><path fill="#f2ede1" d="M8 50h144v6H8z"/><path stroke="#365f44" stroke-width="2" d="M46 58v32M80 58v32M114 58v32"/>',
	),
	hall: picture(
		'<path fill="#f3e6d3" d="M0 0h160v90H0z"/><path fill="#c9a77c" d="M0 78h160v12H0z"/><path fill="#b5403a" d="M60 18h40v60H60z"/><circle cx="92" cy="50" r="2.5" fill="#f6d98f"/><path stroke="#7a5b3a" stroke-width="3" d="M118 30h32M124 30v7M134 30v7M144 30v7"/><path fill="#3f6b94" d="M121 37h8l3 26h-14z"/>',
	),
	bathroom: picture(
		'<path fill="#cfe6ec" d="M0 0h160v90H0z"/><path fill="#9dbfc9" d="M0 78h160v12H0z"/><circle cx="80" cy="25" r="16" fill="#eef9fc" stroke="#6d98a5" stroke-width="3"/><path fill="#fff" d="M34 52h92v10c0 12-8 18-20 18H54c-12 0-20-6-20-18z"/><path fill="none" stroke="#6d98a5" stroke-width="3" d="M116 52V40h-9"/>',
	),
	garden: picture(
		'<path fill="#bfe3f5" d="M0 0h160v90H0z"/><path fill="#7db36a" d="M0 60h160v30H0z"/><path fill="#7a5b3a" d="M46 40h8v28h-8z"/><circle cx="50" cy="30" r="20" fill="#3f7d46"/><path stroke="#fff" stroke-width="4" d="M84 50v20M98 50v20M112 50v20M126 50v20M140 50v20M154 50v20M80 57h80"/>',
	),
	attic: picture(
		'<path fill="#e9d9c3" d="M0 0h160v90H0z"/><path fill="#a8764e" d="M0 0h160v8L96 0H64L0 56z"/><path fill="#a8764e" d="M160 0v56L96 0z"/><path fill="#bfe3f5" stroke="#fff" stroke-width="3" d="M68 14h24v20H68z"/><path fill="#5a4a7a" d="M44 60h76v18H44z"/><path fill="#fff" d="M44 54h22v10H44z"/><path stroke="#5b3d26" stroke-width="4" d="M42 48v36M122 58v26"/>',
	),
};

/** What one room says in a language. */
interface RoomText {
	/** What the picture shows. */
	alt: string;
	/** What the link under it says. */
	link: string;
}
interface Language {
	heading: string;
	slides: Array<{ value: string; label: string }>;
	rooms: Record<string, RoomText>;
	labels?: CarouselLabels;
}

export const english: Language = {
	heading: "Photos of the flat",
	slides: [
		{ value: "kitchen", label: "Kitchen" },
		{ value: "hall", label: "Hall" },
		{ value: "bathroom", label: "Bathroom" },
		{ value: "garden", label: "Garden" },
		{ value: "attic", label: "Attic" },
	],
	rooms: {
		kitchen: { alt: "A green kitchen with a window over the sink", link: "See the kitchen" },
		hall: { alt: "A hall with a red door and a coat rack", link: "See the hall" },
		bathroom: { alt: "A white bath under a round mirror", link: "See the bathroom" },
		garden: { alt: "A garden with one tree and a low fence", link: "See the garden" },
		attic: { alt: "An attic with a bed under a sloped roof", link: "See the attic" },
	},
};

export const german: Language = {
	heading: "Fotos der Wohnung",
	slides: [
		{ value: "kitchen", label: "Küche" },
		{ value: "hall", label: "Eingangsbereich" },
		{ value: "bathroom", label: "Badezimmer" },
		{ value: "garden", label: "Garten" },
		{ value: "attic", label: "Dachgeschoss" },
	],
	rooms: {
		kitchen: { alt: "Eine grüne Küche mit einem Fenster über der Spüle", link: "Küche ansehen" },
		hall: {
			alt: "Ein Eingangsbereich mit roter Tür und Garderobe",
			link: "Eingangsbereich ansehen",
		},
		bathroom: {
			alt: "Eine weiße Badewanne unter einem runden Spiegel",
			link: "Badezimmer ansehen",
		},
		garden: { alt: "Ein Garten mit einem Baum und einem niedrigen Zaun", link: "Garten ansehen" },
		attic: {
			alt: "Ein Dachgeschoss mit einem Bett unter der Schräge",
			link: "Dachgeschoss ansehen",
		},
	},
	labels: {
		previous: "Zurück",
		next: "Weiter",
		slides: "Bilder",
		count: "{current} von {total}",
		changed: "{label}, {count}",
	},
};

export const persian: Language = {
	heading: "عکس‌های آپارتمان",
	slides: [
		{ value: "kitchen", label: "آشپزخانه" },
		{ value: "hall", label: "راهرو" },
		{ value: "bathroom", label: "حمام" },
		{ value: "garden", label: "باغچه" },
		{ value: "attic", label: "اتاق زیرشیروانی" },
	],
	rooms: {
		kitchen: { alt: "آشپزخانه‌ای سبز با پنجره‌ای بالای سینک", link: "دیدن آشپزخانه" },
		hall: { alt: "راهرویی با در قرمز و جالباسی", link: "دیدن راهرو" },
		bathroom: { alt: "وان سفید زیر آینه‌ای گرد", link: "دیدن حمام" },
		garden: { alt: "باغچه‌ای با یک درخت و نرده‌ای کوتاه", link: "دیدن باغچه" },
		attic: { alt: "اتاقی با تخت زیر سقف شیب‌دار", link: "دیدن اتاق زیرشیروانی" },
	},
	labels: {
		previous: "قبلی",
		next: "بعدی",
		slides: "اسلایدها",
		count: "{current} از {total}",
		changed: "{label}، {count}",
	},
};
