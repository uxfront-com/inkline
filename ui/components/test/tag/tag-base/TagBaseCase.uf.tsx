// A harness parent for the headless tag, with no recipe. `link` is a removable link with a class and
// an id of the page's own, `sized` has a size, `disabled` and `readonly` are removable links, and
// `unnamed` is removable with no label, which warns in development. `remove` reports each press.
import { defineEmits } from "@uxfront/unframework";

import ITagBase from "../../../src/components/tag/headless/ITagBase.uf.tsx";

export default function TagBaseCase({
	scenario = "link",
}: {
	scenario?: "link" | "sized" | "disabled" | "readonly" | "unnamed";
}) {
	const emit = defineEmits<{ remove: [] }>();

	return (
		<div>
			{scenario === "link" ? (
				<ITagBase
					label="Bug"
					href="#labels-bug"
					removable={true}
					class="mine"
					id="mine"
					onRemove={() => emit("remove")}
				/>
			) : null}
			{scenario === "sized" ? <ITagBase label="Bug" size="lg" /> : null}
			{scenario === "disabled" ? (
				<ITagBase label="Bug" href="#labels-bug" removable={true} disabled={true} />
			) : null}
			{scenario === "readonly" ? (
				<ITagBase label="Bug" href="#labels-bug" removable={true} readonly={true} />
			) : null}
			{scenario === "unnamed" ? (
				<ITagBase removable={true} onRemove={() => emit("remove")}>
					Bug
				</ITagBase>
			) : null}
		</div>
	);
}
