// A harness parent. It owns the group's tags, between a button of the page's own before the group and
// a Reset button after it, and drops a tag from them when the group fires `remove`, unless `keep` is
// set. It emits `remove` with the value of each tag the group hands over. Its Drop button drops the
// first tag without a press, as an app might. `scenario` picks the group: `removable`, `fallback`,
// which names Reset as `fallbackFocus`, `links`, `disabled`, `readonly`, `mixed`, where only the first
// tag can be removed, `own`, where the second tag is disabled on its own, `empty`, `labelledby`, named by a visible heading and described by a hint,
// `named`, with German labels, `slots`, which fills `tag`, `leading` and `empty`, `unnamed`, with no
// name, `rest`, with attributes for the root, and `sizes`, a group of each size.
import { defineEmits, ref } from "@uxfront/unframework";

import ITagGroup from "../../../src/components/tag-group/styled/ITagGroup.uf.tsx";

const sizes = ["xs", "sm", "md", "lg", "xl"] as const;

export default function TagGroupCase({
	scenario = "removable",
	size = "md",
	keep = false,
}: {
	scenario?:
		| "removable"
		| "fallback"
		| "links"
		| "disabled"
		| "readonly"
		| "mixed"
		| "own"
		| "empty"
		| "labelledby"
		| "named"
		| "slots"
		| "unnamed"
		| "rest"
		| "sizes";
	size?: "xs" | "sm" | "md" | "lg" | "xl";
	keep?: boolean;
}) {
	const emit = defineEmits<{ remove: [value: string] }>();
	const first =
		scenario === "empty"
			? []
			: scenario === "links" ||
				  scenario === "disabled" ||
				  scenario === "readonly" ||
				  scenario === "labelledby"
				? [
						{ value: "bug", label: "Bug", href: "#labels-bug" },
						{ value: "docs", label: "Docs", href: "#labels-docs" },
					]
				: scenario === "mixed"
					? [
							{ value: "bug", label: "Bug" },
							{ value: "docs", label: "Docs", readonly: true },
						]
					: scenario === "own"
						? [
								{ value: "bug", label: "Bug" },
								{ value: "docs", label: "Docs", href: "#labels-docs", disabled: true },
							]
						: scenario === "slots"
							? [
									{ value: "bug", label: "Bug" },
									{ value: "docs", label: "Docs", href: "#labels-docs" },
								]
							: [
									{ value: "bug", label: "Bug" },
									{ value: "docs", label: "Docs" },
									{ value: "accessibility", label: "Accessibility" },
								];
	const tags = ref(first);

	function onRemove(value: string) {
		emit("remove", value);
		if (!keep) {
			tags.value = tags.value.filter((tag) => tag.value !== value);
		}
	}

	return (
		<div>
			<button type="button" id="before">
				Before
			</button>
			{scenario === "labelledby" ? (
				<>
					<h3 id="topics">Topics</h3>
					<p id="topics-hint">Each topic opens its page.</p>
					<ITagGroup ariaLabelledby="topics" ariaDescribedby="topics-hint" tags={tags.value} />
				</>
			) : scenario === "named" ? (
				<ITagGroup
					label="Etiketten"
					tags={tags.value}
					removable={true}
					removeLabel="{label} entfernen"
					removedLabel="{label} entfernt"
					emptyLabel="Keine Etiketten"
					onRemove={(tag: { value: string }) => onRemove(tag.value)}
				/>
			) : scenario === "slots" ? (
				<ITagGroup
					label="Labels"
					tags={tags.value}
					removable={true}
					onRemove={(tag: { value: string }) => onRemove(tag.value)}
				>
					{{
						tag: ({ tag }) =>
							tag.href ? (
								<>{tag.label}</>
							) : (
								<a href={`#router-${tag.value}`} data-router="">
									{tag.label}
								</a>
							),
						leading: ({ tag }) => (
							<svg viewBox="0 0 24 24" data-icon={tag.value}>
								<circle cx="12" cy="12" r="8" />
							</svg>
						),
						empty: () => <>Nothing here yet.</>,
					}}
				</ITagGroup>
			) : scenario === "unnamed" ? (
				<ITagGroup tags={tags.value} />
			) : scenario === "rest" ? (
				<ITagGroup id="mine" class="extra" data-test="group" label="Labels" tags={tags.value} />
			) : scenario === "sizes" ? (
				<div>
					{sizes.map((each) => (
						<ITagGroup key={each} size={each} label={`Labels, size ${each}`} tags={tags.value} />
					))}
				</div>
			) : (
				<ITagGroup
					label="Labels"
					tags={tags.value}
					size={size}
					removable={scenario !== "links"}
					disabled={scenario === "disabled"}
					readonly={scenario === "readonly"}
					fallbackFocus={scenario === "fallback" ? "reset" : undefined}
					onRemove={(tag: { value: string }) => onRemove(tag.value)}
				/>
			)}
			<button type="button" id="reset">
				Reset
			</button>
			<button
				type="button"
				id="drop"
				onClick={() => {
					tags.value = tags.value.slice(1);
				}}
			>
				Drop
			</button>
		</div>
	);
}
