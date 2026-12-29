import { deepStrictEqual, throws } from "node:assert";
import { test } from "node:test";

import { functionExports, slotDirectives, splitBarrel, typeExports } from "./barrels.ts";

await test("splits a barrel into its base and styled entries", () => {
	const barrel = [
		'export { default as IButton } from "./components/button/styled/IButton";',
		'export { default as IButtonBase } from "./components/button/headless/IButtonBase";',
		"",
	].join("\n");
	deepStrictEqual(splitBarrel(barrel), {
		index: 'export { default as IButtonBase } from "./components/button/headless/IButtonBase";\n',
		styled: 'export { default as IButton } from "./components/button/styled/IButton";\n',
	});
});

await test("leaves out a component that only its family renders", () => {
	const barrel = [
		'export { default as ISidebar } from "./components/sidebar/styled/ISidebar";',
		'export { default as ISidebarBase } from "./components/sidebar/headless/ISidebarBase";',
		'export { default as ISidebarPanelBase } from "./components/sidebar/headless/ISidebarPanelBase";',
	].join("\n");
	deepStrictEqual(splitBarrel(barrel), {
		index:
			'export { default as ISidebarBase } from "./components/sidebar/headless/ISidebarBase";\n',
		styled: 'export { default as ISidebar } from "./components/sidebar/styled/ISidebar";\n',
	});
});

await test("fails on a line in neither directory", () => {
	const barrel = [
		'export { default as IButton } from "./components/button/styled/IButton";',
		'export { default as IButtonBase } from "./components/button/headless/IButtonBase";',
		'export { default as Stray } from "./components/button/Stray";',
	].join("\n");
	throws(() => splitBarrel(barrel), /Stray/);
});

await test("fails on a barrel with no headless component", () => {
	throws(() =>
		splitBarrel('export { default as IButton } from "./components/button/styled/IButton";'),
	);
});

await test("finds an Angular module's slot directives, and not its component", () => {
	const source = [
		'@Directive({ selector: "ng-template[ufIButtonBaseLeading]" })',
		"export class IButtonBaseLeading {}",
		'@Directive({ selector: "ng-template[ufIButtonBaseTrailing]" })',
		"export class IButtonBaseTrailing {}",
		'@Component({ selector: "uf-i-button-base" })',
		"export default class IButtonBase {}",
	].join("\n");
	deepStrictEqual(slotDirectives(source), ["IButtonBaseLeading", "IButtonBaseTrailing"]);
});

await test("exports toast() and confirmDialog(), with their types, and fileOf() from the base entry, but not on Astro", () => {
	deepStrictEqual(
		functionExports("react"),
		'export { toast } from "./components/toast/toast";\n' +
			'export type { ToastAction, ToastHandle, ToastOptions, ToastType } from "./components/toast/toast";\n' +
			'export { confirmDialog } from "./components/confirm-dialog/confirm";\n' +
			'export type { ConfirmDialogOptions } from "./components/confirm-dialog/confirm";\n' +
			'export { fileOf } from "./components/file-upload/files";\n',
	);
	deepStrictEqual(functionExports("astro"), "");
});

await test("exports the types an app writes its data in from the base entry", () => {
	deepStrictEqual(
		typeExports(),
		'export type { BreadcrumbItem } from "./components/breadcrumb/types";\n' +
			'export type { CarouselLabels, CarouselSlide } from "./components/carousel/types";\n' +
			'export type { Command, CommandGroup } from "./components/command-palette/types";\n' +
			'export type { FileUploadItem, FileUploadLabels } from "./components/file-upload/types";\n' +
			'export type { FormError } from "./components/form/types";\n' +
			'export type { ListItem } from "./components/list/types";\n' +
			'export type { NavigationMenuGroup, NavigationMenuItem, NavigationMenuLink, NavigationMenuSection } from "./components/navigation-menu/types";\n' +
			'export type { SidebarItem, SidebarLink, SidebarGroup, SidebarSection } from "./components/sidebar/types";\n' +
			'export type { SplitterLabels } from "./components/splitter/types";\n' +
			'export type { StepperLabels, StepperStep } from "./components/stepper/types";\n' +
			'export type { UnavailableTimes } from "./components/time-picker/types";\n',
	);
});
