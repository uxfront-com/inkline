import { nextTick, ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IAlert from "../styled/IAlert.uf.tsx";

/**
 * An alert in Arabic, a right-to-left language, which mirrors itself, with the words only screen
 * readers hear in Arabic too. Closing it moves focus to the button that brings it back.
 *
 * @category Components/Feedback/Alert
 */
export default function AlertLanguages() {
	const open = ref(true);

	return (
		<div class="_min-height:[6.5rem]">
			{open.value ? (
				<IAlert
					dir="rtl"
					lang="ar"
					type="error"
					heading="فشل الدفع"
					closable={true}
					closeLabel="إغلاق"
					typeLabels={{ error: "خطأ" }}
					onClose={async () => {
						open.value = false;
						await nextTick();
						document.getElementById("alert-languages-reopen")?.focus();
					}}
				>
					{{
						default: () => "رفض البنك بطاقتك. جرّب بطاقة أخرى.",
						actions: () => <IButton size="sm" variant="outline" label="تغيير البطاقة" />,
					}}
				</IAlert>
			) : (
				<IButton
					id="alert-languages-reopen"
					size="sm"
					variant="outline"
					label="Show the alert again"
					onClick={() => {
						open.value = true;
					}}
				/>
			)}
		</div>
	);
}
