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

Add `IDropdownMenu`, from `./styled`, with its six parts `IDropdownMenuItem`, `IDropdownMenuCheckboxItem`, `IDropdownMenuRadioGroup`, `IDropdownMenuRadioItem`, `IDropdownMenuGroup` and `IDropdownMenuSeparator`, which `npx inkline add dropdown-menu` copies into your project together, and their bases, like `IDropdownMenuBase`, from `.`, as the Open Components Dropdown Menu does. Render the menu right after a Button whose `popovertarget` is its `id`, with `ariaHaspopup="menu"`: it opens in the top layer below the trigger's start edge, or on the side `placement` names, flips when there's no room and scrolls its items on a small screen. Its keys are the standard menu's: the arrows, `Home`, `End` and typing move between items, `Enter` runs one, `Space` checks a checkbox or radio item and keeps the menu open, and `Escape`, `Tab` or a press outside closes it, with focus back on the trigger when an item ran. Bind `open`, and listen to `close` for its reason, one of `escape`, `outside`, `select`, `tab`, `trigger` or `closed`; an item fires `select`, a checkbox item binds `checked` and a radio group binds `value`. An item takes `disabled`, which keeps it focusable, `destructive` and a `shortcut` to show. On Astro the menu opens and closes with no script, and focus can't move into it. In `@inkline/theme`, the dropdown recipes are renamed for the component: `useDropdownRecipe()`, `useDropdownItemRecipe()`, `useDropdownLabelRecipe()`, `useDropdownSeparatorRecipe()` and `useDropdownArrowRecipe()` are now `useDropdownMenuRecipe()`, `useDropdownMenuItemRecipe()`, `useDropdownMenuLabelRecipe()`, `useDropdownMenuSeparatorRecipe()` and `useDropdownMenuArrowRecipe()`, with the classes `dropdown-menu`, `dropdown-menu-item` and so on, and the Field Group no longer joins a `.dropdown` with the controls beside it. **Breaking:** if you styled your own menu with the `useDropdown…Recipe()` functions or the `dropdown` classes, use the `useDropdownMenu…Recipe()` names and the `dropdown-menu` classes.
