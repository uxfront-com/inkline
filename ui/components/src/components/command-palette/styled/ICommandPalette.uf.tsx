import { defineEmits, defineModel, defineSlots } from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";
import { commandPaletteRecipe, dialogRecipe } from "virtual:styleframe";

import IButton from "../../button/styled/IButton.uf.tsx";
import ICommandPaletteBase from "../headless/ICommandPaletteBase.uf.tsx";
import type { Command, CommandPaletteProps } from "../types.ts";

/**
 * The styled Command Palette: the headless one with the theme's dialog and command palette recipes, and
 * a ghost `IButton` to close it and to go back a page. People press `⌘K` or `Ctrl+K`, type a few letters
 * and press `Enter` to run a command. Give it `commands`, and act on the value `run` fires with, once
 * the palette has closed and given focus back. A command with a `page` opens a list of its own instead.
 *
 * `open` and `text` can each be bound, or left to the component. With `filter` off, a server can find
 * the commands for `text`, and `resultsFor` says which text they're for. Every attribute the palette
 * doesn't declare, `class` and `style` included, goes on the `<dialog>`, which mirrors `size` as
 * `data-size`. Its look is in `--command-palette--…` tokens, so one class on it restyles every part.
 */
export default function ICommandPalette({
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
	color = "neutral",
	variant = "solid",
}: CommandPaletteProps) {
	const open = defineModel<boolean>("open", { default: false });
	const text = defineModel<string>("text", { default: "" });
	const emit = defineEmits<{ run: [value: string] }>();
	const slots = defineSlots<{
		/** A command's icon, before its name, hidden from assistive technologies. */
		icon?(props: { command: Command }): Element;
		/**
		 * How a command reads in the list, in place of its label. It holds no button, link or field, since
		 * an option can't.
		 */
		command?(props: { command: Command; active: boolean }): Element;
	}>();

	// Each slot with props is filled here, with the default it stands for, rather than passed on as it
	// is: Angular's output loses the props of a slot passed on, so the icon's holder is always drawn,
	// and the recipe hides it while it's empty.
	return (
		<ICommandPaletteBase
			class={[dialogRecipe({ color, variant, size }), commandPaletteRecipe()]}
			id={id}
			commands={commands}
			title={title}
			label={label}
			placeholder={placeholder}
			openShortcut={openShortcut}
			filter={filter}
			resultsFor={resultsFor}
			loading={loading}
			size={size}
			closeLabel={closeLabel}
			backLabel={backLabel}
			emptyLabel={emptyLabel}
			loadingLabel={loadingLabel}
			resultLabel={resultLabel}
			resultsLabel={resultsLabel}
			v-model:open={open.value}
			v-model:text={text.value}
			onRun={(value: string) => emit("run", value)}
		>
			{{
				icon: (scope) => <>{slots.icon?.({ command: scope.command })}</>,
				command: (scope) => (
					<>
						{slots.command?.({ command: scope.command, active: scope.active }) ??
							scope.command.label}
					</>
				),
				close: () => (
					<IButton data-slot="close" label={closeLabel} variant="ghost" size="sm" iconOnly={true}>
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
									<path d="M18 6 6 18" />
									<path d="m6 6 12 12" />
								</svg>
							),
						}}
					</IButton>
				),
				back: () => (
					<IButton data-slot="back" label={backLabel} variant="ghost" size="sm" iconOnly={true}>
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
					</IButton>
				),
			}}
		</ICommandPaletteBase>
	);
}
