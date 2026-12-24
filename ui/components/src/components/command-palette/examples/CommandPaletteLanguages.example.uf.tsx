import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import ICommandPalette from "../styled/ICommandPalette.uf.tsx";
import type { CommandGroup } from "../types.ts";

const germanCommands: Array<CommandGroup> = [
	{
		label: "Projekt",
		commands: [
			{ value: "new", label: "Neues Projekt anlegen", shortcut: "Strg+Umschalt+N" },
			{
				value: "notifications",
				label: "Benachrichtigungseinstellungen für alle Projektmitglieder zurücksetzen",
			},
			{
				value: "assign",
				label: "Zuweisen an…",
				page: [
					{ value: "ada", label: "Ada Lovelace" },
					{ value: "grace", label: "Grace Hopper" },
				],
			},
		],
	},
];
const arabicCommands: Array<CommandGroup> = [
	{
		label: "المشروع",
		commands: [
			{ value: "new", label: "مشروع جديد", shortcut: "Ctrl+N" },
			{ value: "duplicate", label: "تكرار المشروع" },
			{
				value: "assign",
				label: "إسناد إلى…",
				page: [
					{ value: "ada", label: "آدا لوفلايس" },
					{ value: "grace", label: "غريس هوبر" },
				],
			},
		],
	},
];

// The frame around an embed is as tall as its content, and the palette opens inside it, so the example
// has a height of its own.
/**
 * Every string comes from a prop. The German palette wraps a long name, and the Arabic one reads from
 * right to left, with the Back button's arrow turned.
 *
 * @category Components/Overlays/Command Palette
 */
export default function CommandPaletteLanguages() {
	const german = ref(false);
	const arabic = ref(false);
	const said = ref("");

	return (
		<div class="_display:flex _flex-direction:column _align-items:center _justify-content:center _gap:sm _min-height:[30rem]">
			<div class="_display:flex _flex-wrap:wrap _justify-content:center _gap:sm">
				<IButton lang="de" label="Befehle suchen" onClick={() => (german.value = true)} />
				<IButton lang="ar" dir="rtl" label="البحث عن أمر" onClick={() => (arabic.value = true)} />
			</div>
			<p role="status" class="_margin:0 _min-height:[1.25rem] _font-size:sm _color:text-weak">
				{said.value}
			</p>
			<ICommandPalette
				id="german-commands"
				lang="de"
				title="Befehle"
				label="Befehle suchen"
				openShortcut=""
				closeLabel="Schließen"
				backLabel="Zurück"
				emptyLabel="Keine Befehle gefunden"
				loadingLabel="Befehle werden geladen"
				resultLabel="{count} Befehl"
				resultsLabel="{count} Befehle"
				commands={germanCommands}
				v-model:open={german.value}
				onRun={() => (said.value = "Erledigt")}
			/>
			<ICommandPalette
				id="arabic-commands"
				lang="ar"
				dir="rtl"
				title="الأوامر"
				label="البحث عن أمر"
				openShortcut=""
				closeLabel="إغلاق"
				backLabel="رجوع"
				emptyLabel="لا توجد أوامر"
				loadingLabel="جارٍ تحميل الأوامر"
				resultLabel="عدد الأوامر: {count}"
				resultsLabel="عدد الأوامر: {count}"
				commands={arabicCommands}
				v-model:open={arabic.value}
				onRun={() => (said.value = "تم")}
			/>
		</div>
	);
}
