// A harness parent. `default` is a styled card that's a link, with every part, a Button and a link in
// its actions, a link in its body, one in its eyebrow and one in its footer. `router` has a link of the
// page's own in `headingContent`, `bare` a heading and nothing else, and `list` three linked cards,
// each in an `<li>` of the page's own. `size`, `color` and `variant` reach the `default` card.
import { defineEmits } from "@uxfront/unframework";

import ICard from "../../../src/components/card/styled/ICard.uf.tsx";

// The page's own links, in the text's color and underlined, as a page styles them.
const LINK = "color: inherit; text-decoration: underline";

export default function CardCase({
	scenario = "default",
	size = "md",
	color = "neutral",
	variant = "solid",
}: {
	scenario?: "default" | "router" | "bare" | "list";
	size?: "sm" | "md" | "lg";
	color?: "light" | "dark" | "neutral";
	variant?: "solid" | "soft" | "subtle";
}) {
	const emit = defineEmits<{ save: [] }>();

	return (
		<div>
			<button type="button" id="before">
				Before
			</button>
			{scenario === "default" ? (
				<ICard
					heading="Analytical Engine"
					href="#analytical-engine"
					size={size}
					color={color}
					variant={variant}
					class="wide"
				>
					{{
						eyebrow: () => (
							<a href="#projects" style={LINK}>
								Project
							</a>
						),
						media: () => <img src="data:," alt="" width="160" height="90" />,
						default: () => (
							<p>
								A general-purpose mechanical computer, designed by{" "}
								<a href="#babbage" style={LINK}>
									Charles Babbage
								</a>
								.
							</p>
						),
						actions: () => (
							<button type="button" id="save" onClick={() => emit("save")}>
								Save
							</button>
						),
						footer: () => (
							<a href="#history" style={LINK}>
								History
							</a>
						),
					}}
				</ICard>
			) : null}
			{scenario === "router" ? (
				<ICard>
					{{
						headingContent: () => <a href="#note-g">Note G</a>,
						default: () => <p>Ada Lovelace's program for working out Bernoulli numbers.</p>,
					}}
				</ICard>
			) : null}
			{scenario === "bare" ? <ICard heading="Difference Engine" /> : null}
			{scenario === "list" ? (
				<ul>
					<li>
						<ICard heading="Analytical Engine" href="#analytical-engine">
							<p>A general-purpose mechanical computer.</p>
						</ICard>
					</li>
					<li>
						<ICard heading="Difference Engine" href="#difference-engine">
							<p>A machine for working out tables of numbers.</p>
						</ICard>
					</li>
					<li>
						<ICard heading="Note G" href="#note-g">
							<p>Ada Lovelace's program.</p>
						</ICard>
					</li>
				</ul>
			) : null}
		</div>
	);
}
