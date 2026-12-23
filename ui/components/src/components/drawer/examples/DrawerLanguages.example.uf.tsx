import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IDrawer from "../styled/IDrawer.uf.tsx";

// The frame around an embed is as tall as its content, and a drawer opens inside it, so the example
// has a height of its own.
/**
 * A long German title that wraps, and Arabic, right to left, where the end is on the left.
 *
 * @category Components/Overlays/Drawer
 */
export default function DrawerLanguages() {
	const german = ref(false);
	const arabic = ref(false);

	return (
		<div class="_display:flex _flex-wrap:wrap _justify-content:center _align-content:center _gap:sm _min-height:[26rem]">
			<IButton
				lang="de"
				variant="outline"
				label="Benachrichtigungen"
				onClick={() => {
					german.value = true;
				}}
			/>
			<IDrawer
				id="languages-de"
				lang="de"
				size="sm"
				title="Benachrichtigungseinstellungen für Projektmitglieder"
				closeLabel="Schließen"
				open={german.value}
				onClose={() => {
					german.value = false;
				}}
			>
				{{
					default: () => (
						<p class="_margin:[0]">Wir schreiben Ihnen nur, wenn jemand Ihren Namen erwähnt.</p>
					),
					actions: () => (
						<IButton
							label="Fertig"
							onClick={() => {
								german.value = false;
							}}
						/>
					),
				}}
			</IDrawer>
			<IButton
				lang="ar"
				variant="outline"
				label="تصفية النتائج"
				onClick={() => {
					arabic.value = true;
				}}
			/>
			<IDrawer
				id="languages-ar"
				lang="ar"
				dir="rtl"
				size="sm"
				title="تصفية النتائج"
				closeLabel="إغلاق"
				open={arabic.value}
				onClose={() => {
					arabic.value = false;
				}}
			>
				{{
					default: () => <p class="_margin:[0]">اختر ما تريد رؤيته في القائمة.</p>,
					actions: () => (
						<IButton
							label="عرض النتائج"
							onClick={() => {
								arabic.value = false;
							}}
						/>
					),
				}}
			</IDrawer>
		</div>
	);
}
