// A harness parent for the headless pair. `default` is three sections, all closed, with a link in the
// first, `level` the same at `headingLevel`, and `group` two sections that share a `name`. `content`
// has a heading of the page's own in `headingContent`, `root` an id, a class, a `lang` and a listener
// of the page's own on both elements, `bound` a section whose `open` the page holds, `kept` one whose
// parent never lets it open, `alone` a section in no Accordion, and `unnamed` one with no heading.
import { defineEmits, ref, watch } from "@uxfront/unframework";

import IAccordionBase from "../../../src/components/accordion/headless/IAccordionBase.uf.tsx";
import IAccordionItemBase from "../../../src/components/accordion/headless/IAccordionItemBase.uf.tsx";

export default function AccordionBaseCase({
	scenario = "default",
	headingLevel = 3,
}: {
	scenario?: "default" | "group" | "content" | "root" | "bound" | "kept" | "alone" | "unnamed";
	headingLevel?: 2 | 3 | 4 | 5 | 6;
}) {
	const emit = defineEmits<{ copied: [where: string]; asked: [open: boolean] }>();
	const open = ref(true);
	const kept = ref(false);
	watch(
		() => kept.value,
		(next) => {
			if (!next) {
				return;
			}
			emit("asked", next);
			kept.value = false;
		},
	);

	return (
		<div>
			{scenario === "default" ? (
				<IAccordionBase headingLevel={headingLevel}>
					<IAccordionItemBase heading="How long does delivery take?">
						Two to four working days. <a href="#orders">Track your order</a>
					</IAccordionItemBase>
					<IAccordionItemBase heading="Can I return something?">
						Yes, within 30 days.
					</IAccordionItemBase>
					<IAccordionItemBase heading="How can I pay?">By card.</IAccordionItemBase>
				</IAccordionBase>
			) : null}
			{scenario === "group" ? (
				<IAccordionBase name="help">
					<IAccordionItemBase heading="How long does delivery take?" v-model:open={open.value}>
						Two to four working days.
					</IAccordionItemBase>
					<IAccordionItemBase heading="Can I return something?">
						Yes, within 30 days.
					</IAccordionItemBase>
				</IAccordionBase>
			) : null}
			{scenario === "content" ? (
				<IAccordionBase>
					<IAccordionItemBase>
						{{
							headingContent: () => (
								<span>
									Returns <em>and repairs</em>
								</span>
							),
							default: () => "Within 30 days.",
						}}
					</IAccordionItemBase>
				</IAccordionBase>
			) : null}
			{scenario === "root" ? (
				<IAccordionBase class="mine" id="help" lang="en" onCopy={() => emit("copied", "accordion")}>
					<IAccordionItemBase
						class="first"
						id="delivery"
						lang="de"
						heading="Lieferung"
						onCopy={() => emit("copied", "item")}
					>
						Zwei bis vier Werktage.
					</IAccordionItemBase>
				</IAccordionBase>
			) : null}
			{scenario === "bound" ? (
				<div>
					<button type="button" id="switch" onClick={() => (open.value = !open.value)}>
						Switch
					</button>
					<output>{open.value ? "open" : "closed"}</output>
					<IAccordionBase>
						<IAccordionItemBase heading="How long does delivery take?" v-model:open={open.value}>
							Two to four working days.
						</IAccordionItemBase>
					</IAccordionBase>
				</div>
			) : null}
			{scenario === "kept" ? (
				<IAccordionBase>
					<IAccordionItemBase heading="How long does delivery take?" v-model:open={kept.value}>
						Two to four working days.
					</IAccordionItemBase>
				</IAccordionBase>
			) : null}
			{scenario === "alone" ? (
				<IAccordionItemBase heading="What does it weigh?">18 kilograms.</IAccordionItemBase>
			) : null}
			{scenario === "unnamed" ? (
				<IAccordionBase>
					<IAccordionItemBase>18 kilograms.</IAccordionItemBase>
				</IAccordionBase>
			) : null}
		</div>
	);
}
