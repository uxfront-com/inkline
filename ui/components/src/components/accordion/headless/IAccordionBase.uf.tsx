import { computed, defineSlots, provide } from "@uxfront/unframework";
import type { Element, InjectionKey, Ref } from "@uxfront/unframework";

import type { AccordionBaseProps } from "../types.ts";

/** What the Accordion shares with its sections, which take neither as a prop of their own. */
export const AccordionGroupKey: InjectionKey<
	Ref<{ headingLevel: 2 | 3 | 4 | 5 | 6; name: string | undefined }>
> = Symbol("accordion.group");

// The box around the sections. It has no role and no state: each section is a `<details>` of its own,
// and with a `name` the browser keeps one of them open at a time.
export default function IAccordionBase({ headingLevel = 3, name }: AccordionBaseProps) {
	/** The sections, one `IAccordionItemBase` for each. */
	const slots = defineSlots<{ default?(): Element }>();
	const group = computed(() => ({ headingLevel, name }));
	provide(AccordionGroupKey, group);

	return <div>{slots.default?.()}</div>;
}
