import { onMounted, onUnmounted, ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IAvatar from "../../avatar/styled/IAvatar.uf.tsx";
import IButton from "../../button/styled/IButton.uf.tsx";
import IList from "../styled/IList.uf.tsx";
import { ICONS } from "./icons";
import { PEOPLE } from "./people";

/**
 * Members whose rows are links, with two actions each. Pressing anywhere on a row follows its link,
 * which makes it the current one here, and pressing an action does only the action. The line below says
 * what was pressed.
 *
 * @category Components/Data Display/List
 */
export default function ListLinks() {
	const current = ref("alan");
	const pressed = ref("");

	/** The links go to a `#` address here, so the address says which one people followed. */
	function follow() {
		const person = PEOPLE.find(({ href }) => href === location.hash);
		if (person) {
			current.value = person.id;
			pressed.value = `Opened ${person.label}`;
		}
	}
	function act(what: string, name: string) {
		pressed.value = `Pressed ${what} ${name}`;
	}

	onMounted(() => window.addEventListener("hashchange", follow));
	onUnmounted(() => window.removeEventListener("hashchange", follow));

	return (
		<div class="_width:[100%]">
			<IList items={PEOPLE} label="Members" current={current.value} divided={true}>
				{{
					media: ({ item }) => <IAvatar initials={item.initials} />,
					actions: ({ item }) => (
						<>
							<IButton
								size="sm"
								variant="ghost"
								iconOnly={true}
								label={`Message ${item.label}`}
								onClick={() => act("Message", item.label)}
							>
								{{
									leading: () => (
										<svg
											viewBox="0 0 24 24"
											width="1em"
											height="1em"
											fill="none"
											stroke="currentColor"
											stroke-width="2"
											stroke-linecap="round"
											stroke-linejoin="round"
										>
											<path d={ICONS.chat} />
										</svg>
									),
								}}
							</IButton>
							<IButton
								size="sm"
								variant="ghost"
								iconOnly={true}
								label={`Remove ${item.label}`}
								onClick={() => act("Remove", item.label)}
							>
								{{
									leading: () => (
										<svg
											viewBox="0 0 24 24"
											width="1em"
											height="1em"
											fill="none"
											stroke="currentColor"
											stroke-width="2"
											stroke-linecap="round"
											stroke-linejoin="round"
										>
											<path d={ICONS.remove} />
										</svg>
									),
								}}
							</IButton>
						</>
					),
				}}
			</IList>
			<p role="status" class="_margin:[0.75rem_0_0] _min-height:[1.5em] _font-size:sm">
				{pressed.value}
			</p>
		</div>
	);
}
