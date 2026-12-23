// A harness parent for the headless link, with no recipe. `link` has a class and an id of the page's
// own, `icons` fills both icon slots, `new-tab` opens in a new tab, `placeholder` has no `href`, and
// `mirrored` passes a variant and a color.
import ILinkBase from "../../../src/components/link/headless/ILinkBase.uf.tsx";

export default function LinkBaseCase({
	scenario = "link",
}: {
	scenario?: "link" | "icons" | "new-tab" | "placeholder" | "mirrored";
}) {
	return (
		<div>
			{scenario === "link" ? (
				<ILinkBase label="Invoices" href="#invoices" class="mine" id="mine" />
			) : null}
			{scenario === "icons" ? (
				<ILinkBase href="#invoices">
					{{
						default: () => <em>Invoices</em>,
						leading: () => (
							<svg viewBox="0 0 24 24" data-icon="leading">
								<circle cx="12" cy="12" r="8" />
							</svg>
						),
						trailing: () => (
							<svg viewBox="0 0 24 24" data-icon="trailing">
								<circle cx="12" cy="12" r="10" />
							</svg>
						),
					}}
				</ILinkBase>
			) : null}
			{scenario === "new-tab" ? (
				<ILinkBase label="Tax rates" href="#tax-rates" target="_blank" />
			) : null}
			{scenario === "placeholder" ? <ILinkBase label="Invoices" /> : null}
			{scenario === "mirrored" ? (
				<ILinkBase label="Invoices" href="#invoices" variant="standalone" color="neutral" />
			) : null}
		</div>
	);
}
