import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import ICard from "../styled/ICard.uf.tsx";

/** A picture of the project, which only illustrates the heading, so its `alt` is empty. */
const ART =
	"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20160%2090%22%3E%3Crect%20width%3D%22160%22%20height%3D%2290%22%20fill%3D%22oklch(90%25%200.05%20275)%22%2F%3E%3Ccircle%20cx%3D%22116%22%20cy%3D%2238%22%20r%3D%2224%22%20fill%3D%22oklch(72%25%200.12%20275)%22%2F%3E%3Cpath%20d%3D%22M0%2090%20L52%2044%20L88%2072%20L110%2058%20L160%2090%20Z%22%20fill%3D%22oklch(55%25%200.14%20275)%22%2F%3E%3C%2Fsvg%3E";

/**
 * A card that's a link through its heading, with two actions of its own. Pressing anywhere on the card
 * follows the link, and pressing Save or Share does what they say.
 *
 * @category Components/Layout/Card
 */
export default function CardLink() {
	const saved = ref(false);

	return (
		<div class="_display:flex _justify-content:center">
			<ICard heading="Analytical Engine" href="#analytical-engine" class="_max-width:[20rem]">
				{{
					eyebrow: () => "Project",
					media: () => <img src={ART} alt="" width="160" height="90" />,
					default: () => (
						<p>
							Charles Babbage's design for a general-purpose mechanical computer, first described in
							1837.
						</p>
					),
					actions: () => (
						<>
							<IButton
								size="sm"
								variant="outline"
								ariaPressed={saved.value}
								label="Save"
								onClick={() => {
									saved.value = !saved.value;
								}}
							/>
							<IButton size="sm" variant="ghost" label="Share…" />
						</>
					),
					footer: () => "By Charles Babbage",
				}}
			</ICard>
		</div>
	);
}
