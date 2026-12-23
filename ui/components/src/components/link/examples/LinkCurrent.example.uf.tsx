import "virtual:styleframe.css";
import ILink from "../styled/ILink.uf.tsx";

/**
 * A menu whose link to the current page has `aria-current="page"`, which gives it a thick underline.
 *
 * @category Components/Navigation/Link
 */
export default function LinkCurrent() {
	return (
		<nav aria-label="Account">
			<ul class="_display:flex _flex-wrap:wrap _justify-content:center _gap:md _margin:[0] _padding:[0] _list-style-type:none _font-size:sm">
				<li>
					<ILink variant="standalone" label="Profile" href="#profile" />
				</li>
				<li>
					<ILink variant="standalone" label="Billing" href="#billing" aria-current="page" />
				</li>
				<li>
					<ILink variant="standalone" label="Notifications" href="#notifications" />
				</li>
			</ul>
		</nav>
	);
}
