// A harness parent. Each `scenario` renders a button that opens a drawer, and the drawer:
//
// - `default`: filters with two fields, Clear and Show results.
// - `bare`: a title and nothing else.
// - `form`: a `<form method="dialog">` whose buttons answer it.
// - `long`: content taller than the screen, whose only control is a link at its end. The sentence at
//   its start takes `data-autofocus`.
// - `nested`: a drawer whose button opens a Dialog. One press there closes both, the Dialog first.
//
// It emits `close` with what the drawer or the dialog says, and closes it unless `refuses` is set.
import { defineEmits, nextTick, ref } from "@uxfront/unframework";

import IButton from "../../../src/components/button/styled/IButton.uf.tsx";
import IDialog from "../../../src/components/dialog/styled/IDialog.uf.tsx";
import IDrawer from "../../../src/components/drawer/styled/IDrawer.uf.tsx";
import type { DrawerProps } from "../../../src/components/drawer/types.ts";

export interface DrawerCaseProps extends Partial<
	Pick<DrawerProps, "side" | "size" | "color" | "variant">
> {
	scenario?: "default" | "bare" | "form" | "long" | "nested";
	title?: string;
	/** Leaves the drawer open, whatever it asks. */
	refuses?: boolean;
}

export default function DrawerCase({
	scenario = "default",
	title = "Filters",
	side,
	size,
	color,
	variant,
	refuses = false,
}: DrawerCaseProps) {
	const emit = defineEmits<{ close: [panel: string, reason: string, value: string] }>();
	const open = ref(false);
	const asking = ref(false);

	function closed(reason: string, value: string) {
		emit("close", "drawer", reason, value);
		if (!refuses) {
			open.value = false;
		}
	}

	function closedDialog(reason: string, value: string) {
		emit("close", "dialog", reason, value);
		asking.value = false;
	}

	async function discard() {
		asking.value = false;
		await nextTick();
		open.value = false;
	}

	return (
		<div>
			<IButton
				id="opener"
				label="Open"
				onClick={() => {
					open.value = true;
				}}
			/>
			{scenario === "default" ? (
				<IDrawer
					id="filters"
					title={title}
					description="Narrow down the list."
					side={side}
					size={size}
					color={color}
					variant={variant}
					open={open.value}
					onClose={closed}
					class="mine"
					data-testid="filters-drawer"
				>
					{{
						default: () => (
							<>
								<label for="owner">Owner</label>
								<input id="owner" />
								<label for="tag">Tag</label>
								<input id="tag" />
							</>
						),
						actions: () => (
							<>
								<IButton variant="outline" label="Clear" />
								<IButton
									id="show"
									color="primary"
									label="Show results"
									onClick={() => {
										open.value = false;
									}}
								/>
							</>
						),
					}}
				</IDrawer>
			) : null}
			{scenario === "bare" ? (
				<IDrawer id="bare" title={title} closeLabel="Dismiss" open={open.value} onClose={closed} />
			) : null}
			{scenario === "form" ? (
				<IDrawer id="answer" title="Keep your filters?" open={open.value} onClose={closed}>
					{{
						actions: () => (
							<form method="dialog" aria-label="Answer">
								<button type="submit" value="keep">
									Keep
								</button>
							</form>
						),
					}}
				</IDrawer>
			) : null}
			{scenario === "long" ? (
				<IDrawer id="long" title="What's new" side={side} open={open.value} onClose={closed}>
					{{
						default: () => (
							<>
								<p id="first" tabindex="-1" data-autofocus="">
									Version 2.4 is out.
								</p>
								<div class="tall" />
								<a id="last" href="#releases">
									Read every release
								</a>
							</>
						),
						actions: () => <IButton label="Done" />,
					}}
				</IDrawer>
			) : null}
			{scenario === "nested" ? (
				<>
					<IDrawer id="project" title="Edit project" open={open.value} onClose={closed}>
						{{
							actions: () => (
								<IButton
									id="discard"
									label="Discard changes"
									onClick={() => {
										asking.value = true;
									}}
								/>
							),
						}}
					</IDrawer>
					<IDialog
						id="question"
						title="Discard changes?"
						open={asking.value}
						onClose={closedDialog}
					>
						{{
							actions: () => <IButton id="sure" label="Yes, discard" onClick={() => discard()} />,
						}}
					</IDialog>
				</>
			) : null}
		</div>
	);
}
