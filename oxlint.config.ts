import vue from "@uxfront/oxlint-config/vue";
import { defineConfig } from "oxlint";

export default defineConfig({
	extends: [vue],
	// oxlint reads `env` and `ignorePatterns` from the root config only, so they're restated here.
	env: vue.env,
	// This list is also what `check-types` (CI's Type Check job) honours: `oxlint -A all` turns every
	// lint rule off but still type-checks, and it reads `ignorePatterns` to choose the file set.
	// Anything ignored here is invisible to the gate, so keep the entries file-scoped.
	ignorePatterns: [...vue.ignorePatterns, ".context/**", ".old/**", "ui/**/.styleframe/**"],
	options: { typeAware: true, typeCheck: true },
	rules: {
		// It flags each explicit `Record<string, T>` and written-out return type. Inkline's records are
		// lookup tables read by any string key (characters to escape, labels, bundles by entry), and
		// functions state the type they return as the contract they keep.
		"quality/no-known-value-widening": "off",
		// Each assertion stands for a check the types can't see: a handler's `currentTarget` is the
		// element the handler is bound to, a test's queried element is the one it rendered, and Nuxt
		// Content's untyped pages and Node's errors are asserted once to the fields the code reads.
		"typescript/no-unsafe-type-assertion": "off",
	},
	overrides: [
		{
			// A component's source keeps the form its author wrote, since Unframework compiles it to seven
			// outputs that follow it, and the docs pages quote the examples as they are. So a style rule
			// doesn't rewrite them, as in Unframework's own config.
			files: ["ui/components/src/components/**"],
			rules: {
				// The compiler must keep lowering the braceless `if` that authors write.
				curly: "off",
				// Prop types reach every output as written, and `T[]` is the form most authors use.
				"typescript/array-type": "off",
			},
		},
		{
			// A scoped slot's fill reads the props the slot hands it, which arrive untyped: Unframework's
			// JSX types don't carry a slot's props to its fill, and it rejects a type on the fill's
			// parameter (UF3040). These are the files that fill the Field's scoped default slot, the
			// Toaster's `action` and `close`, the Tag Group's `item`, `tag` and `leading`, the Avatar Group's `person` and `popup`, the Select's,
			// the Combobox's, the Command Palette's, the Tabs', the Table's, the Tree View's and the Sidebar's slots
			// with props, the Date Picker's `popup`, the Toggle Group's `leading`,
			// the Breadcrumb's `item`, the Navigation Menu's `item` and `toggle`, the Navbar's `toggle`, the Carousel's `slide` and the
			// List's slots.
			files: [
				"ui/components/src/components/field/styled/IField.uf.tsx",
				"ui/components/src/components/toast/styled/IToaster.uf.tsx",
				"ui/components/src/components/field/examples/**",
				"ui/components/src/components/field-group/examples/FieldGroupField.example.uf.tsx",
				"ui/components/test/field-group/field-group-seams/FieldGroupSeamsCase.uf.tsx",
				"ui/components/src/components/popover/examples/PopoverForm.example.uf.tsx",
				"ui/components/src/components/alert/examples/AlertErrorSummary.example.uf.tsx",
				"ui/components/src/components/empty-state/examples/EmptyStateSearch.example.uf.tsx",
				"ui/components/src/components/empty-state/examples/EmptyStateTable.example.uf.tsx",
				"ui/components/src/components/chat-message/examples/ChatMessageReply.example.uf.tsx",
				"ui/components/src/components/stepper/examples/StepperInPlace.example.uf.tsx",
				"ui/components/test/field/**/*.uf.tsx",
				"ui/components/src/components/form/examples/**",
				"ui/components/test/form/**/*.uf.tsx",
				"ui/components/src/components/slider/examples/SliderForm.example.uf.tsx",
				"ui/components/test/slider/slider-field/SliderFieldCase.uf.tsx",
				"ui/components/src/components/tag-group/styled/ITagGroup.uf.tsx",
				"ui/components/test/tag-group/**/*.uf.tsx",
				"ui/components/src/components/avatar-group/styled/IAvatarGroup.uf.tsx",
				"ui/components/src/components/avatar-group/examples/AvatarGroupLinks.example.uf.tsx",
				"ui/components/test/avatar-group/**/*.uf.tsx",
				"ui/components/src/components/select/styled/ISelect.uf.tsx",
				"ui/components/src/components/select/examples/**",
				"ui/components/test/select/**/*.uf.tsx",
				"ui/components/src/components/combobox/styled/ICombobox.uf.tsx",
				"ui/components/src/components/combobox/examples/**",
				"ui/components/test/combobox/**/*.uf.tsx",
				"ui/components/src/components/command-palette/styled/ICommandPalette.uf.tsx",
				"ui/components/src/components/command-palette/examples/**",
				"ui/components/test/command-palette/**/*.uf.tsx",
				"ui/components/src/components/sidebar/**/*.uf.tsx",
				"ui/components/test/sidebar/**/*.uf.tsx",
				"ui/components/src/components/otp-input/examples/**",
				"ui/components/src/components/tabs/styled/ITabs.uf.tsx",
				"ui/components/src/components/tabs/examples/**",
				"ui/components/test/tabs/**/*.uf.tsx",
				"ui/components/src/components/date-picker/styled/IDatePicker.uf.tsx",
				"ui/components/src/components/date-picker/examples/**",
				"ui/components/test/date-picker/**/*.uf.tsx",
				"ui/components/src/components/file-upload/examples/**",
				"ui/components/test/file-upload/**/*.uf.tsx",
				"ui/components/src/components/time-picker/styled/ITimePicker.uf.tsx",
				"ui/components/src/components/time-picker/examples/**",
				"ui/components/test/time-picker/**/*.uf.tsx",
				"ui/components/src/components/number-input/examples/**",
				"ui/components/test/number-input/**/*.uf.tsx",
				"ui/components/src/components/table/styled/ITable.uf.tsx",
				"ui/components/src/components/table/examples/**",
				"ui/components/test/table/**/*.uf.tsx",
				"ui/components/src/components/toggle-group/examples/**",
				"ui/components/test/toggle-group/**/*.uf.tsx",
				"ui/components/src/components/breadcrumb/styled/IBreadcrumb.uf.tsx",
				"ui/components/src/components/breadcrumb/examples/**",
				"ui/components/test/breadcrumb/**/*.uf.tsx",
				"ui/components/src/components/navigation-menu/styled/INavigationMenu.uf.tsx",
				"ui/components/src/components/navigation-menu/examples/**",
				"ui/components/test/navigation-menu/**/*.uf.tsx",
				"ui/components/test/hamburger-menu/hamburger-menu-standard/HamburgerMenuStandardCase.uf.tsx",
				"ui/components/src/components/navbar/styled/INavbar.uf.tsx",
				"ui/components/src/components/navbar/examples/**",
				"ui/components/test/navbar/**/*.uf.tsx",
				"ui/components/src/components/app-layout/examples/**",
				"ui/components/test/app-layout/**/*.uf.tsx",
				"ui/components/src/components/tree-view/styled/ITreeView.uf.tsx",
				"ui/components/src/components/tree-view/examples/**",
				"ui/components/test/tree-view/**/*.uf.tsx",
				"ui/components/test/toolbar/toolbar-closed-panel/ToolbarClosedPanelCase.uf.tsx",
				"ui/components/src/components/carousel/styled/ICarousel.uf.tsx",
				"ui/components/src/components/carousel/examples/**",
				"ui/components/test/carousel/**/*.uf.tsx",
				"ui/components/src/components/list/styled/IList.uf.tsx",
				"ui/components/src/components/list/examples/**",
				"ui/components/test/list/**/*.uf.tsx",
				"ui/components/src/components/color-picker/examples/**",
				"ui/components/test/color-picker/**/*.uf.tsx",
			],
			rules: {
				"typescript/no-unsafe-argument": "off",
				"typescript/no-unsafe-assignment": "off",
				"typescript/no-unsafe-member-access": "off",
				"typescript/no-unsafe-call": "off",
			},
		},
		{
			// Each reads the component's refs, which the rule takes for globals. It can't move out of
			// `onMounted`, since Qwik makes a component's own function async for a listener.
			files: [
				"ui/components/src/components/date-picker/headless/IDatePickerBase.uf.tsx",
				"ui/components/src/components/file-upload/headless/IFileUploadBase.uf.tsx",
				"ui/components/src/components/time-picker/headless/ITimePickerBase.uf.tsx",
				"ui/components/src/components/number-input/headless/INumberInputBase.uf.tsx",
			],
			rules: {
				"unicorn/consistent-function-scoping": "off",
			},
		},
		{
			// The row a Table's `cell` slot and a List's slots are given is the app's own type, which an
			// Angular template can't know, so there it's `any`.
			files: [
				"ui/components/src/components/table/types.ts",
				"ui/components/src/components/list/types.ts",
			],
			rules: {
				"typescript/no-explicit-any": "off",
			},
		},
		{
			// Command-line scripts: what they print to the console is their output.
			files: [
				"apps/docs/scripts/**",
				"ui/components/scripts/**",
				"tooling/cli/src/cli.ts",
				"tooling/package-check/src/cli.ts",
				"tooling/registry-check/src/cli.ts",
				"tooling/registry-check/src/installs.ts",
			],
			rules: {
				"no-console": "off",
			},
		},
		{
			// A component warns its author in development, under `isDev`, which a production build drops.
			// `toast()` does too, under `process.env.NODE_ENV`, since a module can't read `isDev`.
			files: [
				"ui/components/src/components/**/*.uf.tsx",
				"ui/components/src/components/toast/toast.ts",
			],
			rules: {
				"no-console": ["error", { allow: ["warn"] }],
			},
		},
		{
			// `confirmDialog()` warns the same way, and logs what an app's callback threw. The question tells
			// people it failed, and only the console can tell the author why.
			files: ["ui/components/src/components/confirm-dialog/{confirm,focus}.ts"],
			rules: {
				"no-console": ["error", { allow: ["warn", "error"] }],
			},
		},
		{
			// When Git can't date the pages, the sitemap's build says so in its log and carries on.
			files: ["apps/docs/server/lib/git.ts"],
			rules: {
				"no-console": "off",
			},
		},
		{
			// The page head's `<meta charset>` takes HTML's spelling, "utf-8", not Node's encoding name.
			files: ["apps/docs/nuxt.config.ts"],
			rules: {
				"unicorn/text-encoding-identifier-case": "off",
			},
		},
		{
			// Each `!` reads a value that can't be missing: the page's `validate` has already checked the
			// framework in the URL, and the escape pattern matches only the characters it has entities for.
			files: ["apps/docs/app/pages/*framework*.vue", "apps/docs/server/routes/sitemap.xml.ts"],
			rules: {
				"typescript/no-non-null-assertion": "off",
			},
		},
		{
			// The API report reads `package.json` and the built Vue modules, which have no types, and
			// checks each field before it relies on it. Its TypeScript program and its readers are set up
			// before they're read, and the helpers sit beside the one function that uses them.
			files: ["ui/components/scripts/api-report.ts"],
			rules: {
				"typescript/no-unsafe-assignment": "off",
				"typescript/no-unsafe-member-access": "off",
				"typescript/no-unsafe-return": "off",
				"typescript/no-non-null-assertion": "off",
				"unicorn/consistent-function-scoping": "off",
			},
		},
		{
			// The recipe loader reads the globals the Styleframe runtime sets, whose shape isn't typed.
			files: ["ui/components/scripts/recipes.ts"],
			rules: {
				"quality/no-unsafe-dictionary-type": "off",
			},
		},
		{
			// Tests read what a module or a framework sets with no type to read it through, keep their
			// helpers beside the tests that use them, filter and map lists of a few items for clarity, and
			// wait a tick with `new Promise((resolve) => setTimeout(resolve))`.
			files: ["**/*.test.ts"],
			rules: {
				"quality/no-unsafe-dictionary-type": "off",
				"unicorn/consistent-function-scoping": "off",
				"quality/no-array-filter-map": "off",
				"no-promise-executor-return": "off",
			},
		},
		{
			// The test runs every recipe composable the package exports, so it reads them from the
			// module's namespace, and a recipe added later is checked without a change to the test.
			files: ["ui/theme/src/validate.test.ts"],
			rules: {
				"import/no-namespace": "off",
			},
		},
	],
});
