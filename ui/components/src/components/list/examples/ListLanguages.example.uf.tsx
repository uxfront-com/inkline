import "virtual:styleframe.css";
import IAvatar from "../../avatar/styled/IAvatar.uf.tsx";
import IButton from "../../button/styled/IButton.uf.tsx";
import IList from "../styled/IList.uf.tsx";

const GERMAN = [
	{
		id: "ada",
		label: "Ada Lovelace",
		description: "Datenschutzgrundverordnungsbeauftragte",
		initials: "AL",
	},
	{ id: "alan", label: "Alan Turing", description: "Softwareentwickler", initials: "AT" },
];
const ARABIC = [
	{ id: "ada", label: "آدا لوفلايس", description: "عالمة رياضيات", initials: "آل" },
	{ id: "alan", label: "آلان تورنغ", description: "عالم منطق", initials: "آت" },
];

/**
 * German, with a word longer than its space, and Arabic, right to left, where the bar and the actions
 * change sides.
 *
 * @category Components/Data Display/List
 */
export default function ListLanguages() {
	return (
		<div class="_display:grid _gap:md _width:[100%]">
			<IList items={GERMAN} lang="de" label="Mitglieder" current="ada">
				{{
					media: ({ item }) => <IAvatar initials={item.initials} />,
					actions: ({ item }) => (
						<IButton
							size="sm"
							variant="outline"
							label="Entfernen"
							ariaLabel={`Entfernen: ${item.label}`}
						/>
					),
				}}
			</IList>
			<IList items={ARABIC} lang="ar" dir="rtl" label="الأعضاء" current="ada">
				{{
					media: ({ item }) => <IAvatar initials={item.initials} />,
					actions: ({ item }) => (
						<IButton size="sm" variant="outline" label="إزالة" ariaLabel={`إزالة ${item.label}`} />
					),
				}}
			</IList>
		</div>
	);
}
