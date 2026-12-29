import "virtual:styleframe.css";
import IAvatar from "../../avatar/styled/IAvatar.uf.tsx";
import IButton from "../../button/styled/IButton.uf.tsx";
import IList from "../styled/IList.uf.tsx";

const LABEL = [{ id: "ada", label: "Ada Lovelace", initials: "AL" }];
const DESCRIPTION = LABEL.map((row) => ({ ...row, description: "Mathematician" }));
const DETAIL = DESCRIPTION.map((row) => ({ ...row, meta: "Owner" }));

/**
 * One person's row with a label alone, then with one more part each time. A part that isn't there
 * takes no space.
 *
 * @category Components/Data Display/List
 */
export default function ListParts() {
	return (
		<div class="_display:grid _gap:sm _width:[100%]">
			<IList items={LABEL} label="Label" />
			<IList items={LABEL} label="Picture and label">
				{{ media: ({ item }) => <IAvatar initials={item.initials} /> }}
			</IList>
			<IList items={DESCRIPTION} label="Picture, label and description">
				{{ media: ({ item }) => <IAvatar initials={item.initials} /> }}
			</IList>
			<IList items={DETAIL} label="Picture, label, description and detail">
				{{ media: ({ item }) => <IAvatar initials={item.initials} /> }}
			</IList>
			<IList items={DETAIL} label="Every part">
				{{
					media: ({ item }) => <IAvatar initials={item.initials} />,
					actions: ({ item }) => (
						<IButton
							size="sm"
							variant="outline"
							label="Message"
							ariaLabel={`Message ${item.label}`}
						/>
					),
				}}
			</IList>
		</div>
	);
}
