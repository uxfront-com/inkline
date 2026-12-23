// A harness parent, with one scenario for each thing the Open Components Badge rules check. `count` has
// an `accessibleLabel`, and takes a `count` so a test can change it. `icon` has a leading icon, with text
// of its own that nobody should hear, and `icon-only` shows nothing else, once with its label alone and
// once with an `accessibleLabel` too. `held` puts a badge in a button, a tab and a heading, `sizes` has
// one of each size, and `root` passes attributes and a listener to the badge. `empty` has no text and
// `iconless` no icon, which both warn in development.
import { defineEmits } from "@uxfront/unframework";

import IBadge from "../../../src/components/badge/styled/IBadge.uf.tsx";

const sizes = ["xs", "sm", "md", "lg", "xl"] as const;

export default function BadgeStandardCase({
	scenario = "count",
	count = 3,
}: {
	scenario?:
		| "plain"
		| "count"
		| "icon"
		| "icon-only"
		| "held"
		| "sizes"
		| "root"
		| "empty"
		| "iconless";
	count?: number;
}) {
	const emit = defineEmits<{ end: [] }>();

	return (
		<div>
			{scenario === "plain" ? <IBadge label="New" accessibleLabel="" /> : null}
			{scenario === "count" ? (
				<IBadge
					label={String(count)}
					accessibleLabel={`${count} unread messages`}
					color="error"
					variant="soft"
					size="lg"
				/>
			) : null}
			{scenario === "icon" ? (
				<button type="button">
					<IBadge label="Paid">{{ leading: () => <i data-icon="check">✓</i> }}</IBadge>
				</button>
			) : null}
			{scenario === "icon-only" ? (
				<div>
					<button type="button">
						<IBadge label="Verified" iconOnly={true}>
							{{ leading: () => <i data-icon="check">✓</i> }}
						</IBadge>
					</button>
					<button type="button">
						<IBadge label="Verified" accessibleLabel="Verified account" iconOnly={true}>
							{{ leading: () => <i data-icon="check">✓</i> }}
						</IBadge>
					</button>
				</div>
			) : null}
			{scenario === "held" ? (
				<div>
					<button type="button">
						Inbox <IBadge label="3" accessibleLabel="3 unread messages" />
					</button>
					<button type="button" id="tight">
						Chat
						<IBadge label="99+" accessibleLabel="99+ unread messages" />
					</button>
					<button type="button">
						Labs <IBadge>Beta</IBadge>
					</button>
					<div role="tablist" aria-label="Issues">
						<button type="button" role="tab" aria-selected="true">
							Open <IBadge label="12" accessibleLabel="12 issues" />
						</button>
					</div>
					<h2>
						Reports <IBadge label="New" />
					</h2>
				</div>
			) : null}
			{scenario === "sizes" ? (
				<div>
					<IBadge label="New" />
					{sizes.map((size) => (
						<IBadge key={size} size={size} label="New" />
					))}
				</div>
			) : null}
			{scenario === "root" ? (
				<IBadge id="mine" class="extra" lang="de" label="Neu" onAnimationend={() => emit("end")} />
			) : null}
			{scenario === "empty" ? (
				<IBadge>{{ leading: () => <i data-icon="check">✓</i> }}</IBadge>
			) : null}
			{scenario === "iconless" ? <IBadge label="Verified" iconOnly={true} /> : null}
		</div>
	);
}
