---
"@inkline/react": minor
"@inkline/vue": minor
"@inkline/svelte": minor
"@inkline/solid": minor
"@inkline/angular": minor
"@inkline/qwik": minor
"@inkline/astro": minor
"@inkline/theme": minor
---

Add `ICommandPalette`, from `./styled`, which `npx inkline add command-palette` copies into your project, and its bases, `ICommandPaletteBase` and `ICommandPaletteControlBase`, from `.`, as the Open Components Command Palette does. It's a list of your app's commands that people open from anywhere with `⌘K` or `Ctrl+K`, search and run from the keyboard. Give it an `id` and its `commands`, alone or in groups, each with a `value` and a `label` and, if needed, `keywords`, a `shortcut` to show, `disabled` and a `page` of commands of its own. Their types, `Command` and `CommandGroup`, come from `.` too. `run` fires with the command's `value`, once the palette has closed and given focus back. As people type, the best match comes first and is highlighted, and case, accents and one typo in a longer word don't hide a command. `Escape` clears the text, then goes back a page, then closes. Bind `open` and `text`, or leave them to it, and change the shortcut with `openShortcut`, or turn it off with `""`. To find commands on a server, set `filter` to `false`, and `resultsFor` to the text your `commands` are the results for. It opens in the Dialog, so it takes the Dialog's `color`, `variant` and `size`, and one class that sets its `--command-palette--` tokens restyles it. On Astro it renders closed and runs nothing, so put another framework's in an island there. In `@inkline/theme`, `useCommandPaletteRecipe()` adds the `command-palette` class, which goes beside the `dialog` one.
