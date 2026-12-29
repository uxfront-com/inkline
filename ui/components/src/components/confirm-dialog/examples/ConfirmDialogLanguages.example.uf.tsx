import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import { confirmDialog } from "../confirm";
import IConfirmDialog from "../styled/IConfirmDialog.uf.tsx";

/** The Confirm Dialog's own words, which it uses for a question that doesn't bring its own. */
const OWN_WORDS = {
	de: {
		dir: "ltr",
		cancelLabel: "Abbrechen",
		busyLabel: "Wird bearbeitet",
		errorMessage: "Das hat nicht geklappt. Versuche es noch einmal.",
	},
	ar: {
		dir: "rtl",
		cancelLabel: "إلغاء",
		busyLabel: "جارٍ التنفيذ",
		errorMessage: "لم ينجح ذلك. حاول مرة أخرى.",
	},
} as const;

// The frame around an embed is as tall as its content, and the question opens inside it, so the example
// has a height of its own.
/**
 * German, with its long words, and Arabic, from right to left.
 *
 * @category Components/Overlays/Confirm Dialog
 */
export default function ConfirmDialogLanguages() {
	const language = ref<"de" | "ar">("de");

	function askInGerman() {
		language.value = "de";
		void confirmDialog({
			title: "Benutzerkonto löschen?",
			description:
				"Das Konto und alle Projektdateien werden gelöscht. Das lässt sich nicht rückgängig machen.",
			confirmLabel: "Benutzerkonto löschen",
			destructive: true,
		});
	}

	function askInArabic() {
		language.value = "ar";
		void confirmDialog({
			title: "حذف المشروع؟",
			description: "سيُحذف المشروع وملفاته لدى الجميع. لا يمكن التراجع عن ذلك.",
			confirmLabel: "حذف المشروع",
			destructive: true,
		});
	}

	return (
		<div class="_display:flex _flex-wrap:wrap _justify-content:center _align-items:center _align-content:center _gap:sm _min-height:[26rem]">
			<div lang="de">
				<IButton
					color="error"
					variant="outline"
					label="Benutzerkonto löschen"
					onClick={() => askInGerman()}
				/>
			</div>
			<div lang="ar" dir="rtl">
				<IButton
					color="error"
					variant="outline"
					label="حذف المشروع"
					onClick={() => askInArabic()}
				/>
			</div>
			<IConfirmDialog
				lang={language.value}
				dir={OWN_WORDS[language.value].dir}
				cancelLabel={OWN_WORDS[language.value].cancelLabel}
				busyLabel={OWN_WORDS[language.value].busyLabel}
				errorMessage={OWN_WORDS[language.value].errorMessage}
			/>
		</div>
	);
}
