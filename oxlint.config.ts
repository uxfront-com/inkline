import { oxlintConfig } from "@inkline/shared/config/oxlint";
import { defineConfig } from "oxlint";

// The rules any repository with this layout keeps are in `ui/shared/config/oxlint.ts`. The ones here
// name a component family or a part only this repository has.
export default defineConfig({
	...oxlintConfig,
	ignorePatterns: [...oxlintConfig.ignorePatterns, ".old/**"],
	overrides: [
		...oxlintConfig.overrides,
		{
			// A scoped slot's fill reads the props the slot hands it, which arrive untyped: Unframework's
			// JSX types don't carry a slot's props to its fill, and it rejects a type on the fill's
			// parameter (UF3040). These are the files that fill the Field's scoped default slot, the
			// Toaster's `action` and `close`, the Tag Group's `item`, `tag` and `leading`, the Avatar Group's `person` and `popup`, the Select's,
			// the Combobox's, the Command Palette's, the Tabs', the Table's, the Tree View's and the Sidebar's slots
			// with props, the Date Picker's `popup`, the Toggle Group's `leading`,
			// the Breadcrumb's `item`, the Navigation Menu's `item` and `toggle`, the Navbar's `toggle`, the Carousel's `slide` and the
			// List's slots. Most of a Pro component's slots go to the free one it renders, so all of Pro's count.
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
				"pro/components/{src/components,test}/**/*.uf.tsx",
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
			// The row a Table's or a Data Table's `cell` slot and a List's slots are given is the app's own type, which an
			// Angular template can't know, so there it's `any`.
			files: [
				"ui/components/src/components/table/types.ts",
				"ui/components/src/components/list/types.ts",
				"pro/components/src/components/data-table/types.ts",
			],
			rules: {
				"typescript/no-explicit-any": "off",
			},
		},
		{
			// Command-line scripts: what they print to the console is their output.
			files: ["apps/docs/scripts/**", "pro/endpoint/scripts/**", "tooling/release-bump/src/cli.ts"],
			rules: {
				"no-console": "off",
			},
		},
		{
			// The Worker's log is its console. It writes one line when Polar or the bucket fails.
			files: ["pro/endpoint/src/routes.ts"],
			rules: {
				"no-console": ["error", { allow: ["error"] }],
			},
		},
		{
			// `toast()` warns its author in development too, as a component does, under
			// `process.env.NODE_ENV`, since a module can't read `isDev`.
			files: ["ui/components/src/components/toast/toast.ts"],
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
	],
});
