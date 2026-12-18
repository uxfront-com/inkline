// A harness parent, with one tag for each scenario after a button of the page's own, for the keyboard
// path. `plain` is a label, `link` has an `href`, `router` a link of the page's own in its default slot,
// `removable` a remove button, and `disabled` and `readonly` are removable links. `slots` fills the
// leading icon and the remove button's icon, `named` writes the remove button's whole name, `long` has a
// label too long for its box, and `sizes` has a tag of each size. `size` reaches the `removable` tag,
// and `remove` reports each press of a remove button.
import { defineEmits } from "@uxfront/unframework";

import ITag from "../../../src/components/tag/styled/ITag.uf.tsx";

const sizes = ["xs", "sm", "md", "lg", "xl"] as const;

export default function TagCase({
	scenario = "removable",
	size = "md",
}: {
	scenario?:
		| "plain"
		| "link"
		| "router"
		| "removable"
		| "disabled"
		| "readonly"
		| "slots"
		| "named"
		| "long"
		| "sizes";
	size?: "xs" | "sm" | "md" | "lg" | "xl";
}) {
	const emit = defineEmits<{ remove: [] }>();

	return (
		<div>
			<button type="button" id="before">
				Before
			</button>
			{scenario === "plain" ? <ITag label="Bug" /> : null}
			{scenario === "link" ? <ITag label="Bug" href="#labels-bug" /> : null}
			{scenario === "router" ? (
				<ITag>
					<a href="#labels-bug" data-router="">
						Bug
					</a>
				</ITag>
			) : null}
			{scenario === "removable" ? (
				<ITag
					label="Bug"
					size={size}
					removable={true}
					id="mine"
					class="extra"
					onRemove={() => emit("remove")}
				/>
			) : null}
			{scenario === "disabled" ? (
				<ITag
					label="Bug"
					href="#labels-bug"
					removable={true}
					disabled={true}
					onRemove={() => emit("remove")}
				/>
			) : null}
			{scenario === "readonly" ? (
				<ITag
					label="Bug"
					href="#labels-bug"
					removable={true}
					readonly={true}
					onRemove={() => emit("remove")}
				/>
			) : null}
			{scenario === "slots" ? (
				<ITag label="Bug" href="#labels-bug" removable={true} onRemove={() => emit("remove")}>
					{{
						leading: () => (
							<svg viewBox="0 0 24 24" data-icon="leading">
								<circle cx="12" cy="12" r="8" />
							</svg>
						),
						remove: () => (
							<svg viewBox="0 0 24 24" data-icon="remove">
								<circle cx="12" cy="12" r="10" />
							</svg>
						),
					}}
				</ITag>
			) : null}
			{scenario === "named" ? (
				<ITag label="Bug" removable={true} removeLabel="Bug entfernen" />
			) : null}
			{scenario === "long" ? (
				<div style="width: 6rem">
					<ITag label="A label far too long for its box" removable={true} />
				</div>
			) : null}
			{scenario === "sizes" ? (
				<div>
					{sizes.map((each) => (
						<ITag key={each} size={each} label={`Size ${each}`} />
					))}
				</div>
			) : null}
		</div>
	);
}
