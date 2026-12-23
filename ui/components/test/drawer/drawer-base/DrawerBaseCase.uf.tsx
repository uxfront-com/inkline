// A harness parent. `default` is a headless drawer with a field and an action, `close` one with a
// close button of its own, `bare` one with a title and nothing else, and `role` one whose page passes a
// role the types refuse, as an untyped page can. It emits `close` with what
// the drawer says, and closes it.
import { defineEmits, ref } from "@uxfront/unframework";

import IDrawerBase from "../../../src/components/drawer/headless/IDrawerBase.uf.tsx";

const ALERT = "alertdialog" as "dialog";

export default function DrawerBaseCase({
	scenario = "default",
}: {
	scenario?: "default" | "close" | "bare" | "role";
}) {
	const emit = defineEmits<{ close: [reason: string, value: string] }>();
	const open = ref(false);

	function closed(reason: string, value: string) {
		emit("close", reason, value);
		open.value = false;
	}

	return (
		<div>
			<button
				type="button"
				id="opener"
				onClick={() => {
					open.value = true;
				}}
			>
				Open
			</button>
			{scenario === "default" ? (
				<IDrawerBase
					id="share"
					title="Share project"
					description="Anyone with the link can read it."
					open={open.value}
					onClose={closed}
					class="mine"
				>
					{{
						default: () => <input id="link" aria-label="Link" />,
						actions: () => <button type="button">Copy link</button>,
					}}
				</IDrawerBase>
			) : null}
			{scenario === "close" ? (
				<IDrawerBase id="share" title="Share project" open={open.value} onClose={closed}>
					{{
						close: () => (
							<button type="button" data-slot="close" class="mine-close">
								Done
							</button>
						),
					}}
				</IDrawerBase>
			) : null}
			{scenario === "bare" ? (
				<IDrawerBase id="share" title="Share project" open={open.value} onClose={closed} />
			) : null}
			{scenario === "role" ? (
				<IDrawerBase
					id="share"
					title="Share project"
					role={ALERT}
					side="top"
					open={open.value}
					onClose={closed}
				/>
			) : null}
		</div>
	);
}
