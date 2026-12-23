import "virtual:styleframe.css";
import ILink from "../styled/ILink.uf.tsx";

/**
 * A link that opens in a new tab and says so, and one that says so in German.
 *
 * @category Components/Navigation/Link
 */
export default function LinkNewTab() {
	return (
		<div class="_display:flex _justify-content:center">
			<div class="_display:flex _flex-direction:column _gap:sm _max-width:[28rem] _font-size:sm _color:text">
				<p class="_margin:[0]">
					Check the <ILink label="tax rates by country" href="#tax-rates" target="_blank" /> while
					you fill in the form.
				</p>
				<p lang="de" class="_margin:[0]">
					Prüfen Sie die{" "}
					<ILink
						label="Steuersätze nach Land"
						href="#steuersaetze"
						target="_blank"
						newTabLabel="(öffnet in neuem Tab)"
					/>
					, während Sie das Formular ausfüllen.
				</p>
			</div>
		</div>
	);
}
