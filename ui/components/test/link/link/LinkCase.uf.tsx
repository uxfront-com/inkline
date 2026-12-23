// A harness parent, with one link for each scenario after a button of the page's own, for the keyboard
// path. `plain` is an inline link, `slotted` has its text in the default slot, `placeholder` has no
// `href`, `icons` fills both icon slots, and `new-tab`, `translated`, `same-tab` and `empty-href` set
// where it opens. `full` has every part, `attributes` everything the Link doesn't declare, `router` a
// click handler that takes the click as a router does, `narrow` a sentence whose link wraps, `small` a
// one-letter link in small text, and `menu` a set of links with the current page. `routed` reports
// each click the handler sees, and `focused` the id of the element its ref holds.
import { defineEmits, useTemplateRef } from "@uxfront/unframework";

import ILink from "../../../src/components/link/styled/ILink.uf.tsx";

export default function LinkCase({
	scenario = "plain",
	variant = "inline",
	color = "primary",
}: {
	scenario?:
		| "plain"
		| "slotted"
		| "placeholder"
		| "icons"
		| "new-tab"
		| "translated"
		| "same-tab"
		| "empty-href"
		| "full"
		| "attributes"
		| "router"
		| "narrow"
		| "small"
		| "menu";
	variant?: "inline" | "standalone";
	color?: "primary" | "neutral";
}) {
	const emit = defineEmits<{ routed: [type: string, shift: boolean]; focused: [id: string] }>();
	const link = useTemplateRef<HTMLAnchorElement>();

	return (
		<div>
			<button type="button" id="before">
				Before
			</button>
			{scenario === "plain" ? (
				<ILink label="Invoices" href="#invoices" variant={variant} color={color} />
			) : null}
			{scenario === "slotted" ? (
				<ILink label="Ignored" href="#receipts">
					<strong>Receipts</strong>
				</ILink>
			) : null}
			{scenario === "placeholder" ? <ILink label="Invoices" target="_blank" /> : null}
			{scenario === "icons" ? (
				<ILink label="Invoices" href="#invoices">
					{{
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
				</ILink>
			) : null}
			{scenario === "new-tab" ? (
				<ILink label="Tax rates" href="#tax-rates" target="_blank" />
			) : null}
			{scenario === "translated" ? (
				<ILink
					label="Steuersätze"
					href="#steuersaetze"
					target="_blank"
					newTabLabel="(öffnet in neuem Tab)"
				/>
			) : null}
			{scenario === "same-tab" ? <ILink label="Receipts" href="#receipts" target="_self" /> : null}
			{scenario === "empty-href" ? <ILink label="This page" href="" target="_blank" /> : null}
			{scenario === "full" ? (
				<ILink
					label="Tax rates"
					href="#tax-rates"
					target="_blank"
					variant="standalone"
					color="neutral"
				>
					{{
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
				</ILink>
			) : null}
			{scenario === "attributes" ? (
				<ILink
					ref={link}
					id="report"
					class="report-link"
					label="Annual report (PDF, 2 MB)"
					href="#report.pdf"
					download="report.pdf"
					rel="noreferrer"
					hreflang="en"
					aria-current="page"
					onFocus={() => emit("focused", link.value?.id ?? "")}
				/>
			) : null}
			{scenario === "router" ? (
				<ILink
					label="Settings"
					href="#settings"
					onClick={(event: MouseEvent) => {
						// A router leaves a click with a modifier key to the browser, and cancels the rest.
						if (!event.shiftKey) {
							event.preventDefault();
						}
						emit("routed", event.type, event.shiftKey);
					}}
				/>
			) : null}
			{scenario === "narrow" ? (
				<p style="width: 8rem">
					Read <ILink label="how long we keep your billing details" href="#billing-details" />{" "}
					first.
				</p>
			) : null}
			{scenario === "small" ? (
				<p style="font-size: 12px; line-height: 1.25">
					<ILink label="1" href="#page-1" variant="standalone" />
				</p>
			) : null}
			{scenario === "menu" ? (
				<nav aria-label="Account">
					<ILink label="Profile" href="#profile" variant="standalone" />
					<ILink label="Billing" href="#billing" variant="standalone" aria-current="page" />
				</nav>
			) : null}
		</div>
	);
}
