// A harness parent. `full` is an alert with every part and attributes of the page's own, `message` and
// `heading` have one of the two, `types` is one of each type, one with its word translated, and
// `levels` a heading at each level. `assertive` is there with its buttons, and `slot` has a close
// button of the page's own. In `later`, Show and Check, a
// Button, add the alert that `kind` names, and in `empty` there's
// nothing to read.
import { defineEmits, ref, useTemplateRef } from "@uxfront/unframework";

import IAlertBase from "../../../src/components/alert/headless/IAlertBase.uf.tsx";
import IButtonBase from "../../../src/components/button/headless/IButtonBase.uf.tsx";

export default function AlertBaseCase({
	scenario = "full",
	kind = "polite",
}: {
	scenario?:
		| "full"
		| "message"
		| "heading"
		| "types"
		| "levels"
		| "assertive"
		| "slot"
		| "later"
		| "empty";
	kind?: "polite" | "assertive" | "quiet" | "two" | "rich" | "folded" | "translated";
}) {
	const emit = defineEmits<{ close: []; focus: [] }>();
	const shown = ref(false);
	const heading = ref("Payment received");
	const alert = useTemplateRef<HTMLDivElement>();

	return (
		<div>
			{scenario === "full" ? (
				<>
					<button type="button" onClick={() => alert.value?.focus()}>
						Focus
					</button>
					<IAlertBase
						ref={alert}
						id="mine"
						class="mine"
						role="group"
						aria-label="Payment"
						tabindex="-1"
						type="error"
						heading="Payment failed"
						closable={true}
						closeLabel="Close payment error"
						onFocus={() => emit("focus")}
						onClose={() => emit("close")}
					>
						{{
							default: () => <p>Your bank declined the card.</p>,
							actions: () => <a href="#card">Change card</a>,
						}}
					</IAlertBase>
				</>
			) : null}
			{scenario === "message" ? <IAlertBase>Invoices are sent monthly.</IAlertBase> : null}
			{scenario === "heading" ? <IAlertBase type="success" heading="Invitation sent" /> : null}
			{scenario === "types" ? (
				<>
					<IAlertBase type="info" heading="Heading" />
					<IAlertBase type="success" heading="Heading" />
					<IAlertBase type="warning" heading="Heading" typeLabels={{ error: "Fehler" }} />
					<IAlertBase type="error" heading="Heading" typeLabels={{ error: "Fehler" }} />
				</>
			) : null}
			{scenario === "levels" ? (
				<>
					<IAlertBase heading="Level 2" headingLevel={2} />
					<IAlertBase heading="Level 3" headingLevel={3} />
					<IAlertBase heading="Level 4" headingLevel={4} />
					<IAlertBase heading="Level 5" headingLevel={5} />
					<IAlertBase heading="Level 6" headingLevel={6} />
				</>
			) : null}
			{scenario === "assertive" ? (
				<IAlertBase type="error" heading="You're offline" announce="assertive" closable={true}>
					{{
						default: () => "Changes won't be saved.",
						actions: () => <button type="button">Retry</button>,
					}}
				</IAlertBase>
			) : null}
			{scenario === "slot" ? (
				<IAlertBase heading="A new version is ready" closable={true}>
					{{
						close: () => (
							<button type="button" data-slot="close" onClick={() => emit("close")}>
								Hide
							</button>
						),
					}}
				</IAlertBase>
			) : null}
			{scenario === "empty" ? <IAlertBase type="error" announce="polite" closable={true} /> : null}
			{scenario === "later" ? (
				<>
					<button
						type="button"
						onClick={() => {
							shown.value = !shown.value;
						}}
					>
						Show
					</button>
					<button
						type="button"
						onClick={() => {
							heading.value = "Payment confirmed";
						}}
					>
						Change
					</button>
					<IButtonBase
						label="Check"
						onClick={() => {
							shown.value = !shown.value;
						}}
					/>
				</>
			) : null}
			{scenario === "later" && shown.value && kind === "polite" ? (
				<IAlertBase type="success" heading={heading.value} announce="polite" closable={true}>
					{{
						default: () => <p>Your plan is active.</p>,
						actions: () => <a href="#plan">See your plan</a>,
					}}
				</IAlertBase>
			) : null}
			{scenario === "later" && shown.value && kind === "assertive" ? (
				<IAlertBase type="error" heading="You're offline" announce="assertive" closable={true}>
					Changes won't be saved.
				</IAlertBase>
			) : null}
			{scenario === "later" && shown.value && kind === "quiet" ? (
				<IAlertBase type="error" heading="Payment failed" closable={true}>
					Your bank declined the card.
				</IAlertBase>
			) : null}
			{scenario === "later" && shown.value && kind === "two" ? (
				<>
					<IAlertBase heading="Payment received" announce="polite" />
					<IAlertBase heading="3 files uploaded" announce="polite" />
				</>
			) : null}
			{scenario === "later" && shown.value && kind === "translated" ? (
				<IAlertBase
					type="error"
					heading="فشل الدفع"
					announce="polite"
					typeLabels={{ error: "خطأ" }}
				/>
			) : null}
			{scenario === "later" && shown.value && kind === "folded" ? (
				<IAlertBase type="error" heading="Import failed" announce="polite">
					<details>
						<summary>What happened</summary>
						Line 12
						<p>The file has no header.</p>
					</details>
					<details open>
						<summary>What to do</summary>
						<p>Add one.</p>
					</details>
				</IAlertBase>
			) : null}
			{scenario === "later" && shown.value && kind === "rich" ? (
				<IAlertBase type="error" heading="Couldn't import 2 files" announce="polite">
					<p>
						Fix <strong>these</strong> files:
					</p>
					<ul>
						<li>report.csv</li>
						<li>
							<a href="#notes">notes.txt</a>
						</li>
					</ul>
					<p>
						Or skip them?
						<br />
						Pay with <img src="data:," alt="Visa" />
						<img src="data:," alt="" />
					</p>
					<span aria-hidden="true">Arrow</span>
					<p style="display: none">Hidden</p>
					<p style="visibility: hidden">Invisible</p>
				</IAlertBase>
			) : null}
		</div>
	);
}
