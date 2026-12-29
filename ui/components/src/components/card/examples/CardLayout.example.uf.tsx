import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import ICard from "../styled/ICard.uf.tsx";

/** Pictures of the projects, in three colors. Each only illustrates its heading, so its `alt` is empty. */
const ANALYTICAL =
	"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20160%2090%22%3E%3Crect%20width%3D%22160%22%20height%3D%2290%22%20fill%3D%22oklch(90%25%200.05%20275)%22%2F%3E%3Ccircle%20cx%3D%22116%22%20cy%3D%2238%22%20r%3D%2224%22%20fill%3D%22oklch(72%25%200.12%20275)%22%2F%3E%3Cpath%20d%3D%22M0%2090%20L52%2044%20L88%2072%20L110%2058%20L160%2090%20Z%22%20fill%3D%22oklch(55%25%200.14%20275)%22%2F%3E%3C%2Fsvg%3E";
const DIFFERENCE =
	"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20160%2090%22%3E%3Crect%20width%3D%22160%22%20height%3D%2290%22%20fill%3D%22oklch(90%25%200.05%20160)%22%2F%3E%3Ccircle%20cx%3D%22116%22%20cy%3D%2238%22%20r%3D%2224%22%20fill%3D%22oklch(72%25%200.12%20160)%22%2F%3E%3Cpath%20d%3D%22M0%2090%20L52%2044%20L88%2072%20L110%2058%20L160%2090%20Z%22%20fill%3D%22oklch(55%25%200.14%20160)%22%2F%3E%3C%2Fsvg%3E";
const NOTE_G =
	"data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20160%2090%22%3E%3Crect%20width%3D%22160%22%20height%3D%2290%22%20fill%3D%22oklch(90%25%200.05%2030)%22%2F%3E%3Ccircle%20cx%3D%22116%22%20cy%3D%2238%22%20r%3D%2224%22%20fill%3D%22oklch(72%25%200.12%2030)%22%2F%3E%3Cpath%20d%3D%22M0%2090%20L52%2044%20L88%2072%20L110%2058%20L160%2090%20Z%22%20fill%3D%22oklch(55%25%200.14%2030)%22%2F%3E%3C%2Fsvg%3E";

// Each card sits in an `<li>` of the list's own, which is valid HTML on every framework. A flex
// `<li>` makes the cards in a row one height, and the body takes the spare height, so their actions
// line up. `role="list"` keeps it a list in Safari, which drops the role from one without bullets.
/**
 * A list of linked cards in a grid, one height per row, with their actions lined up.
 *
 * @category Components/Layout/Card
 */
export default function CardLayout() {
	return (
		<ul
			role="list"
			class="_display:grid _grid-template-columns:[repeat(auto-fill,minmax(min(16rem,100%),1fr))] _gap:md _margin:[0] _padding:[0] _list-style-type:none"
		>
			<li class="_display:flex">
				<ICard heading="Analytical Engine" href="#analytical-engine">
					{{
						media: () => <img src={ANALYTICAL} alt="" width="160" height="90" />,
						default: () => <p>A general-purpose mechanical computer, first described in 1837.</p>,
						actions: () => <IButton size="sm" variant="outline" label="Save" />,
					}}
				</ICard>
			</li>
			<li class="_display:flex">
				<ICard heading="Difference Engine" href="#difference-engine">
					{{
						media: () => <img src={DIFFERENCE} alt="" width="160" height="90" />,
						default: () => <p>A machine for working out tables of numbers.</p>,
						actions: () => <IButton size="sm" variant="outline" label="Save" />,
					}}
				</ICard>
			</li>
			<li class="_display:flex">
				<ICard heading="Note G" href="#note-g">
					{{
						media: () => <img src={NOTE_G} alt="" width="160" height="90" />,
						default: () => (
							<p>
								Ada Lovelace's program for working out Bernoulli numbers on the Analytical Engine.
							</p>
						),
						actions: () => <IButton size="sm" variant="outline" label="Save" />,
					}}
				</ICard>
			</li>
		</ul>
	);
}
