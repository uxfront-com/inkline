import { defineModel, defineSlots, inject, ref } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";
import { accordionItemRecipe } from "virtual:styleframe";

import IAccordionItemBase from "../headless/IAccordionItemBase.uf.tsx";
import type { AccordionItemProps, AccordionLook } from "../types.ts";
import { AccordionLookKey } from "./IAccordion.uf.tsx";

/**
 * A section of the styled Accordion: a header that opens and closes it, and what it holds in the
 * default slot. It takes the look of the Accordion it's in. Bind `open` to open it yourself, or to
 * know when people do.
 */
export default function IAccordionItem({ heading }: AccordionItemProps) {
	const open = defineModel<boolean>("open", { default: false });
	const slots = defineSlots<{ default?(): Element; headingContent?(): Element }>();
	const fallback = ref<AccordionLook>({ color: "neutral", variant: "solid", size: "md" });
	const look = inject(AccordionLookKey, fallback);

	return (
		<IAccordionItemBase
			class={accordionItemRecipe({
				color: look.value.color,
				variant: look.value.variant,
				size: look.value.size,
			})}
			heading={heading}
			v-model:open={open.value}
		>
			{{ default: () => slots.default?.(), headingContent: slots.headingContent }}
		</IAccordionItemBase>
	);
}
