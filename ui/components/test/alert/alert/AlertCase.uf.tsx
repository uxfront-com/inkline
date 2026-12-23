// A harness parent. `full` is a styled alert with every part, `message` one with only a message, with
// every prop left to its default, and `narrow` one with a long word in a box 240px wide. `labels` is an
// urgent alert in Arabic, and `panels` one whose actions hold a Dialog and a Popover, with the same two
// after it. `variant` and `size` reach the `full` alert.
import { defineEmits } from "@uxfront/unframework";

import IAlert from "../../../src/components/alert/styled/IAlert.uf.tsx";
import IDialog from "../../../src/components/dialog/styled/IDialog.uf.tsx";
import IPopover from "../../../src/components/popover/styled/IPopover.uf.tsx";

export default function AlertCase({
	scenario = "full",
	variant = "subtle",
	size = "md",
}: {
	scenario?: "full" | "message" | "narrow" | "labels" | "panels";
	variant?: "outline" | "soft" | "subtle";
	size?: "sm" | "md" | "lg";
}) {
	const emit = defineEmits<{ close: [] }>();

	return (
		<div>
			{scenario === "full" ? (
				<IAlert
					type="error"
					heading="Payment failed"
					headingLevel={3}
					variant={variant}
					size={size}
					class="wide"
					closable={true}
					onClose={() => emit("close")}
				>
					{{
						default: () => (
							<p>
								Your bank declined <a href="#card">the card</a>.
							</p>
						),
						actions: () => <button type="button">Change card</button>,
					}}
				</IAlert>
			) : null}
			{scenario === "message" ? <IAlert>Invoices are sent monthly.</IAlert> : null}
			{scenario === "narrow" ? (
				<div style="width: 240px">
					<IAlert
						type="warning"
						heading="quarterly-report-with-a-very-long-file-name.csv"
						closable={true}
					>
						quarterly-report-with-a-very-long-file-name.csv
					</IAlert>
				</div>
			) : null}
			{scenario === "labels" ? (
				<IAlert
					dir="rtl"
					lang="ar"
					type="error"
					heading="فشل الدفع"
					announce="assertive"
					closable={true}
					closeLabel="إغلاق"
					typeLabels={{ error: "خطأ" }}
				/>
			) : null}
			{scenario === "panels" ? (
				<div>
					<IAlert heading="Storage is almost full" closable={true}>
						{{
							actions: () => (
								<div>
									<IDialog id="dialog-inside" title="Delete files" />
									<IPopover id="popover-inside" title="What's using it" />
								</div>
							),
						}}
					</IAlert>
					<IDialog id="dialog-outside" title="Delete files" />
					<IPopover id="popover-outside" title="What's using it" />
				</div>
			) : null}
		</div>
	);
}
