# @inkline/angular

## 0.4.0

### Minor Changes

- d53c0be: Add `IAccordion` and `IAccordionItem`, from `./styled`, which `npx inkline add accordion` copies into your project, and their bases, `IAccordionBase` and `IAccordionItemBase`, from `.`, as the Open Components Accordion does. Put an `IAccordionItem` inside the Accordion for each section, with its `heading`, or a `headingContent` slot when that's more than text. Each section is the browser's own `<details>`, so it opens with a press, `Enter`, `Space`, find in page or a link into it, before any script loads and on Astro with none. Several sections can be open at once, and a `name` on the Accordion keeps it to one. Bind `open` to follow or set a section, and set `headingLevel`, `3` by default, to fit the page's outline. It takes a `color`, a `variant` and a `size`, and one class that sets its `--accordion--` tokens restyles it. In `@inkline/theme`, `useAccordionItemRecipe()` now styles the parts inside a `<details class="accordion-item">`, and your own Accordion markup changes in three ways. A closed `.accordion-content` is `visibility: hidden`, so its links no longer take focus or reach screen readers. For people who prefer reduced motion, it opens and closes with no height animation. And `.accordion-trigger` aligns its text to `start` rather than `left`, so it follows right-to-left text.
- 6666649: Add `IAlert`, from `./styled`, which `npx inkline add alert` copies into your project, and its base, `IAlertBase`, from `.`, as the Open Components Alert does. It tells people something they need to know or fix, right on the page. Its `type` is `info`, `success`, `warning` or `error`, and picks its color, its icon and the word screen readers hear first, which `typeLabels` translates. `heading` is a short first line, and a real heading once you set `headingLevel`. The message goes in the default slot, and Buttons and links in `actions`. An alert is quiet by default. For one that has just appeared, `announce="polite"` says it once through the page's live region, and `announce="assertive"` interrupts, for what can't wait. On Astro, `polite` says nothing, since that package runs no code in the page. `closable` adds a close button, named by `closeLabel`, which fires `close`: your app removes the alert and moves focus. In `@inkline/theme`, `useAlertRecipe()` styles it, as `outline`, `soft` or `subtle` and in three sizes, with seven of the standard's `--alert--` tokens and `--alert--font-size` to restyle it with one class. The `callout` recipes stay as they are. Two messages announced at once, like two toasts or two alerts, are now always read out in order.
- 5bd1a21: Add `IAvatarGroup`, from `./styled`, which `npx inkline add avatar-group` copies into your project, and `IAvatarGroupBase`, from `.`, as the Open Components Avatar Group does. It's a named list of overlapping faces: give it `people`, each an `AvatarGroupPerson` with a `value` and a `name`, and name the list with `label` or `ariaLabelledby`. It shows the first `max`, `5` by default, with the first face on top, then a count like "+3" that opens a panel with the names of the rest, by mouse, touch or keyboard, and on Astro too. `total` counts people your app hasn't loaded, `countHref` makes the count a link to a page with everyone, and `plain` makes it plain text. `size`, `shape`, `color` and `variant` set the look of every face, and the `person` slot draws one your way, like in a router's link. When the face or name that has focus goes away, focus moves to the one in its place, except on Astro, which runs no script. `personLabel`, `peopleLabel`, `restLabel` and `closeLabel` translate its words. In `@inkline/theme`, `useAvatarGroupRecipe()` keeps its options and defaults and now styles the parts `IAvatarGroup` renders. Avatars directly inside your own `.avatar-group` markup look the same in left-to-right text, and in right-to-left text they now overlap the right way around, so remove any margin you added to fix that.
- ac8d94c: Add `IAvatar`, from `./styled`, which `npx inkline add avatar` copies into your project, and its base, `IAvatarBase`, from `.`, as the Open Components Avatar does. It shows a person or a team from a photo (`src`, `srcset`, `sizes` and `loading`), and falls back to the `initials` you give it, then to an icon. A photo that fails or is taken away brings the initials back, even when it failed before the page's script ran, and an `<img>` of your own in the `image` slot falls back the same way. `alt` names the whole avatar, and without it screen readers skip the avatar, since the name is usually in text beside it. `status` draws a dot with a shape for `online`, `away`, `busy` and `offline`, and adds its word to the name, which `statusLabel` translates. It takes the recipe's `color`, `variant`, `shape` and `size`. On Astro, which runs no script in the page, a failed photo shows the browser's own frame in Firefox and Safari. In `@inkline/theme`, `useAvatarRecipe()` keeps its options, defaults and look, and now styles the parts `IAvatar` renders. It reads six more tokens, which the design tokens preset defines: `color.background`, `color.success`, `color.error`, `color.warning`, `color.warning-500` and `color.gray-400`. Without that preset, define them, since the build stops on a token it doesn't know.
- 49693cf: Bring `IBadge` and `IBadgeBase` to the Open Components Badge. Both take `accessibleLabel`, which screen readers read in place of the visible text, like "3 unread messages" for a "3", `iconOnly`, which keeps the label for screen readers and shows only the icon, and a `leading` slot for that icon. `IBadgeBase` also takes `color`, `variant` and `size`, and both show them as `data-color`, `data-variant` and `data-size`. In development, a badge with no text, or an `iconOnly` one with no icon, logs a warning. The root was a `<div>` and is now a `<span>` with its text in a `<span data-slot="label">`, so a badge is valid in a button, a heading or a paragraph. If your CSS or your tests select the badge as a `div`, select `.badge` instead, and `IBadgeBase`, which has no styles, now sits in the line of text unless you give it a `display`. `useBadgeRecipe` in `@inkline/theme` changes text colors that were too faint to read. `warning` text is now dark on `solid`, where it was white, and a darker shade on `outline` in light mode, and the text of the semantic `outline` colors is lighter in dark mode. Every size keeps its height, the text stays on one line, and one class of yours can restyle a badge through the recipe's nine `--badge--…` tokens, like `--badge--background`.
- 4541adb: Add `IBreadcrumb`, from `./styled`, which `npx inkline add breadcrumb` copies into your project, and its base, `IBreadcrumbBase`, from `.`, as the Open Components Breadcrumb does. It shows where a page sits in your site, as a trail of Links from the top down. Give it `items`, each with a `label` and an `href`, and the last one is the current page: it's still a link, in heavier text, with `aria-current="page"`. The base entry also exports the `BreadcrumbItem` type. A trail that doesn't fit wraps, with no name cut off, and `maxItems` collapses the middle of a very deep one behind a "…" button that opens it in place, with no script, so it works on Astro too. The `item` slot takes your router's link or an icon, and `separator` takes the place of the chevron, which screen readers skip and right-to-left pages mirror. `label` and `moreLabel` translate the names people hear, `size` is `sm`, `md` or `lg`, and `color` is `primary` or `neutral`. In `@inkline/theme`, `useBreadcrumbRecipe()` keeps its options, its defaults and its `.breadcrumb-separator`, and gains nine `--breadcrumb--…` tokens and the styles for the component's parts. They reach only a `data-slot="list"` element straight inside `.breadcrumb`, so a trail with your own markup looks the same as before.
- f8f76b9: Add `ICalendar`, from `./styled`, which `npx inkline add calendar` copies into your project, and its base, `ICalendarBase`, from `.`, as the Open Components Calendar does. People pick a date, or the two ends of a range with `range`, with the pointer or the keyboard, and `value` holds it as `YYYY-MM-DD`, or `{ start, end }`, so it never shifts with the time zone. `month` binds the month shown, `months` shows two, and `caption="select"` lets people jump to a month and a year. `min`, `max` and `unavailable` close days, each with a reason people see and hear, and `acrossUnavailable` lets a range run over them. `locale`, `firstDay` and `labels` set its language, its digits, its first day of the week and its own months, like Persian ones. On Astro, which runs no script in the page, it shows its dates and nothing can be picked. In `@inkline/theme`, `useCalendarRecipe()` keeps its options and defaults, gains a `variant` option and styles the parts `ICalendar` renders. Three looks change on markup of your own. Today gets a bar under its number and text that passes contrast in dark mode. The `soft` and `subtle` selections and the days inside a range get a mark with 3:1 against the calendar, and `outline` gets one in dark mode. And a range's corners and the presets' border follow the reading direction. The two recipes read two more tokens, which the design tokens preset defines: `color.primary-300` and `font-size.xs`. Without that preset, define them, since the build stops on a token it doesn't know.
- b56de38: Add `ICarousel`, from `./styled`, which `npx inkline add carousel` copies into your project, and its base, `ICarouselBase`, from `.`, as the Open Components Carousel does. People go through a few pictures or cards with a swipe, two buttons or the arrow keys, and nothing moves on its own. Pass `slides`, each with a `value` and a `label`, draw each one in the `slide` slot, and name the Carousel with `label`, or with `ariaLabelledby` and a `heading` slot. The count beside the buttons says which slides are in view, and screen readers hear where a press took them. Bind `value` to follow or set the first slide in view. Set `locale` and `labels` for another language, and `previous` and `next` for icons of your own. It takes a `color` and a `size`, and one class that sets its `--carousel--` tokens restyles it, like `--carousel--slide--width` for how wide a slide is. On Astro, which runs no script in the page, the list still scrolls by touch and with the arrow keys, but it has no count and no buttons. Each package also exports the types `CarouselSlide` and `CarouselLabels`. In `@inkline/theme`, `useCarouselRecipe()` styles it.
- 0702686: Add `IColorPicker`, from `./styled`, which `npx inkline add color-picker` copies into your project, and its base, `IColorPickerBase`, from `.`, as the Open Components Color Picker does. Give it an `id` and a `name`, and people type a color as hex, `rgb()`, `hsl()` or `oklch()`, or pick it from a panel with a square and a hue track. A line under the field says the color in words, or what's wrong with it, and a form sends `#rrggbb`. Bind `value` when your code needs it, and listen to `commit` for the color people settle on. Set `alpha` for an opacity track and `#rrggbbaa`, `swatches` for colors of your own, and `inline` for a panel in the page. Its words come from `labels`, in any language. On Astro, which runs no code in the page, it's the browser's own color field when it starts with a color, and a text field that takes hex when it's empty. In `@inkline/theme`, `useColorPickerFieldRecipe()` styles the field, the panel and its buttons. The thumb from `useColorPickerThumbRecipe()` now has a black ring around its white one, in place of its shadow, so it shows on any color.
- 6206531: Add `ICombobox`, from `./styled`, which `npx inkline add combobox` copies into your project, and its base, `IComboboxBase`, from `.`, as the Open Components Combobox does. It's a text field that suggests options from a list as people type. Pass it the same `options` as `ISelect`, and bind `value`, a string, or an array with `multiple`, which shows each value as a removable Tag. Typing narrows the list, ignoring case and accents, and picks nothing until people choose an option, or type its whole label. `allowCustomValue` keeps any text as the value, and `creatable` ends the list with an option that adds what people typed and fires `create`. To search on a server, set `filter` to `false`, bind `text` and pass the options that match. The arrows, `PageUp` and `PageDown` move the highlight, `Enter` and `Tab` pick it, and `Escape` closes the panel, then clears the text, so a Dialog around it stays open. It sends its value with a form through a hidden `<select>`, goes back to its first value on a reset, and takes its `id`, `required`, `disabled` and `size` from a Field's slot. Its panel, options and tags take the Select's `--select--` tokens, so one class restyles both. On Astro it shows and submits its value, and opens nothing, so put another framework's Combobox in an island there. In `@inkline/theme`, `useComboboxRecipe()` adds the `combobox` class, which goes beside the `select` one, and three `--combobox--empty--` tokens for the text shown when nothing matches.
- b23266f: Add `ICommandPalette`, from `./styled`, which `npx inkline add command-palette` copies into your project, and its bases, `ICommandPaletteBase` and `ICommandPaletteControlBase`, from `.`, as the Open Components Command Palette does. It's a list of your app's commands that people open from anywhere with `⌘K` or `Ctrl+K`, search and run from the keyboard. Give it an `id` and its `commands`, alone or in groups, each with a `value` and a `label` and, if needed, `keywords`, a `shortcut` to show, `disabled` and a `page` of commands of its own. Their types, `Command` and `CommandGroup`, come from `.` too. `run` fires with the command's `value`, once the palette has closed and given focus back. As people type, the best match comes first and is highlighted, and case, accents and one typo in a longer word don't hide a command. `Escape` clears the text, then goes back a page, then closes. Bind `open` and `text`, or leave them to it, and change the shortcut with `openShortcut`, or turn it off with `""`. To find commands on a server, set `filter` to `false`, and `resultsFor` to the text your `commands` are the results for. It opens in the Dialog, so it takes the Dialog's `color`, `variant` and `size`, and one class that sets its `--command-palette--` tokens restyles it. On Astro it renders closed and runs nothing, so put another framework's in an island there. In `@inkline/theme`, `useCommandPaletteRecipe()` adds the `command-palette` class, which goes beside the `dialog` one.
- 97773ca: Add `IContextMenu`, from `./styled`, which `npx inkline add context-menu` copies into your project, and its base, `IContextMenuBase`, from `.`, as the Open Components Context Menu does. It opens on a right-click, a long press, `Shift+F10` or the Menu key, for the things in your `area` that carry a `data-context-value`, and holds the Dropdown Menu's items. `open` fires with the thing's value before it shows, so its items can change with the thing, and `close` says why it closed. `label` names it, and it takes the recipe's `color`, `variant` and `size`. The browser's own menu still opens on a text field, on selected text and outside the area. On Astro, which runs no script in the page, the browser's own menu opens everywhere, so keep a visible button for each action. In `@inkline/theme`, the Context Menu recipes keep their names, axes and defaults, and two colors change, since they were too faint to read against the panel or a highlighted row. In `useContextMenuItemRecipe()`, the `destructive` text goes from `color.error` to `color.error-600` on a light surface, and from `color.error-400` to `color.error-300` on a dark one. A `dark` item in the light theme and a `light` item in the dark one now take their own surface's text and background, where they took the page's theme's. In `useContextMenuShortcutRecipe()`, the text goes from `color.gray-500` to `color.gray-650` on a light surface, and from `color.gray-400` to `color.gray-300` on a dark one. `useContextMenuRecipe()` also outlines the thing a menu is open for, by its `data-context-open`. The recipes read four more tokens, which the design tokens preset defines: `color.error-300`, `color.error-600`, `color.gray-300` and `color.gray-650`. Without that preset, define them, since the build stops on a token it doesn't know.
- 9a9eefb: Add `IDatePicker`, from `./styled`, which `npx inkline add date-picker` copies into your project, and its base, `IDatePickerBase`, from `.`, as the Open Components Date Picker does. People type a date the way their language writes it, or pick it from a calendar, and a line under the field says it back in words, or what's wrong with it. `value` holds the date as `YYYY-MM-DD`, or `{ start, end }` with `range`, and a form sends the same text under `name`. `min`, `max` and `unavailable` close days to typing and picking alike, and a form can't be sent with a date they refuse. `locale` sets the order, the digits and the months, like Persian ones, and `labels` the words. Before the script runs, and always on Astro, each date is the browser's own date field, which a form sends too. In `@inkline/theme`, `useDatePickerRecipe()` is new and lays the field out, and `useInputDateRecipe()` gains the `xs` and `xl` sizes the other field recipes have. Its three other sizes and its defaults stay the same.
- e2d3865: Add `IDrawer`, from `./styled`, which `npx inkline add drawer` copies into your project, and its base, `IDrawerBase`, from `.`, as the Open Components Drawer does. It's a modal Dialog on an edge of the screen, for a task or a set of filters. `side` puts it at the `start`, the `end`, which is the default, the `top` or the `bottom`, and `start` and `end` follow the reading direction. Everything else works as on `IDialog`: `id` and `title` are required, `open` is yours, `close` fires with why people want to leave, the content goes in the default slot and the Buttons in `actions`. `size` sets the width at the `start` and the `end`, and does nothing at the other two edges. It slides in from its edge unless people ask for less motion, slides out where the browser can keep it on top meanwhile, and keeps its content clear of a phone's notch when your page sets `viewport-fit=cover`. On Astro it renders closed, and a button with `commandfor` and `command="show-modal"` opens it. In `@inkline/theme`, `useDrawerRecipe()` gains the sides `start` and `end` beside `left` and `right`, and keeps its other options and its defaults. It also styles a native `<dialog class="drawer">` and the parts inside it by their `data-slot`. If you put the recipe on a `<dialog>` of your own, it's now hidden until it's open, fills its edge with no margin or padding, and dims the page behind it. A drawer on any other element looks the same as before.
- c4c8133: Add `IDropdownMenu`, from `./styled`, with its six parts `IDropdownMenuItem`, `IDropdownMenuCheckboxItem`, `IDropdownMenuRadioGroup`, `IDropdownMenuRadioItem`, `IDropdownMenuGroup` and `IDropdownMenuSeparator`, which `npx inkline add dropdown-menu` copies into your project together, and their bases, like `IDropdownMenuBase`, from `.`, as the Open Components Dropdown Menu does. Render the menu right after a Button whose `popovertarget` is its `id`, with `ariaHaspopup="menu"`: it opens in the top layer below the trigger's start edge, or on the side `placement` names, flips when there's no room and scrolls its items on a small screen. Its keys are the standard menu's: the arrows, `Home`, `End` and typing move between items, `Enter` runs one, `Space` checks a checkbox or radio item and keeps the menu open, and `Escape`, `Tab` or a press outside closes it, with focus back on the trigger when an item ran. Bind `open`, and listen to `close` for its reason, one of `escape`, `outside`, `select`, `tab`, `trigger` or `closed`; an item fires `select`, a checkbox item binds `checked` and a radio group binds `value`. An item takes `disabled`, which keeps it focusable, `destructive` and a `shortcut` to show. On Astro the menu opens and closes with no script, and focus can't move into it. In `@inkline/theme`, the dropdown recipes are renamed for the component: `useDropdownRecipe()`, `useDropdownItemRecipe()`, `useDropdownLabelRecipe()`, `useDropdownSeparatorRecipe()` and `useDropdownArrowRecipe()` are now `useDropdownMenuRecipe()`, `useDropdownMenuItemRecipe()`, `useDropdownMenuLabelRecipe()`, `useDropdownMenuSeparatorRecipe()` and `useDropdownMenuArrowRecipe()`, with the classes `dropdown-menu`, `dropdown-menu-item` and so on, and the Field Group no longer joins a `.dropdown` with the controls beside it. **Breaking:** if you styled your own menu with the `useDropdown…Recipe()` functions or the `dropdown` classes, use the `useDropdownMenu…Recipe()` names and the `dropdown-menu` classes.
- a783e0c: Add `IEmptyState`, from `./styled`, which `npx inkline add empty-state` copies into your project, and its base, `IEmptyStateBase`, from `.`, as the Open Components Empty State does. It stands where content would be, like a list with no items or a search that finds nothing, and says why there's none. `heading` says what's missing, and is a real heading once you set `headingLevel`. The explanation goes in the default slot, a picture in `media`, where screen readers skip it, and Buttons and links in `actions`. It's quiet by default. For one that has just appeared, `announce="polite"` says its heading and its text once through the page's live region. On Astro, it says nothing, since that package runs no code in the page. It never moves focus, and its heading can take focus from your code, for when people delete the last item. In `@inkline/theme`, `useEmptyStateRecipe()` styles it, in three sizes, with seven `--empty-state--` tokens to restyle it with one class. It takes the text color of the page, Card or Table it's in, and stays centered in the part of a wide Table people see.
- 842964a: Bring `IFieldGroup` and `useFieldGroupRecipe()` to the Open Components Field Group. The seams now hold on right-to-left pages, around a wrapper like a Field, and around a control that's `hidden`, where corners stayed round in the middle or square at the ends. Every control keeps its four borders and overlaps its neighbor by 1px, so nothing covers a focus ring or an error's border, and a popover, menu or tooltip in the group keeps its own look. Name the group with `label` or `ariaLabelledby`, which give it `role="group"`, and describe it with `ariaDescribedby`. If you wrapped the group in an element with `role="group"`, drop that wrapper when you add `label`, or screen readers announce two groups. The new `responsive` orientation is a column under `40rem` and a row from there up, and the root carries `data-orientation` and `data-block`. Three things look different in a group you already have. A visible line in the label's color separates two solid buttons, a thin band in the page's color runs around the focus ring, and a hovered control shows its border on all four sides. Set `--field-group--focus-band` when the group sits on another color. Badges join now, where they kept their own corners, and so do a Combobox and text in an element with `data-slot="text"`.
- 8f11693: Add `IFileUpload`, from `./styled`, which `npx inkline add file-upload` copies into your project, and its base, `IFileUploadBase`, from `.`, as the Open Components File Upload does. People choose files with a button, drop them on its area or paste them, and each file gets a row with its name, its size and a button that takes it out. `accept`, `maxSize` and `maxFiles` are its limits, and a message names each file it left out and why. `files` holds the list as plain data, typed `FileUploadItem`, so your app can start with files that are on your server, and set each one's `status`, `progress` and `error` as it sends them. `fileOf(id)`, from every package but Astro's, returns the browser's `File` for one people added. `remove`, `cancel` and `retry` each carry the file's id. A form sends the new files under `name`, and `labels`, typed `FileUploadLabels`, and `locale` set its language. Before the script runs, and always on Astro, it's the browser's own file field, which a form sends too. In `@inkline/theme`, `useFileUploadRecipe()` is new, with five sizes, three colors and two variants.
- 6505bda: Add `ILink`, from `./styled`, which `npx inkline add link` copies into your project, and its base, `ILinkBase`, from `.`, as the Open Components Link does. It takes people to a page, a section or a file, with its text in `label` or the default slot, and an optional decorative icon in `leading` and `trailing`. `variant` is `inline` by default, underlined for a sentence, or `standalone`, for a menu or a list of links, with at least 24 × 24px to press. `color` is `primary` by default, or `neutral`, which takes the color of the text around it. With `target="_blank"`, it ends with the words "(opens in new tab)", or the ones you give `newTabLabel`. Its root is the `<a>`, so `rel`, `download`, `aria-current` and a router's click handler land on it, and it works the same on Astro, since it needs no script. `useLinkRecipe` in `@inkline/theme` styles it through the standard's eight `--link--…` tokens, which one class of yours can set.
- 7def838: Add `INavigationMenu`, from `./styled`, which `npx inkline add navigation-menu` copies into your project, and its base, `INavigationMenuBase`, from `.`, as the Open Components Navigation Menu does. It holds a site's main links, and sections that open a panel of more of them with a press, never on hover. Give it `items`, each with a `label` and either an `href` or `items` of its own, and `current`, the `href` of the page people are on, which marks its link with `aria-current="page"` and its section's button with `aria-current="true"`. The base entry also exports the `NavigationMenuItem`, `NavigationMenuLink`, `NavigationMenuGroup` and `NavigationMenuSection` types. Under the width `collapse` names, `md` by default, the list folds behind a Menu button, and `v-model:open` tells you whether it's open. Sections and the folded list open with no script, so every link is in reach on Astro and before your page's script runs. The `item` slot takes your router's link, and `label` and `menuLabel` translate the names people hear. `color` is `light`, `dark` or `neutral`, `variant` is `ghost` or `link`, and `size` is `sm`, `md` or `lg`, like the Nav's. In `@inkline/theme`, `useNavigationMenuRecipe()` is new, with its `--navigation-menu--…` tokens. `useNavRecipe()` and `useNavItemRecipe()` don't change.
- 1eaf939: Add `INumberInput`, from `./styled`, which `npx inkline add number-input` copies into your project, and its base, `INumberInputBase`, from `.`, as the Open Components Number Input does. People type an amount the way their language writes it, like `1.234,5` in German, or step it with the arrow keys and two buttons, and a line under the field says what's wrong with it. Nothing changes what they typed: a number past `min` or `max`, or between two steps, is an error, and the scroll wheel leaves it alone. `value` holds a number, or `null` for an empty field, and `commit` fires once a change ends. A form sends the plain number under `name`, and can't be sent with one the rules refuse. `locale` sets the separators and the digits, `labels` the words, and `leading` and `trailing` hold a unit. Before the script runs, and always on Astro, it's the browser's own number field, which a form sends too. In `@inkline/theme`, `useNumberInputRecipe()` is new, and draws the buttons and the error beside the Input's own recipes.
- 5660839: Add `IOtpInput`, from `./styled`, which `npx inkline add otp-input` copies into your project, and its headless parts, `IOtpInputBase` and `IOtpInputControlBase`, from `.`, as the Open Components OTP Input does. It takes a short code in one native text field, drawn over a cell for each character, so paste, autofill, undo and screen readers meet an ordinary `<input>`. `length` takes 4 to 10 characters, `characters` takes `digits` or `letters-and-digits`, and `groupSize` draws a dash between groups that the value never has. A pasted `123-456` goes in as `123456`, digits from other scripts become `0` to `9`, and a whole code replaces what's there. `complete` fires once for each code people put in, after `value` is updated, and it never submits the form. On Astro, which runs no script in the page, the field sends what people typed, spaces and dashes included, so take them out on your server. On Angular, text typed before the page's script runs is lost as it starts. In `@inkline/theme`, `useOtpInputRecipe()` styles it, with the Input's `color` and `variant` and the sizes `sm`, `md` and `lg`. `useOtpRecipe()` and `useOtpCellRecipe()` keep their options, defaults and look.
- 78ae247: Add `IPagination`, from `./styled`, which `npx inkline add pagination` copies into your project, and its bases, `IPaginationBase`, `IPaginationButtonBase` and `IPaginationLinkBase`, from `.`, as the Open Components Pagination does. It moves people through a long list a page at a time. Bind `page` and give it `pages`, or `hasNext` when nobody knows how many there are. With an `href` like `"/orders?page={page}"` every page is a link that works before any script runs, and without one it's a button that changes `page` in place. Previous and Next stay in place and keep their focus on the first and the last page, and screen readers hear each page people press. `siblings` sets how many pages show on each side, `color`, `variant` and `size` its look, and `label`, `previousLabel`, `nextLabel`, `pageLabel` and `changedLabel` every word it says. On Astro, use `href`, since the buttons need a script. In `@inkline/theme`, two things about `usePaginationItemRecipe()` change for markup of your own. The current page, `active`, now has its colors swapped in every color and variant, where only its font weight changed before. A `disabled` item takes clicks again, so its cursor shows, and a link that keeps its `href` can now be followed: take the `href` off a disabled link. Every item also has a least width for each `size`, and is at least 44px each way on a touch screen, so the row stays steady from page to page.
- 97218db: Add `IProgress`, from `./styled`, which `npx inkline add progress` copies into your project, and its base, `IProgressBase`, from `.`, as the Open Components Progress does. It shows how far along a task is, or that it's running while nobody knows how far. Pass what's done as `value` and the whole as `max`, `100` by default, in your own unit, and screen readers get a whole percentage, rounded down, which is 100 only once the task is done. Leave `value` out, or pass `null`, and the bar moves without exposing a value. Name it with `ariaLabelledby` or `label`, say the value in words with `valueText`, and pick one of nine colors and five sizes. The bar announces nothing, so your page says what started and how it ended. In `@inkline/theme`, four fills of `useProgressBarRecipe` change shade, since they were too faint against the default track: `warning` is darker in light mode, `neutral` is darker in light mode and lighter in dark mode, and `light` and `dark` are now two grays that change with the mode, where each had one shade for both. Every fill now has a contrast of at least 3:1 there. Its horizontal animations and `inverted` follow the closest `dir`, so they mirror in right-to-left pages, and both recipes stay visible in forced colors mode. With reduced motion, an unknown bar fades in place across the whole track.
- 3596654: Add `ISelect`, from `./styled`, which `npx inkline add select` copies into your project, and its base, `ISelectBase`, from `.`, as the Open Components Select does. Pass it `options`, where an item is an option, a group with a `label` and its `options`, or `{ separator: true }`, and bind `value`, a string, or an array with `multiple`, which shows each value as a removable Tag. On a phone or a tablet it's the browser's own select, unless `nativeOnTouch` is `false`, and with a mouse its button opens a panel as wide as the field, in the top layer, which flips above when there's no room. Its keys are the standard select's: the arrows, `Home`, `End`, `PageUp`, `PageDown` and typing move the highlight, `Enter` or `Space` picks, `Tab` picks the highlighted option and moves on, and `Escape` closes only the panel, so a Dialog around it stays open. It takes `placeholder`, `disabled`, `readonly`, `required`, `name`, `form` and `autocomplete`, sends its value with a form, goes back to it on a reset, and takes its `id`, `required`, `disabled` and `size` from a Field's slot. `removeLabel`, `removedLabel` and `countLabel` translate what it says, and the `leading`, `selected`, `arrow`, `option`, `icon`, `tag`, `groupLabel` and `separator` slots replace each part. On Astro, a single Select is the browser's own select. In `@inkline/theme`, `useSelectRecipe()` now styles every part of the Select through the standard's `--select--` tokens, with the sizes `xs` to `xl`, and its `solid` variant is now `default`. Its `invalid`, `disabled` and `readonly` axes are gone, since the Select's own attributes style those states, and so are `useSelectPanelRecipe()`, `useSelectOptionRecipe()`, `useSelectChipRecipe()`, `useSelectArrowRecipe()`, `useSelectLabelRecipe()` and `useSelectSeparatorRecipe()`, with their `select-panel`, `select-option`, `select-chip`, `select-arrow`, `select-label` and `select-separator` classes. **Breaking:** if you styled your own select with these recipes, use `ISelect`, or `useSelectRecipe()` with `variant: "default"` in place of `"solid"`, and set the `--select--` tokens to restyle its parts.
- 9da2a93: Add `ISidebar`, from `./styled`, which `npx inkline add sidebar` copies into your project, and its base, `ISidebarBase`, from `.`, as the Open Components Sidebar does. Pass `items`, each a link, a group of links or a section with a heading, a `label` that names the navigation, and the `href` of the page people are on as `current`. The current link gets a bar, and its group opens. Set `collapsible` to let people fold the sidebar into a rail of icons, where a Tooltip names each one, and fill the `icon` slot. Below 768 pixels, the panel moves into a Drawer behind a "Menu" button, and `drawer` set to `false` keeps it in the page. Bind `collapsed`, `expanded` and `open` when your code needs them. It takes a `color`, a `variant` and a `size`, and `header`, `footer`, `action` and `bar` slots. On Astro, which runs no code in the page, groups still open and close, but nothing folds and "Menu" doesn't open, so set `drawer` to `false` there. The types `SidebarItem`, `SidebarLink`, `SidebarGroup` and `SidebarSection` are exported from `.`. In `@inkline/theme`, the Sidebar recipes change a sidebar you built by hand. A menu button or a sub-menu button with `aria-current` now has a bar at its start. The borders, badges, actions and sub-menus use logical sides, so they mirror in a right-to-left page.
- e543760: Add `ISkeleton`, from `./styled`, which `npx inkline add skeleton` copies into your project, and its base, `ISkeletonBase`, from `.`, as the Open Components Skeleton does. It holds the place of content while it loads. Pick what it stands in for with `shape`, which is `text` by default, `circle` or `block`, and pass the number of `lines` a text has. Each line is exactly as tall as a line of the text around it, so nothing moves when the text arrives, and a class sets the size of a circle or a block. It's hidden from screen readers and announces nothing, so your page says what's loading and how it ended. In `@inkline/theme`, `useSkeletonRecipe` looks different where you already use it. Its pulse ran for as long as the skeleton showed, and it now ends after two, 4 seconds in all. Its dark fill was `gray-800`, which nobody could see on a dark card, and it's now the lighter `gray-700`. The pulse also stops with reduced motion, the fill has at least 3:1 and no pulse for people who ask for more contrast, and it stays visible in forced colors mode. Its `size` has one new value, `auto`, which sets no height. The recipe now reads the `contrast-more` modifier as well as `dark`, and `useModifiersPreset` registers both.
- cae1207: Add `ISlider`, from `./styled`, which `npx inkline add slider` copies into your project, and its base, `ISliderBase`, from `.`, as the Open Components Slider does. Bind `value`, or `start` and `end` with `range`, whose thumbs keep `minGap` between them. Each thumb is the browser's own `<input type="range">`, so it takes the keyboard, one press on the track, a drag and a touch screen reader, and a form sends and resets it. `commit` fires once at the end of a change. It takes `marks`, a `valueText` for screen readers, an `orientation`, a `color` and a `size`, and it's at least 24px to press, or 44px on a touch screen. `IField`'s label now has an `id`, the Field's `id` with `-label` after it, so a range in a Field can take its name from it. In `@inkline/theme`, a slider with your own markup changes in four ways. The `warning`, `light`, `dark` and `neutral` fills and thumbs have new shades, with 3:1 contrast on the default track, where some were too faint to see. The page scrolls under a finger that crosses the slider, since `useSliderRecipe()` sets `touch-action: pan-y`, or `pan-x` when it's vertical, in place of `none`. Its fill can start anywhere on the track: give the track and the fill `data-slot="track"` and `data-slot="fill"`, the root `data-range`, and set `--slider--start` and `--slider--end`, from 0 to 1. And `disabled` no longer sets `pointer-events: none`, so your slider takes drags while it's disabled unless its script ignores them.
- 14342dc: Add `IStepper`, from `./styled`, which `npx inkline add stepper` copies into your project, and its base, `IStepperBase`, from `.`, as the Open Components Stepper does. It shows people which step of a longer task they're on, what's done and what's left, and takes them back to a step they've reached. Pass it `steps` and a `label`, and set `value` to the current one. A step's `status` is `done` or `error`, and `optional` says people can leave it out. Each state looks different without its color, and screen readers hear it in words, which `labels` translates. A step people can go to is a link when it has an `href`, and a button that sets `value` when it doesn't. The others are plain text, with no tab stop. With little room, a horizontal Stepper shows its marks under one line that names the current step, and pressing the line opens the whole list. A vertical one shows every name at any width. On Astro, which runs no code in the page, the links and that line work and the buttons do nothing, so give each step an `href` there. In `@inkline/theme`, `useStepperRecipe()` styles it, in two colors and three sizes, with 13 `--stepper--` tokens to restyle it with one class.
- 223ce29: Add `ITable`, from `./styled`, which `npx inkline add table` copies into your project, and its base, `ITableBase`, from `.`, as the Open Components Table does. Give it a `caption`, `columns` and `rows`, each row with an `id`, and it draws a native `<table>` whose first column names each row. A `cell` slot takes anything richer than text, like a Badge or a Button. Set `sortable` on a column and bind `sort`: a press on its header asks for a new order, your app sorts the rows, and screen readers hear the new order once the rows are there. Set `selectable` and bind `selected` to select rows, which stay selected as people turn pages. `loading`, `error` and an empty table each say so in a row and out loud, and the rows already there stay. A table wider than its place scrolls in a region of its own, never the page, and `stickyHeader` and `stickyColumn` keep its headers and names in view. It takes a `color`, a `variant` and a `size`, and one class that sets its `--table--` tokens restyles it. In `@inkline/theme`, `useTableRecipe()` styles the same markup.
- 44641e1: Add `ITabs`, from `./styled`, which `npx inkline add tabs` copies into your project, and its base, `ITabsBase`, from `.`, as the Open Components Tabs does. People switch between panels of related content, with a press, the arrow keys, `Home` and `End`. Pass it an `id`, a `label` and `tabs`, and draw each panel in the `panel` slot, which gets its `tab`. The `tab` and `leading` slots draw a count or an icon in each tab, and `value` is there to bind when your code needs the open one. Each tab is a link to its panel at `#<id>-<value>`, so people can share it, a link to anything inside a closed panel opens its tab, and so does the browser's find in page where it supports `hidden="until-found"`. A closed panel stays in the page and keeps what people typed. Set `activation` to `manual` for panels that take time to load, and `orientation` to `vertical` for a column of tabs, which moves above its panel when there's no room beside it. On Astro each tab's link still opens its panel, with no arrow keys. In `@inkline/theme`, `useTabsRecipe()` gains the `color` and `variant` axes and the `--tabs--` tokens, which style the parts of `ITabs`. Three recipes also look different on markup of your own. In `useTabsListRecipe()`, triggers that don't fit wrap onto more rows, and in `useTabsTriggerRecipe()` a long label wraps too, where both used to run off the screen. A vertical `line` list draws its rule on the edge that faces the panel in right-to-left languages, where it stayed on the right. A vertical list is as wide as its labels, up to half the row, where long ones wrap. And the open trigger in `pill` and `soft` draws a 2px mark, since its fill alone was too pale to see, `aria-disabled="true"` looks as `disabled` does, and the open trigger keeps its mark in Windows contrast themes.
- d694956: Add `ITagGroup`, from `./styled`, which `npx inkline add tag-group` copies into your project, and `ITagGroupBase`, from `.`, as the Open Components Tag Group does. It's a named list of Tags: give it `tags`, each with a `value` and a `label`, and name it with `label` or with `ariaLabelledby`, the id of a visible heading. It wraps onto as many rows as it needs, in the Tag's five sizes, `md` by default, and keeps rows far enough apart that no tag's hit area covers another, further on a touch screen. With `removable`, each tag's remove button fires `remove` with its entry, and the group keeps the tag until you drop it from `tags`. Then focus moves to the next tag's remove button, the element whose id you give `fallbackFocus`, the previous tag's, or the empty state, and the page's live region says "Bug removed". `removeLabel` and `removedLabel` are templates, `"Remove {label}"` and `"{label} removed"` by default, and `emptyLabel` is what it says with no tags, `"No tags"` by default. The `tag`, `leading` and `empty` slots fill each tag's label and icon and the empty state, and `ITagGroupBase` takes an `item` slot that replaces each whole tag. On Astro the group renders in full, and its remove buttons do nothing without a script of your own. `useTagGroupRecipe` in `@inkline/theme` styles it through the standard's five `--tag-group--…` tokens, which one class of yours can set.
- eba5519: Add `ITag`, from `./styled`, which `npx inkline add tag` copies into your project, and `ITagBase`, from `.`, as the Open Components Tag does. It's a label for what something is about, set by `label` or the default slot, in five sizes from `xs` to `xl`, `md` by default, with an optional `leading` icon. Give it an `href` and its label is a link. Make it `removable` and it gets a remove button named "Remove" and the label, or the whole name you give `removeLabel`, which fires `remove` and leaves taking the tag away to you. `disabled` drops the remove button and turns the link off, and `readonly` drops the remove button and keeps the link. On Astro the remove button renders and does nothing without a script of your own. `useTagRecipe` in `@inkline/theme` styles it through the standard's eleven `--tag--…` tokens, which one class of yours can set.
- 4287156: Add `ITimePicker`, from `./styled`, which `npx inkline add time-picker` copies into your project, and its base, `ITimePickerBase`, from `.`, as the Open Components Time Picker does. People type a time the way their language writes it, or pick it from a list, and a line under the field says it back in words, or what's wrong with it. `value` holds the time as `HH:mm`, and a form sends the same text under `name`. `min`, `max` and `unavailable` close times to typing and picking alike, also past midnight, and a taken time stays in the list with its reason. `interval` sets the minutes between the list's times, `openAt` where it opens, `locale` the clock, the digits and the words for AM and PM, and `labels` the rest of the words. Before the script runs, and always on Astro, it's the browser's own time field, which a form sends too. Each package also exports the `UnavailableTimes` type. In `@inkline/theme`, `useTimePickerRecipe()` is new, and styles what the field's `useSelectRecipe()` and `useComboboxRecipe()` leave out.
- ae54276: Add `IToaster`, from `./styled`, and `IToasterBase`, from `.`, with the `toast()` function, which shows a short message like "Changes saved", as the Open Components Toast does. Put one Toaster last in your app's layout, then call `toast(message, { type, id, action })` from anywhere: it returns `{ id, dismiss }`, and `toast`, `ToastOptions`, `ToastType`, `ToastAction` and `ToastHandle` come from the package's root. A toast is announced politely without moving focus, stays at least 6 seconds and longer for longer text, pauses while people point at it, focus it or leave the page, and, with an action or as a `warning` or an `error`, stays until people close it. At most three show, newest first, and `F8` moves focus to the newest. While a modal dialog is open, the stack and its live region move inside it. The Toaster takes `label`, `hotkey`, `max`, `duration`, `closeLabel`, `typeLabels` and `actionHint`, a string with `{action}` in it. On a server, `toast()` stores nothing, so one request's toast never reaches another's page. On Astro, which runs no code in the page, `IToaster` renders the empty, closed stack and the package has no `toast()`: copy the Toaster for React and render it with `client:load`. The page's live region, which a loading Button and a Textarea's count also use, now keeps each message as a node of its own for 5 seconds, so two messages in a row are both heard, and waits 100 ms before it speaks into a region it has just added or moved. In `@inkline/theme`, `useToasterRecipe()` is new, for the stack, and `useToastRecipe()` now styles each toast in a Toaster by its `data-type`, with no `variant`, `size` or `orientation` axis; `useToastIconRecipe()`, `useToastContentRecipe()`, `useToastTitleRecipe()`, `useToastDescriptionRecipe()`, `useToastProgressRecipe()`, `useToastDismissRecipe()` and `toastAccentColorVariants` are gone. **Breaking:** if you styled your own toast markup with the removed recipes or with `useToastRecipe()`'s `variant`, `size` or `orientation`, render an `IToaster` and call `toast()` instead, or keep a copy of the 0.3.0 recipes in your project.
- 4cd94fd: Add `IToggleGroup`, from `./styled`, which `npx inkline add toggle-group` copies into your project, and its three base parts, `IToggleGroupBase`, `IToggleGroupRadioBase` and `IToggleGroupButtonBase`, from `.`, as the Open Components Toggle Group does. People pick from two to five short options, like a view or a text style, and see the effect at once. Pass it `options` and a `label`, and bind `value`. One option is on at a time, as native radios that send their value with a form under `name` and go back to the first one when the form resets. With `multiple` any number can be on, as buttons with `aria-pressed`, and `value` is an array. The `leading` slot draws an icon before each label, `iconOnly` keeps the label for screen readers alone, and `orientation` set to `vertical` stacks the items. On Astro people can pick one, and `multiple` needs another framework's island. In `@inkline/theme`, a pressed toggle from `useToggleRecipe()` looks different: it swaps its fill and text for a pair with strong contrast, where it took the hover fill and people couldn't tell on from hover. The `light` and `dark` colors in `outline` and `ghost` now take a soft tint on hover, where they swapped to the opposite surface. A long label wraps, where it ran off the screen, the same look applies to a `.toggle` label while the radio or checkbox inside it is checked, and a pressed toggle shows in Windows contrast themes. Toggles inside `useToggleGroupRecipe()` are at least 44 × 44px on touch screens.
- 1a81f0c: Add `ITreeView`, from `./styled`, which `npx inkline add tree-view` copies into your project, and its base, `ITreeViewBase`, from `.`, as the Open Components Tree View does. Pass `items`, each with an `id`, a `label` and its own `children`, and a `label` that names the tree. People open and close branches with a press or the arrow keys, and go to an item by typing its name. Bind `expanded` and `selected` when your code needs them, and set `selection` to `multiple` for checkboxes, or to `none`. A branch with `lazy` fires `load` with its id when it needs its items: set its `children`, or `failed`, and people can try again. An item with an `href` is a link. It takes a `size`, an `icon` and an `item` slot, and one class that sets its `--tree-view--` tokens restyles it. On Astro, which runs no code in the page, the branches in `expanded` show and a press follows a link, but nothing opens or closes, and the keyboard reaches only one item. In `@inkline/theme`, `useTreeViewRecipe()` styles it.

### Patch Changes

- c1c2cdc: Stop `ICarousel` and `ICarouselBase` from leaving a slide cut off when people press `Tab` quickly. When focus moved into a slide while the list was still scrolling, the list could stop between two slides and stay there. Now it goes on until the whole slide is in view, unless people scroll the list themselves.

## 0.3.0

### Minor Changes

- 80c095a: Export every slot directive, so a standalone component can import the one its template uses. Before, the package exported only the components, so `<ng-template ufIButtonLeading>` had no directive to import. The base components' directives come from `@inkline/angular`: `IButtonBaseLeading`, `IButtonBaseSpinner`, `IButtonBaseTrailing`, `ICheckboxGroupBaseOptions` and `IFieldBaseDefault`. The styled components' come from `@inkline/angular/styled`: `IButtonLeading`, `IButtonTrailing`, `IFieldDefault`, `IInputActions`, `IInputLeading` and `IInputTrailing`.
- 80c095a: feat(components): ship the base components from the root, with types and a server render
  
  Each package's root entry, `.`, now holds the base components, like `IButtonBase`, and imports no
  stylesheet and no Styleframe. The styled components, like `IButton`, move to `./styled`, and
  `./css` stays their stylesheet. Angular and Qwik now ship a `./css` too.
  
  - Every package ships type declarations for `.` and `./styled`, inside the package. Before, only
    Astro's resolved in a project that installs it.
  - Svelte and Solid ship a server build of each entry, and `exports` picks it under the same
    conditions as the framework's own runtime. So a base or styled component renders on a server,
    where Svelte threw `effect_orphan` and Solid threw "Client-only API called on the server side".
    The Svelte build is compiled with Svelte 5.59.
  - `@styleframe/runtime` stays a dependency, for `./styled`, and no build inlines it.
  - `@inkline/angular` lists `@angular/common` 22 as a peer dependency, since the components import
    it.
  
  ## Migration
  
  **Breaking:** `./headless` is gone, and `.` no longer exports the styled components.
  
  - `import { IButtonBase } from "@inkline/<framework>/headless"` becomes
    `import { IButtonBase } from "@inkline/<framework>"`.
  - `import { IButton } from "@inkline/<framework>"` becomes
    `import { IButton } from "@inkline/<framework>/styled"`.
- 337faea: Add `ICard`, from `./styled`, which `npx inkline add card` copies into your project, and `ICardBase`, from `.`, as the Open Components Card does. It groups what people need to know about one thing under a heading, set by `heading` or, for your router's link, the `headingContent` slot, at the `headingLevel` you pick, `3` by default. The `eyebrow`, `media`, default, `actions` and `footer` slots are optional, and only those you give render. `element` renders an `article`, the default, a `section` or a `div`, and in a list you put each card in an `<li>` of your own. Give it an `href`, and pressing anywhere on the card follows its link while the Buttons in `actions` still do their own job. It needs no script, so it works the same on Astro. `useCardRecipe` in `@inkline/theme` now also styles the parts the Card renders, by their `data-slot`, and nobody's card changes unless it already has children with those `data-slot` values.
- 51afb47: Add `IDialog`, from `./styled`, and `IDialogBase`, from `.`, which take people's full attention for one task, as the Open Components Dialog does. It's a native `<dialog>` with a fixed order of parts: `title`, the close button and `description`, then the default slot and the `actions` slot. `id` and `title` are required. It opens while `open` is `true`, moves focus inside, keeps the page behind it inert and still, and gives focus back when it closes. It never closes on its own: `close` fires with a reason, `escape`, `close-button`, `backdrop`, `action` or `closed`, and the value of the `<form method="dialog">` button that answered it, and you set `open` to `false`. `role="alertdialog"` is for a confirmation that needs an answer, so it has no close button and ignores a press on the backdrop. `size` is `sm`, `md` or `lg`. On Angular, the event is `ufClose`, and you bind the title as `[title]`. On Astro, which runs no client code, it renders closed, and a script of your own opens it. A Button that starts loading and a Textarea's character count are now announced inside an open dialog, where screen readers heard nothing before. In `@inkline/theme`, the Modal recipes are now the Dialog recipes, made for a native `<dialog>`: `useModalRecipe()` is `useDialogRecipe()`, `useModalHeaderRecipe()` is `useDialogHeaderRecipe()`, `useModalBodyRecipe()` is `useDialogBodyRecipe()` and `useModalFooterRecipe()` is `useDialogFooterRecipe()`, and their classes start with `dialog` in place of `modal`. `useModalOverlayRecipe()` is gone, since `useDialogRecipe()` styles the dialog's own `::backdrop`.
- 5124e95: feat(components): add the Field, and `required` on the Switch
  
  `IField`, from `./styled`, and `IFieldBase`, from `.`, give one form control its label, its hint and its
  error message, and tie them to it for assistive technologies, as the Open Components Field does.
  The Field's default slot hands the control the props to put on it: `id`, `ariaDescribedby`,
  `ariaInvalid`, `required`, `disabled` and `size`, and a Radio Group's `hint` and `error`. Spread or
  bind them onto the control, and set `size` on the Field rather than the control.
  
  - `id` is required. The label's `for` and the ids of the hint and error come from it.
  - `control` says what the Field holds: `text` (the default), `checkbox`, `switch`,
    `checkbox-group` or `radio-group`. It sets where the label, hint and error go, and the root
    mirrors it as `data-control`, with `size` as `data-size`.
  - A Checkbox, a Checkbox Group and a Radio Group name themselves, so the Field gives them no
    label. A Radio Group renders the Field's hint and error itself, and a Checkbox Group never gets
    `required`.
  - The error is only in the page while it's set, and the control is `aria-invalid` only then.
  - In development, it warns when it has no `id`, a `label` its control doesn't take, a native
    checkbox or radio, or other than one control.
  
  `ISwitch` and `ISwitchControlBase` take `required`, which they put on the native `<input>`.
  
  In `@inkline/theme`, `useFieldRecipe()` styles the Field's label, hint and error, and lays them out
  around the control, with a `size` axis from `xs` to `xl`. It never styles the control.
- 81174b7: Add `IPopover`, from `./styled`, and `IPopoverBase`, from `.`, which open a small panel of controls beside the button that opens it, as the Open Components Popover does, while the page around it stays in use. A button opens it through `popovertarget`, which takes the Popover's required `id`, so it opens and closes before any script loads, and on Astro, which runs no client code. Its required `title` names it, `placement` is `top`, `bottom`, `start` or `end`, `arrow={false}` takes the arrow off and `closeLabel` names its close button. It moves focus in as it opens and gives it back to the button, flips and scrolls when there's no room, and closes on `Escape`, one layer at a time inside a dialog. `open` is a model, and `close` fires with the reason: `escape`, `outside`, `close-button`, `trigger` or `closed`. `IButton` and `IButtonBase` take `popovertarget` and `popovertargetaction`, which a link leaves out. In `@inkline/theme`, `usePopoverRecipe()` sets a new `popover.width` variable, `15rem`, on an element with the `popover` attribute, which was as wide as its content until now, so set the variable to change it. `usePopoverArrowRecipe()` puts the arrow on the edge that faces the trigger when a script sets `data-side` on the popover. `usePopoverHeaderRecipe()` lays out a title with `data-slot="title"`, and no longer draws a line above the header of a popover in the dark theme.
- 80c095a: Add each styled component as a registry item, in shadcn's format, so you can install its code into your project and change it. Each package now ships the items and exports them as `./registry/*`: with `@inkline/vue` installed, `npx shadcn@4 add ./node_modules/@inkline/vue/dist/registry/button.json` writes the styled Button, the Spinner it shows and their recipe files to `src/inkline/`. The base components still come from the package, and your project needs Styleframe set up.
- ef7c8bc: feat(components): add the Spinner, and render it in the Button's loading state
  
  `ISpinner`, from `./styled`, and `ISpinnerBase`, from `.`, render the Open Components Spinner: an
  `<svg viewBox="0 0 16 16" aria-hidden="true">` with a `circle[data-slot=track]` and a
  `path[data-slot=indicator]`, drawn in `currentColor`. They take no props. A class or an attribute
  you pass lands on the `<svg>`. `ISpinner` adds the `spinner` class and the spinner circle recipe,
  so it turns, pulses instead when someone prefers reduced motion, and is `1em` wide, the size of the
  text around it.
  
  Say what's loading in text beside it, like a status message: the Spinner itself says nothing.
  
  `IButton` renders `ISpinner` while it's loading, and `IButtonBase` renders `ISpinnerBase`, in place
  of a copy of the same markup. The Button's markup is the same, but for the classes on the
  spinner's `<svg>`.
  
  In `@inkline/theme`:
  
  - `useSpinnerCircleRecipe()` adds the `--spinner--size` variable, `1em` by default, and its
    `inherit` size reads it, so a class on the spinner or around it sets another size.
  - `useButtonRecipe()` hides a loading button's content and centers its spinner without a child
    combinator before the spinner, so they also match when a host element sits between the button
    and the spinner, as on Angular.
- 6aad1bb: Add `ITooltip`, from `./styled`, and `ITooltipBase`, from `.`, which show a short text beside a control when it has focus or the pointer rests on it, as the Open Components Tooltip does. The Tooltip renders next to its trigger and finds it by the `id` in its required `trigger` prop, so there's no wrapper around your control. It adds its own `id` to the trigger's `aria-describedby`, or stays hidden from screen readers with `type="label"`, when it only repeats the control's name. `label` is its text, `placement` is `top`, `bottom`, `start` or `end`, `delay` is how long the pointer rests before it opens, 500ms by default, and `arrow={false}` takes the arrow off. It opens in the top layer, flips when there's no room, closes on `Escape` and never opens on a tap. Every package but `@inkline/astro` now depends on `@floating-ui/dom`, which places it. On Astro, which runs no client code, the Tooltip renders closed and never opens. In `@inkline/theme`, `useTooltipRecipe()` also hides a tooltip with `data-state="closed"` before it has its `popover` attribute. With reduced motion, a top-layer tooltip now fades in, where it used to show at once. `useTooltipArrowRecipe()` puts the arrow on the edge that faces the trigger when a script sets `data-side` on the tooltip.

### Patch Changes

- 522d16b: fix(angular): keep the development warnings for an app's development build
  
  The components' development warnings, like the one for an `ISwitch` with no accessible name, now show in an Angular app's development build, as they do in the other client frameworks. The package's own build used to drop them. A production build still has none of that code.
- 6681ac7: fix(components): render the Open Components DOM contract in the switch, checkbox, radio group, button and textarea
  
  Five components now render the markup the Open Components standard describes. No prop, export or
  recipe axis changes, but CSS of your own that styles the old markup stops matching:
  
  - `ISwitch` renders a `<span data-slot="track" aria-hidden="true">` holding a
    `<span data-slot="thumb">` right after its `<input>`, and draws the switch on them. The `<input>`
    lies over the track, invisible. The control no longer sets `aria-checked`, since
    `role="switch"` and `checked` already announce on and off, and `Enter` no longer flips it, as on a
    native checkbox. `Space` still does. In `@inkline/solid`, the API report of `ISwitch` and
    `ISwitchControlBase` no longer lists `onKeyDown` among their events, since the control has no
    keydown handler of its own any more. An `onKeyDown` you pass still reaches the `<input>`, with
    your other attributes.
  - `ICheckbox`, and each box of `ICheckboxGroup`, renders an
    `<svg data-slot="indicator" aria-hidden="true">` with a `check` and a `dash` mark after the box,
    and shows one from the box's `:checked` and `:indeterminate`.
  - `IRadioGroup` wraps its radios in a `<div data-slot="options">`, which holds the row or column
    layout, and renders its default slot inside it, after the radios. A disabled group disables its
    radios through the `<fieldset>`, so the radios no longer carry `disabled` themselves.
  - `IButton` and `IButtonBase` render the Spinner's markup while loading: an
    `<svg data-slot="spinner" aria-hidden="true">` with a `circle[data-slot=track]` and a
    `path[data-slot=indicator]`. A loading or focusable-disabled button uses `aria-disabled` alone,
    on the server too, so it keeps its focus. Only a button that's `disabled` and neither loading nor
    focusable-disabled gets the native `disabled`.
  - `ITextareaControlBase` no longer copies `data-max-rows` onto the `<textarea>`. The root keeps it.
  
  In `@inkline/theme`:
  
  - `useSwitchFieldRecipe()` sizes its `<input>` to the track and draws the track and thumb on the
    `[data-slot="track"]` and `[data-slot="thumb"]` elements, so markup of your own needs them.
  - `useCheckboxFieldRecipe()` draws the check and the dash on the `[data-slot="indicator"]` SVG
    instead of as a `background-image` on the box.
  - `useRadioGroupRecipe()` lays the radios out on `[data-slot="options"]`.
  - `useSpinnerCircleRecipe()` leaves a `circle[data-slot="track"]` out of the spinning arc.
  - `useTextareaRecipe()` reads `maxRows` from the root's `data-max-rows`.

## 0.2.0

### Minor Changes

- ef78aba: feat(components): add the Checkbox Group
  
  `ICheckboxGroup` is a `<fieldset>` named by its legend, with a checkbox for each of its `options`.
  Its `value` model lists the checked options' values, in the options' order, and you can bind it or
  leave it to the group. Every box shares the group's `name`, so its form sends a value for each
  checked option. `selectAll` adds a box above the options that's checked when every option is, mixed
  when only some are, and checks or clears them all. `size` runs from `xs` to `xl`, `orientation` is
  `vertical` or `horizontal`, and `disabled` disables the fieldset and every box in it. Set
  `ariaInvalid` while the group's error message shows, and every option reads invalid with it. Link
  the hint and the error message with `ariaDescribedby`. The default slot, or `legend`, names the
  group, and a consumer's attributes, listeners and ref land on the `<fieldset>`.
  
  `ICheckboxGroupBase`, from `/headless`, is the `<fieldset>` and its `<legend>`, with `disabled`,
  `ariaInvalid` and `ariaDescribedby`, and the boxes go in its `options` slot. `ICheckboxGroupItem`
  is one box of the group: an `ICheckbox` that shows the `checked` it's given and asks for a change
  with `checkedChange`.
  
  In development, React, Vue, Svelte, Solid and Qwik warn in the console when nothing names the
  group: no legend text, no `aria-label` and no `aria-labelledby`. Angular's package doesn't warn
  yet, and Astro can't, since it runs no client code.
  
  `useCheckboxGroupRecipe` in `@inkline/theme` gains the `xs` and `xl` sizes, so it has the same five
  as `useCheckboxRecipe`. Its invalid border now reaches a box that isn't a direct child of its
  `.checkbox` label.
- f85923a: feat(components): bring the Checkbox to the Open Components standard
  
  `ICheckbox` and `ICheckboxControlBase` take two new props. `ariaInvalid` sets `aria-invalid="true"`
  on the native control, so set it while the checkbox's error message shows, and link the message
  with `ariaDescribedby`. `value` is what the form sends under `name` while the box is checked, and it
  defaults to `on`, as the browser's does.
  
  `ICheckbox` now puts what you pass it and doesn't declare on its `<input>`: attributes like
  `data-*` or `title`, DOM listeners like `onChange` and `onClick`, and a `ref`, which holds the
  `<input>`. Your `class` and `style` stay on its `<label>`. Astro renders on the server only, so it
  places the attributes and drops the listeners and the `ref`.
  
  The Checkbox shows its size in `data-size` on its `<label>`, and marks its parts with `data-slot`:
  `box` on the `<input>` and `label` on a new `<span>` around its text. In development, React, Vue,
  Svelte, Solid and Qwik warn in the console when nothing names the checkbox: no label with text, no
  `ariaLabel` and no `aria-labelledby`. Angular's package doesn't warn yet, and Astro can't, since it
  runs no client code.
  
  `useCheckboxRecipe()` and `useCheckboxFieldRecipe()` in `@inkline/theme` take two new sizes, `xs`
  and `xl`, so the Checkbox has the same five sizes as the Button and the Switch. `xs` draws a
  `0.75rem` box beside `@font-size.xs` text, and `xl` a `1.5rem` box beside `@font-size.lg` text,
  each inside the same `1.5rem` hit area. `md` stays the default.
- 0230176: feat(components): remove IInput's type="textarea", prefix, suffix and invalid
  
  Remove the names `IInput` had before the Open Components standard. `type` now takes only the text
  types, `"text"`, `"email"`, `"password"`, `"search"`, `"tel"` and `"url"`, so `type="textarea"` is a
  type error, and the `IInputTextareaBase` headless part is gone. The `prefix` and `suffix` slots and
  the `invalid` prop are gone too. `ariaInvalid` already set `aria-invalid="true"` and the error
  border, and it now also sets the recipe's `invalid` axis on the root, so an invalid field looks the
  same as before.
  
  **Breaking:** change each one to its replacement, shown here in React:
  
  - `<IInput type="textarea" />` becomes `<ITextarea />`, which adds rows, a count and growing with
    its text. The headless `IInputTextareaBase` becomes `ITextareaBase` around an
    `ITextareaControlBase`.
  - `prefix` becomes `leading`, and `suffix` becomes `trailing`, which fill the same parts:
    `<IInput prefix={<>$</>} suffix={<>USD</>} />` becomes
    `<IInput leading={<>$</>} trailing={<>USD</>} />`. Solid takes the same props. In Vue, Svelte and Astro, rename the slot, like `<template #leading>`
    in Vue. In Qwik, `prefix$` becomes `leading$`, and `suffix$` becomes `trailing$`.
  - `invalid` becomes `ariaInvalid`: `<IInput invalid />` becomes `<IInput ariaInvalid />`. Link the
    error message with `ariaDescribedby`.
- 190ad9f: feat(components): bring IInput to the Open Components standard
  
  `IInput` takes the standard's names. `leading` and `trailing` hold an icon or text before and after
  the value, like a currency or a unit, and screen readers skip both, since they're marked
  `aria-hidden="true"`. So say what they say in the label or the hint. `actions` holds buttons that
  act on the value, like Show password, after the trailing part, and `Tab` reaches them after the
  input. `ariaInvalid` sets `aria-invalid="true"` while an error message shows, as on the other
  controls, and the error border follows it, so what people see and what screen readers hear can't
  disagree.
  
  It renders one `<input>` for every `type`, so switching `type`, like a Show password button does,
  keeps the element, its focus and its value. It puts what you pass it and doesn't declare on that
  `<input>`: attributes like `inputmode`, `dir` or `data-*`, DOM listeners like `onChange`, and a
  `ref`, which holds the `<input>`. They used to land on the root. Your `class` and `style` stay on
  its root, which mirrors `size` as `data-size`, and the parts carry `data-slot="leading"`,
  `"control"`, `"trailing"` and `"actions"`. A press on the field's icons or padding focuses the
  input, and an input that has focus keeps it, without a blur. In development, React, Vue, Svelte,
  Solid and Qwik warn in the console when nothing names the input. Angular's package doesn't warn yet,
  and Astro can't, since it runs no client code. Astro renders every part, but doesn't run listeners
  or focus the input from a press.
  
  The headless parts change with it. `IInputControlBase` takes `ariaInvalid`, and what it doesn't
  declare, since its root is now one `<input>`, which carries `data-slot="control"`.
  `IInputPrefixBase` and `IInputSuffixBase` render `aria-hidden="true"` and `data-slot="leading"` or
  `"trailing"`. `IInputBase` focuses the control from a press on anything in it that isn't focusable.
  
  In `@inkline/theme`, `useInputActionsRecipe()` styles the actions, `.input-actions`, in the Input's
  five sizes, `md` by default. Each size puts a logical gap before the buttons and pulls them into the
  field's padding, so a small ghost button lines up inside the field without making it taller.
- dc53256: feat(components): bring the Radio Group to the Open Components standard
  
  `IRadioGroup` and `IRadioGroupBase` now render a `<fieldset role="radiogroup">` named by a visible
  `<legend>`, in place of a `<div role="radiogroup">` named through `aria-label`. Both take three new
  props: `hint`, help for the whole group, and `error`, which marks the group `aria-invalid` while
  it's set, each shown above the radios and linked with `aria-describedby`, beside your own
  `ariaDescribedby`, and `disabled`, which disables the fieldset. `IRadioGroup` also takes `required`,
  which makes every radio required, and a default slot, rendered inside the fieldset after the radios,
  for content that belongs to the question, like a text field for an Other option.
  
  The ids of the legend, hint and error come from `name`: `<name>-legend`, `<name>-hint` and
  `<name>-error`, so give each group on a page its own `name`. The group shows its size and orientation
  in `data-size` and `data-orientation`, each radio's `<label>` its size in `data-size`, and the parts
  carry `data-slot`: `legend`, `hint`, `error`, `radio` on each `<label>`, `control` on each `<input>`
  and `label` on its text. In development, React, Vue, Svelte, Solid and Qwik warn in the console when
  the group's legend is empty. Angular's package doesn't warn yet, and Astro can't, since it runs no
  client code.
  
  `useRadioRecipe()`, `useRadioFieldRecipe()` and `useRadioGroupRecipe()` in `@inkline/theme` take two
  new sizes, `xs` and `xl`, so the Radio Group has the same five sizes as the Button, the Checkbox and
  the Switch. `xs` draws a `0.875rem` circle beside `@font-size.xs` text in a `1.5rem` row, and `xl` a
  `1.25rem` circle beside `@font-size.md` text in a `3rem` row. `md` stays the default. The group's
  invalid rings and the rows' 44px touch height now also apply on Angular, whose host elements sat
  between each `<label>` and its `<input>`.
  
  **Migrating.** `label` is now `legend` on `IRadioGroup` and `IRadioGroupBase`, and the group's
  `name` and `legend` are required:
  
  ```diff
  - <IRadioGroup label="Fruit" options={options} />
  + <IRadioGroup name="fruit" legend="Fruit" options={options} />
  ```
- 887a8b3: feat(components): put a consumer's attributes, listeners and ref on the switch's input
  
  `ISwitch` now puts what you pass it and doesn't declare on its `<input>`: attributes like
  `aria-labelledby`, `data-*` or `title`, DOM listeners like `onChange`, `onClick` and `onKeyDown`,
  and a `ref`, which holds the `<input>`. Your `class` and `style` stay on its `<label>`. Until now,
  all of them landed on the `<label>`. Astro renders on the server only, so it places the attributes
  and drops the listeners and the `ref`.
- 21e460f: feat(components): bring the Switch to the Open Components standard
  
  `ISwitch` and `ISwitchControlBase` take two new props. `ariaInvalid` sets `aria-invalid="true"` on
  the native control, so set it while the switch's error message shows, and link the message with
  `ariaDescribedby`. `value` is what the form sends under `name` while the switch is on, and it
  defaults to `on`, as the browser's does.
  
  The Switch shows its size in `data-size` on its `<label>`, and marks its parts with `data-slot`:
  `control` on the `<input>` and `label` on its text. In development, React, Vue, Svelte, Solid and
  Qwik warn in the console when nothing names the switch: no label with text, no `ariaLabel` and no
  `aria-labelledby`. Angular's package doesn't warn yet, and Astro can't, since it runs no client
  code.
  
  `useSwitchRecipe()` and `useSwitchFieldRecipe()` in `@inkline/theme` take two new sizes, `xs` and
  `xl`, so the Switch has the same five sizes as the Button. `xs` draws a 28 × 16px track and `xl` a
  52 × 28px one, at 16px text, and `md` stays the default.
- 42facca: feat(components): add ITextarea, to the Open Components standard
  
  `ITextarea` is a native `<textarea>` for text over several lines, styled by the Textarea recipe,
  with the Input's `color`, `variant` and five sizes. `value` is a model, so bind it or leave it to
  the browser, and the form sends the text under `name` either way. A form reset puts back the text it
  was mounted with, and the model, the count and `aria-invalid` follow. A reset the page cancels
  leaves the text as it is. It shows 3 rows by default, and
  `rows` sets how many. `autoGrow` grows it with its text up to `maxRows` rows, and browsers without
  `field-sizing: content` grow it from client code. `limit` shows a count under the text, which says
  how many characters are left or how many too many, counted in code points. Over the limit, the
  textarea is invalid, and nothing it takes is cut off, since it never sets `maxlength`. Screen
  readers hear the count once people pause near the limit, through the page's one polite live region.
  `ariaInvalid` sets `aria-invalid="true"` while its error message shows.
  
  It puts what you pass it and doesn't declare on its `<textarea>`: attributes like `dir` or
  `data-*`, DOM listeners like `onChange`, and a `ref`, which holds the `<textarea>`. Your `class` and
  `style` stay on its root `<div>`, which mirrors `size`, `rows`, `autoGrow`, `maxRows` and `limit` as
  `data-size`, `data-rows`, `data-auto-grow`, `data-max-rows` and `data-limit`. The headless entry
  exports its parts, `ITextareaBase`, `ITextareaControlBase` and `ITextareaCountBase`. In development,
  React, Vue, Svelte, Solid and Qwik warn in the console when nothing names the textarea, and when it
  has a `limit` but no `id`. Angular's package doesn't warn yet, and Astro can't, since it runs no
  client code. Astro renders the count, but doesn't update it, grow the textarea or run listeners.
  
  `IInput`'s `size` takes `xs` and `xl` too, and its prefix and suffix follow it.
  
  In `@inkline/theme`, `useInputRecipe()`, `useTextareaRecipe()` and their prefix and suffix recipes
  take two new sizes, `xs`, with a `1.5rem` minimum height and `@font-size.xs` text, and `xl`, with a
  `3rem` one and `@font-size.md` text. `md` stays the default, and `useInputDateRecipe()` keeps `sm`,
  `md` and `lg`. `useTextareaRecipe()` also styles a count, `.textarea-count`, under the text at the
  end of the field, in the field's muted text color, and mixes in `@color.error` over the limit
  (`data-over-limit`), which keeps 4.5:1 on every color and variant in both modes.
  
  The field recipes now read the native control's `aria-invalid="true"`, `readonly` and `disabled`
  through any element between it and the wrapper, like Angular's component hosts, with
  `.input:has(.input-field[aria-invalid="true"])` and its siblings. They used to read only a direct
  child.

## 0.1.0

### Minor Changes

- d0c2ef8: feat(components): add Checkbox component
  
  Add `ICheckbox` (and its headless parts `ICheckboxBase` + `ICheckboxControlBase`), a labelled
  boolean control styled with the Styleframe `checkbox` and `checkbox-field` recipes. It wraps a native
  `<input type="checkbox">` inside a `<label>` for implicit label association and free APG semantics
  (`role="checkbox"`, `Space` toggle, focus, disabled). A two-way `checked` model drives the box.
  
  `indeterminate` renders the partially checked ("mixed") state, which exposes `aria-checked="mixed"`.
  A `readonly` prop keeps the box focusable but stops it toggling, announced with `aria-readonly` and
  enforced by cancelling the click. Astro renders on the server only, so there it renders the box's
  first state, without the mixed state.
  Supports `color` (`light` / `dark` / `neutral`), `size` (`sm` / `md` / `lg`), and a `label` prop
  overridable by the default slot.
- d1d1f65: feat(components): add FieldGroup component
  
  Add `IFieldGroup` (and its headless `IFieldGroupBase`), styled with the Styleframe `field-group`
  recipe. It joins bordered controls — inputs, buttons, selects, badges — placed as its **direct
  children** into a single visual unit, merging their border radii and collapsing the inner border at
  the seams. Supports `orientation` (`horizontal` / `vertical`) and a `block` mode that fills the
  container width.
- 49c624f: feat(components): add HamburgerMenu component
  
  Add `IHamburgerMenu` (and its headless `IHamburgerMenuBase`), an accessible animated three-line
  toggle button styled with the Styleframe `hamburger-menu` recipe. It follows the WAI-ARIA
  **Disclosure** pattern on a native `<button>`: a two-way `open` model drives `aria-expanded` and the
  recipe's `active` morph, while the consumer renders and links their own navigation region via
  `ariaControls`. Supports `color` (`light` / `dark` / `neutral`), `size` (`sm` / `md` / `lg`), and an
  `animation` axis (`close` / `arrow-up` / `arrow-down` / `arrow-left` / `arrow-right` / `minus` /
  `plus`) for the open-state shape. The icon-only control carries a defaulted `ariaLabel`
  (`"Toggle menu"`) so every instance has an accessible name out of the box.
- fbd79ca: feat(components): add Radio component
  
  Add `IRadioGroup` — a complete single-select control that renders one radio per `options` entry and
  owns the two-way `value` — composed from three headless parts (`IRadioGroupBase`, `IRadioBase`,
  `IRadioFieldBase`), styled with the Styleframe `radio-group` / `radio` / `radio-field` recipes.
  
  Each option renders a native `<input type="radio">` wrapped in its `<label>`, so role, `aria-checked`,
  keyboard roving, and mutual exclusivity (via a shared `name`) come from the platform. Supports the
  `color`, `size`, and `orientation` recipe axes plus a group-level `disabled` and `readonly` (the
  selection stays visible and focusable but can't be changed — surfaced as `aria-readonly` on the
  radiogroup and enforced per field). The headless parts are exported individually for advanced
  composition.
- 56f849b: feat(components): add Switch component
  
  Add `ISwitch` (and its headless parts `ISwitchBase`, `ISwitchControlBase`, `ISwitchLabelBase`), an
  accessible on/off toggle styled with the Styleframe `switch` / `switch-field` recipes. It follows the
  WAI-ARIA **Switch** pattern on a native `<input type="checkbox">`: a two-way `checked` model drives
  `aria-checked`, Space toggles natively, and Enter clicks the control to complete the switch keyboard
  map. The default slot (or `label` prop) supplies the accessible name, and the `.switch-label`
  addon collapses when empty. Supports `color` (`light` / `dark` / `neutral`) and `size`
  (`sm` / `md` / `lg`).
- 83acb6d: feat(components): render the Button as a link when it has an href
  
  `IButton` and `IButtonBase` take an `href`. With one, the Button renders a link (`<a href>`) that
  looks like the button, for navigation, so `Enter` follows it and `Space` doesn't. It keeps the
  button's classes, data attributes, parts, spinner and loading announcement, and emits `click` as
  the button does.
  
  A disabled or loading link has no `href`, so it can't be followed, even before the page runs its
  code. It keeps `role="link"` with `aria-disabled="true"`.
  
  A loading link, and a disabled one with `focusableWhenDisabled`, keep their focus with
  `tabindex="0"`, and a plain disabled link leaves the tab order, as a disabled button does. A link
  renders no `type`, `disabled` or `aria-pressed`. Without an `href`, the Button renders the same
  `<button>` as before.
- fae570f: feat(components): bring the Button to the Open Components standard
  
  `IButton` and `IButtonBase` take seven new props: `iconOnly`, `focusableWhenDisabled`,
  `loadingLabel`, `ariaPressed`, `ariaExpanded`, `ariaHaspopup` and `ariaControls`. They also take
  `leading` and `trailing` slots for icons, which are hidden from assistive technology. An icon-only
  button keeps its label in the page, visually hidden, so the label still names it. `IButtonBase`
  also takes the recipe's `variant`, `color` and `size`, which it shows as data attributes, and a
  `spinner` slot for your own spinner.
  
  A loading button now keeps its focus and its name. Once the page runs its code, it has
  `aria-disabled="true"` instead of `disabled`, blocks its own click and its form's submission, and
  announces `loadingLabel` in a polite live region, which the button adds to the page when it's
  focused or pressed, before its click. The server render stays natively disabled, and so does
  Astro, which runs no client code. `aria-busy` is gone, so move a selector on `[aria-busy]` to
  `[data-loading]`.
  
  The button shows its state in `data-variant`, `data-color`, `data-size`, `data-icon-only` and
  `data-loading`, and wraps its parts in `data-slot` elements, in a fixed order: leading, label,
  trailing and spinner. The spinner now comes from Styleframe's `spinner` and `spinnerCircle`
  recipes.
- 83acb6d: feat(components): update `@uxfront/unframework` to 0.6.1, so every component takes attributes
  
  Every component with one root element now passes an attribute, a DOM listener or a `ref` it
  doesn't declare to that element, on every framework: `<IButton label="Save" id="save" aria-describedby="hint" />`. The
  consumer's value wins over the root's own, and `class` and `style` merge as before. A `ref` holds
  the root element. Each framework takes them its own way:
  
  - **React, Solid, Qwik and Astro:** each component's props type takes its root element's
    attributes. On React, `className` and `style` come from those attributes now, so they keep
    working.
  - **Svelte:** each component takes a bindable `ref`, as `bind:ref`.
  - **Angular:** each component has two new inputs, `ufAttributes` and `ufListeners`, since an
    attribute written on the host stays on the host: `<uf-i-button label="Save" [ufAttributes]="{ id: 'save' }" />`.
  - **Vue:** attributes already fell through, so nothing changes.
  
  `IInputControlBase` renders one `<input>` for each type, with no one root, so this change doesn't
  reach it. No prop, model, event or slot is removed or renamed.
- 4ca2947: Build every component with Unframework, from its `.uf.tsx` source, in place of Inkline's compiler. Their Angular API changes as listed below.
  
  **Breaking:**
  
  - **Selectors.** Every selector takes Unframework's `uf-` prefix: `ink-badge` is now `uf-i-badge`, `ink-badge-base` is now `uf-i-badge-base`, `ink-button` is now `uf-i-button`, `ink-button-base` is now `uf-i-button-base`, `ink-checkbox` is now `uf-i-checkbox`, `ink-checkbox-base` is now `uf-i-checkbox-base`, `ink-checkbox-control-base` is now `uf-i-checkbox-control-base`, `ink-field-group` is now `uf-i-field-group`, `ink-field-group-base` is now `uf-i-field-group-base`, `ink-hamburger-menu` is now `uf-i-hamburger-menu`, `ink-hamburger-menu-base` is now `uf-i-hamburger-menu-base`, `ink-input` is now `uf-i-input`, `ink-input-base` is now `uf-i-input-base`, `ink-input-control-base` is now `uf-i-input-control-base`, `ink-input-prefix-base` is now `uf-i-input-prefix-base`, `ink-input-suffix-base` is now `uf-i-input-suffix-base`, `ink-input-textarea-base` is now `uf-i-input-textarea-base`, `ink-radio-base` is now `uf-i-radio-base`, `ink-radio-field-base` is now `uf-i-radio-field-base`, `ink-radio-group` is now `uf-i-radio-group`, `ink-radio-group-base` is now `uf-i-radio-group-base`, `ink-switch` is now `uf-i-switch`, `ink-switch-base` is now `uf-i-switch-base`, `ink-switch-control-base` is now `uf-i-switch-control-base`, `ink-switch-label-base` is now `uf-i-switch-label-base`. Rename the elements in your templates.
  - **Props.** `IBadge`, `IBadgeBase`, `IButton`, `IButtonBase`, `ICheckbox`, `ICheckboxBase`, `ICheckboxControlBase`, `IFieldGroup`, `IFieldGroupBase`, `IHamburgerMenu`, `IHamburgerMenuBase`, `IInput`, `IInputBase`, `IInputPrefixBase`, `IInputSuffixBase`, `IInputTextareaBase`, `IRadioBase`, `IRadioGroup`, `IRadioGroupBase`, `ISwitch`, `ISwitchBase`, `ISwitchControlBase` and `ISwitchLabelBase` take `class` and `style` in place of `klass`. Bind `class` where you bound `klass`.
  - **Props.** `IInputControlBase` no longer takes `klass`, since it renders one of several inputs, depending on `type`. A `class` or `style` on `<uf-i-input-control-base>` stays on that host element, which renders no box of its own (`display: contents`), so it no longer reaches the native input. Style the input through `IInput`, or through the component around it.
  - **Props.** `IRadioFieldBase` takes `class` and `style` in place of `klass`, and loses its `checked` input, which the `selected` model replaces (below). Bind `class` where you bound `klass`.
  - **Models.** `IRadioFieldBase` gains the `selected` model, which holds the value of the radio that's checked, so the radios of a group bind one value, as native radios do. It starts `undefined`, as `IRadioGroup`'s `value` does, so no radio is checked until the model holds a value, and a radio with no `value` starts unchecked. Both models are typed `string | undefined`, so the state you bind to either one takes `undefined` too.
  - **Events.** `IRadioFieldBase` no longer emits `change`: listen to the `selected` model's update instead.
  - **Peer dependency.** `@angular/core` moves from `>=17.3.0` to `^22`. Upgrade to Angular 22.
  - **Subpaths.** The `./stories` entry is gone, with the Storybooks that read it. Nothing replaces it: the components' examples live in the repository.
  - **Input types.** `IInput` and `IInputControlBase` take a `type` of `text`, `email`, `password`, `search`, `tel` or `url`, and `IInput` takes `textarea` too, since the bound value needs the input's type before it renders. A `number` input binds a number, not the string the `value` model holds. Use your own input for the other types.
  - **Class names.** The headless parts' roots no longer carry their recipe's name as a class, like `button` on `IButtonBase`, since the styled components pass it with the recipe's other classes. Add the class yourself where you style a headless part by it.
  
  **New:**
  
  - **Props.** `IButton` and `IButtonBase` take `id`, `ariaLabel` and `ariaDescribedby`, which set the native button's `id`, `aria-label` and `aria-describedby`. An icon-only button takes its accessible name from `ariaLabel`.
  - **Props.** `IInput`, `IInputControlBase` and `IInputTextareaBase` take `required`, `autocomplete`, `ariaLabel` and `ariaDescribedby`, which set the native control's attributes of those names.
  - **Props.** `autocomplete` takes one autofill token, like `email` or `current-password`, from the set that every framework's types accept. That set leaves out `nickname`, `organization-title`, `cc-additional-name`, `language`, `bday`, `sex`, `url`, `photo` and `impp`, and every compound value: a `section-*` name, a `shipping` or `billing` group, a `home`, `work`, `mobile`, `fax` or `pager` contact type, and the `webauthn` hint. Use your own input where a field needs one of those.
  - **Props.** `ICheckbox`, `ICheckboxControlBase`, `ISwitch` and `ISwitchControlBase` take `ariaLabel` and `ariaDescribedby`, which set the native control's `aria-label` and `aria-describedby`.
  - **Props.** `IRadioGroup` and `IRadioGroupBase` take `ariaDescribedby`, which sets the radiogroup's `aria-describedby`.
  - **Props.** A static `id`, like `<uf-i-button-base id="save">`, stays on the component's host element as well as reaching the native element, so two elements share it. Bind it instead, as `[id]="'save'"`, and only the native element takes it.
  - **Events.** `IButton` and `IButtonBase` emit `click` as the native button is clicked, which you listen to with `(ufClick)`. `(ufClick)` carries no event object: to read the native event, bind `(click)` on the host instead, where the click still bubbles.
  - **Events.** `IInput`, `IInputControlBase` and `IInputTextareaBase` emit `focus` and `blur` as the native control gains and loses focus, which you listen to with `(ufFocus)` and `(ufBlur)`. They carry no event object: for the native event, bind `(focusin)` and `(focusout)` on the host instead.
  - **Events.** A `(click)` on the host hears the native click as it bubbles out of the button, so a template that binds both `(click)` and `(ufClick)` runs its handler twice. Bind one of them.
  - **Attributes.** `IHamburgerMenu` and `IHamburgerMenuBase` no longer render an empty `aria-controls=""` when `ariaControls` isn't set, since an empty reference names no element.

### Patch Changes

- 723451c: Ship the icon-only Button's styles once. The Button's stylesheet repeated the theme's rules for a square icon-only button and its hidden label, so each rule shipped twice. Now only the theme's rules ship, and an icon-only button looks the same at every size, with its label as its accessible name.
- b949663: The package now declares the MIT licence in its `package.json`, so npm and licence checkers can read it.
- ecffb73: Link each package to its source in `uxfront-com/inkline`, so npm shows the repository and can attach a provenance attestation to every release.
- 5002f5e: fix(components): update `@styleframe/theme` to 3.11.0 for the Open Components Button
  
  The Button now meets the Open Components Button rules for contrast, target size, resizing, stable
  size, state selectors, hover, forced colours, more contrast and reduced motion. Its `link` variant
  is underlined at rest, its labels wrap instead of overflowing, and a loading button shows only its
  spinner, in the label's colour, over the hidden label.
  
  The theme also restyles the Input, Checkbox, Radio and Switch, so their borders, rings and tracks
  keep 3:1 against the page, and a placeholder, prefix or suffix takes the field's text colour at
  75%. The props and the class names stay the same.
