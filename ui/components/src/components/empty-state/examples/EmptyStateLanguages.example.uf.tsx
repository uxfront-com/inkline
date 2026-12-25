import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IEmptyState from "../styled/IEmptyState.uf.tsx";
import { PICTURES } from "./pictures";

/**
 * German, whose long words wrap, and Arabic, a right-to-left language.
 *
 * @category Components/Feedback/Empty State
 */
export default function EmptyStateLanguages() {
	return (
		<div class="_display:grid _grid-template-columns:[repeat(auto-fit,minmax(min(16rem,100%),1fr))] _gap:sm _width:[100%]">
			<IEmptyState lang="de" heading="Noch keine Benachrichtigungseinstellungen">
				{{
					media: () => (
						<svg
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							stroke-width="1.5"
							stroke-linecap="round"
							stroke-linejoin="round"
						>
							<path d={PICTURES.folder} />
						</svg>
					),
					default: () => "Lege fest, worüber wir dich informieren.",
					actions: () => (
						<>
							<IButton size="sm" color="primary" label="Einstellungen hinzufügen" />
							<IButton size="sm" variant="ghost" label="Mehr erfahren" />
						</>
					),
				}}
			</IEmptyState>
			<IEmptyState lang="ar" dir="rtl" heading="لا توجد مشاريع بعد">
				{{
					media: () => (
						<svg
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							stroke-width="1.5"
							stroke-linecap="round"
							stroke-linejoin="round"
						>
							<path d={PICTURES.folder} />
						</svg>
					),
					default: () => "تجمع المشاريع عمل فريقك في مكان واحد.",
					actions: () => (
						<>
							<IButton size="sm" color="primary" label="إضافة مشروع" />
							<IButton size="sm" variant="ghost" label="معرفة المزيد" />
						</>
					),
				}}
			</IEmptyState>
		</div>
	);
}
