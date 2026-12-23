import { computed, defineEmits, defineModel, defineSlots, ref, watch } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";

import IButtonBase from "../../button/headless/IButtonBase.uf.tsx";
import IDialogBase from "../../dialog/headless/IDialogBase.uf.tsx";
import type { Command, CommandPaletteBaseProps, PaletteState } from "../types.ts";
import { initialState, paletteView } from "../view";
import ICommandPaletteControlBase from "./ICommandPaletteControlBase.uf.tsx";

// The Dialog, with a text field and a `role="listbox"` in its body. The Dialog does the modal, from the
// inert page to giving focus back, and names the palette with its title.
//
// `view.ts` says what the palette shows, `rank.ts` which commands match, and `layer.ts` does everything
// else in the page, from the keys to what's announced. It holds what people have done, and
// `ICommandPaletteControlBase`, which connects it, tells this component of each change.
//
// The ids come from `id`: `<id>-list`, `<id>-option-<n>` and `<id>-group-<n>`, with `n` from the place
// in the whole list, so the server and the browser agree and a command keeps its id as the list narrows.
// The text field has no `name`, and an empty `form` keeps it out of any form around the palette. Every
// attribute the palette doesn't declare, classes and styles included, goes on the `<dialog>`.
//
// On Astro, which runs no client code, it renders closed and nothing opens it.
export default function ICommandPaletteBase({
	id,
	commands,
	title = "Commands",
	label = "Search commands",
	placeholder,
	openShortcut = "mod+k",
	filter = true,
	resultsFor,
	loading = false,
	size = "md",
	closeLabel = "Close",
	backLabel = "Back",
	emptyLabel = "No commands found",
	loadingLabel = "Loading commands",
	resultLabel = "{count} command",
	resultsLabel = "{count} commands",
}: CommandPaletteBaseProps) {
	/** Whether it's open. Bound or not. */
	const open = defineModel<boolean>("open", { default: false });
	/** What people typed. Bound or not. */
	const text = defineModel<string>("text", { default: "" });
	/** People ran the command with this `value`, and the palette has closed and given focus back. */
	const emit = defineEmits<{ run: [value: string] }>();
	const slots = defineSlots<{
		/** A command's icon, before its name, hidden from assistive technologies. */
		icon?(props: { command: Command }): Element;
		/**
		 * How a command reads in the list, in place of its label. It holds no button, link or field, since
		 * an option can't.
		 */
		command?(props: { command: Command; active: boolean }): Element;
		/**
		 * The close button. The palette handles a press on whatever has `data-slot="close"`, so keep that
		 * on yours.
		 */
		close?(): Element;
		/** The button that goes back a page. Keep `data-slot="back"` on yours, for the same reason. */
		back?(): Element;
	}>();
	/** What people have done, as `layer.ts` last said. */
	const state = ref(initialState(text.value));
	/** The text field's text. */
	const field = ref(text.value);
	/** The last thing asked of `open`, in an object, so the same twice is two. */
	const asked = ref<{ open: boolean } | undefined>(undefined);

	const settings = computed(() => ({
		id,
		commands,
		title,
		openShortcut,
		filter,
		resultsFor,
		loading,
		emptyLabel,
		loadingLabel,
		resultLabel,
		resultsLabel,
		open: open.value,
	}));
	const view = computed(() => paletteView(settings.value, state.value));
	const activeId = computed(() => view.value.active?.id);
	/** Changes when the list has to scroll: a new highlight, a new search or another page. */
	const place = computed(() =>
		[activeId.value, state.value.pages.length, state.value.text].join("\n"),
	);

	watch(
		() => asked.value,
		(next) => {
			if (next) open.value = next.open;
		},
	);

	function changeField(next: string) {
		field.value = next;
	}

	function ask(next: boolean) {
		asked.value = { open: next };
	}

	return (
		<IDialogBase
			id={id}
			title={view.value.heading}
			open={open.value}
			size={size}
			closeLabel={closeLabel}
		>
			{{
				close: slots.close,
				default: () => (
					<ICommandPaletteControlBase
						settings={settings.value}
						place={place.value}
						v-model:text={text.value}
						v-model:progress={state.value}
						onFieldChange={changeField}
						onOpenChange={ask}
						onRun={(value: string) => emit("run", value)}
					>
						<div data-slot="search">
							{state.value.pages.length > 0
								? (slots.back?.() ?? (
										<IButtonBase data-slot="back" label={backLabel} iconOnly={true}>
											{{
												leading: () => (
													<svg
														viewBox="0 0 24 24"
														width="1em"
														height="1em"
														fill="none"
														stroke="currentColor"
														stroke-width="2"
														stroke-linecap="round"
														stroke-linejoin="round"
													>
														<path d="M19 12H5" />
														<path d="m12 19-7-7 7-7" />
													</svg>
												),
											}}
										</IButtonBase>
									))
								: null}
							<input
								type="text"
								form=""
								data-slot="control"
								data-autofocus=""
								role="combobox"
								autocomplete="off"
								autocapitalize="off"
								spellcheck="false"
								enterkeyhint="go"
								aria-autocomplete="list"
								aria-expanded="true"
								aria-controls={`${id}-list`}
								aria-activedescendant={state.value.heard ? activeId.value : undefined}
								aria-label={label}
								placeholder={placeholder}
								v-model={field.value}
							/>
						</div>
						{/* It scrolls, so browsers would put it in the tab order without a `tabindex`. */}
						<div
							id={`${id}-list`}
							data-slot="list"
							role="listbox"
							aria-label={view.value.heading}
							tabindex="-1"
						>
							{view.value.sections.map((section) => (
								<div
									key={section.key}
									role={section.label === undefined ? "none" : "group"}
									data-slot={section.label === undefined ? undefined : "group"}
									aria-labelledby={section.label === undefined ? undefined : section.id}
								>
									{section.label === undefined ? null : (
										<div id={section.id} role="presentation" data-slot="group-label">
											{section.label}
										</div>
									)}
									{section.rows.map((row) => (
										<div
											key={`${row.id} ${row.key}`}
											id={row.id}
											data-slot="option"
											role="option"
											aria-selected={activeId.value === row.id ? "true" : "false"}
											aria-disabled={row.option.disabled ? "true" : undefined}
											aria-describedby={row.option.shortcut ? `${row.id}-shortcut` : undefined}
											data-active={activeId.value === row.id ? "true" : undefined}
										>
											{slots.icon ? (
												<span data-slot="icon" aria-hidden="true">
													{slots.icon?.({ command: row.option })}
												</span>
											) : null}
											<span data-slot="option-label">
												{slots.command?.({
													command: row.option,
													active: activeId.value === row.id,
												}) ?? row.option.label}
											</span>
											{row.option.shortcut ? (
												<kbd id={`${row.id}-shortcut`} data-slot="shortcut" aria-hidden="true">
													{row.option.shortcut}
												</kbd>
											) : null}
										</div>
									))}
								</div>
							))}
						</div>
						{/* A listbox holds options only, so this is beside it, and the live region reads it. */}
						{view.value.message ? (
							<div data-slot="empty" aria-hidden="true">
								{view.value.message}
							</div>
						) : null}
					</ICommandPaletteControlBase>
				),
			}}
		</IDialogBase>
	);
}
