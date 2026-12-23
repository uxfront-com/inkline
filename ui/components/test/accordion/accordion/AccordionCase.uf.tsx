// A harness parent for the styled pair. `default` is three sections with a link in the first, whose
// look follows `color`, `variant` and `size`. `open` has its first section open. `group` opens one at
// a time, and its first section is taller than the window. `alone` is a section in no Accordion.
import { ref } from "@uxfront/unframework";

import IAccordion from "../../../src/components/accordion/styled/IAccordion.uf.tsx";
import IAccordionItem from "../../../src/components/accordion/styled/IAccordionItem.uf.tsx";

export default function AccordionCase({
	scenario = "default",
	color = "neutral",
	variant = "solid",
	size = "md",
}: {
	scenario?: "default" | "open" | "group" | "alone";
	color?: "light" | "dark" | "neutral";
	variant?: "solid" | "ghost";
	size?: "sm" | "md" | "lg";
}) {
	const open = ref(true);

	return (
		<div>
			{scenario === "default" ? (
				<IAccordion color={color} variant={variant} size={size} class="wide">
					<IAccordionItem heading="How long does delivery take?">
						Two to four working days. <a href="#orders">Track your order</a>
					</IAccordionItem>
					<IAccordionItem heading="Can I return something?">Yes, within 30 days.</IAccordionItem>
					<IAccordionItem heading="How can I pay?">By card or by bank transfer.</IAccordionItem>
				</IAccordion>
			) : null}
			{scenario === "open" ? (
				<IAccordion headingLevel={2}>
					<IAccordionItem v-model:open={open.value}>
						{{
							headingContent: () => <span>How long does delivery take?</span>,
							default: () => "Two to four working days.",
						}}
					</IAccordionItem>
					<IAccordionItem heading="Can I return something?">Yes, within 30 days.</IAccordionItem>
				</IAccordion>
			) : null}
			{scenario === "group" ? (
				<IAccordion name="warranty">
					<IAccordionItem heading="What does the warranty cover?" v-model:open={open.value}>
						<div style="height: 200vh">Faults in the materials.</div>
					</IAccordionItem>
					<IAccordionItem heading="How do I ask for a repair?">
						<div style="height: 200vh">Send us your order number.</div>
					</IAccordionItem>
				</IAccordion>
			) : null}
			{scenario === "alone" ? (
				<IAccordionItem heading="What does it weigh?">18 kilograms.</IAccordionItem>
			) : null}
		</div>
	);
}
