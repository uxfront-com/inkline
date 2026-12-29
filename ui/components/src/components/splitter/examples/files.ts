import type { SplitterLabels } from "../types.ts";

/** A list of files and the text of the first one, which the Splitter's examples show, in each language. */
interface Files {
	/** Names the handle. */
	label: string;
	/** Names the list. */
	list: string;
	names: Array<string>;
	heading: string;
	text: string;
}

export const english: Files = {
	label: "File list width",
	list: "Files",
	names: ["Opening hours", "Floor plan", "Suppliers for the kitchen", "Menu"],
	heading: "Opening hours",
	text: "We open at 8 on weekdays and at 10 on weekends. The kitchen closes an hour before we do.",
};

export const german: Files & { labels: SplitterLabels } = {
	label: "Breite der Dateiliste",
	list: "Dateien",
	names: ["Öffnungszeiten", "Grundriss", "Küchenlieferanten", "Speisekarte"],
	heading: "Öffnungszeiten",
	text: "Wir öffnen werktags um 8 Uhr und am Wochenende um 10 Uhr. Die Küche schließt eine Stunde früher.",
	labels: {
		value: "{percent}",
		folded: "Eingeklappt",
		decrease: "{label} verkleinern",
		increase: "{label} vergrößern",
	},
};

export const persian: Files & { labels: SplitterLabels } = {
	label: "پهنای فهرست فایل‌ها",
	list: "فایل‌ها",
	names: ["ساعت کار", "نقشهٔ طبقه", "تأمین‌کنندگان", "منو"],
	heading: "ساعت کار",
	text: "روزهای کاری ساعت ۸ و آخر هفته ساعت ۱۰ باز می‌کنیم. آشپزخانه یک ساعت زودتر می‌بندد.",
	labels: {
		value: "{percent}",
		folded: "بسته",
		decrease: "کم کردن {label}",
		increase: "زیاد کردن {label}",
	},
};
