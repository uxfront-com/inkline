// A harness parent. `full` is a headless card that's a link, with every part, a class, an id, a
// `lang` and a listener of the page's own, for copying. `heading` has a heading and nothing else, `router` a link
// of its own in `headingContent`, and `list` two cards in a list, each in an `<li>` of the page's own. `element` and `headingLevel` reach the `heading` card.
import { defineEmits } from "@uxfront/unframework";

import ICardBase from "../../../src/components/card/headless/ICardBase.uf.tsx";

export default function CardBaseCase({
	scenario = "full",
	element = "article",
	headingLevel = 3,
}: {
	scenario?: "full" | "heading" | "router" | "list";
	element?: "article" | "section" | "div";
	headingLevel?: 2 | 3 | 4 | 5 | 6;
}) {
	const emit = defineEmits<{ press: [] }>();

	return (
		<div>
			{scenario === "full" ? (
				<ICardBase
					heading="Analytical Engine"
					href="#analytical-engine"
					class="mine"
					id="engine"
					lang="en"
					onCopy={() => emit("press")}
				>
					{{
						default: () => <p>A general-purpose mechanical computer.</p>,
						eyebrow: () => "Project",
						media: () => <img src="data:," alt="" width="160" height="90" />,
						actions: () => <button type="button">Save</button>,
						footer: () => "By Charles Babbage",
					}}
				</ICardBase>
			) : null}
			{scenario === "heading" ? (
				<ICardBase heading="Difference Engine" element={element} headingLevel={headingLevel} />
			) : null}
			{scenario === "router" ? (
				<ICardBase>
					{{
						headingContent: () => <a href="#note-g">Note G</a>,
						default: () => <p>Ada Lovelace's program.</p>,
					}}
				</ICardBase>
			) : null}
			{scenario === "list" ? (
				<ul>
					<li>
						<ICardBase heading="Analytical Engine" href="#analytical-engine" />
					</li>
					<li>
						<ICardBase heading="Difference Engine" href="#difference-engine" />
					</li>
				</ul>
			) : null}
		</div>
	);
}
