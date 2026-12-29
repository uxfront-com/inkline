import "virtual:styleframe.css";
import IAvatar from "../../avatar/styled/IAvatar.uf.tsx";
import IButton from "../../button/styled/IButton.uf.tsx";
import IList from "../styled/IList.uf.tsx";
import { PEOPLE } from "./people";

/**
 * Members, each row a link with an action beside it, and every other prop left to its default.
 *
 * @category Components/Data Display/List
 */
export default function ListPlayground() {
	return (
		<IList items={PEOPLE} label="Members" class="_width:[100%]">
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
	);
}
