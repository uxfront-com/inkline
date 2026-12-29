// A harness parent, with one scenario for each thing the Open Components Hamburger Menu rules check.
// `plain` has nothing set, `names` one button for each way to name it, and `sizes` one of each size.
// `list` opens a list in place, `drawer` a Drawer, and `toggle` is a button in a Navigation Menu, which
// follows the menu's `open` and never writes it. `root` passes attributes and a listener to the button, `shapes` has one of each `animation`,
// and `languages` one in German and one in Arabic. `empty` has no name, which warns in development.
import { defineEmits, ref, useId, watch } from "@uxfront/unframework";

import IDrawer from "../../../src/components/drawer/styled/IDrawer.uf.tsx";
import IHamburgerMenu from "../../../src/components/hamburger-menu/styled/IHamburgerMenu.uf.tsx";
import INavigationMenuBase from "../../../src/components/navigation-menu/headless/INavigationMenuBase.uf.tsx";

const sizes = ["sm", "md", "lg"] as const;
const shapes = [
	"close",
	"arrow-up",
	"arrow-down",
	"arrow-left",
	"arrow-right",
	"minus",
	"plus",
] as const;

export default function HamburgerMenuStandardCase({
	scenario = "plain",
	initial = false,
	size = "md",
	disabled = false,
	showLabel = false,
}: {
	scenario?:
		| "plain"
		| "names"
		| "sizes"
		| "list"
		| "drawer"
		| "toggle"
		| "root"
		| "shapes"
		| "languages"
		| "empty";
	initial?: boolean;
	size?: "sm" | "md" | "lg";
	disabled?: boolean;
	showLabel?: boolean;
}) {
	const emit = defineEmits<{ focused: [] }>();
	const id = useId();
	const open = ref(initial);
	// What a button that follows `open` shows. Unframework binds a model both ways only, so the button
	// writes this one, and never `open`.
	const shown = ref(initial);
	watch(
		() => open.value,
		(next) => (shown.value = next),
	);

	return (
		<div>
			{scenario === "plain" ? (
				<IHamburgerMenu size={size} disabled={disabled} showLabel={showLabel} />
			) : null}
			{scenario === "names" ? (
				<div>
					<IHamburgerMenu label="Menü" />
					<IHamburgerMenu label="Menü" showLabel={true} />
					<IHamburgerMenu ariaLabel="Navigation" />
					<IHamburgerMenu ariaLabel="Navigation" showLabel={true} />
					<IHamburgerMenu label="Menü" ariaLabel="Navigation" />
				</div>
			) : null}
			{scenario === "sizes" ? (
				<div>
					{sizes.map((one) => (
						<IHamburgerMenu key={one} size={one} />
					))}
				</div>
			) : null}
			{scenario === "list" ? (
				<nav aria-label="Main">
					<IHamburgerMenu
						ariaControls={`${id}-links`}
						popovertarget={`${id}-links`}
						v-model:open={open.value}
					/>
					<ul
						id={`${id}-links`}
						popover="auto"
						role="list"
						onToggle={(event: ToggleEvent) => (open.value = event.newState === "open")}
					>
						<li>
							<a href="#products">Products</a>
						</li>
					</ul>
				</nav>
			) : null}
			{scenario === "drawer" ? (
				<nav aria-label="Main">
					<IHamburgerMenu showLabel={true} aria-haspopup="dialog" v-model:open={open.value} />
					<IDrawer
						id="standard-links"
						title="Menu"
						open={open.value}
						onClose={() => {
							open.value = false;
						}}
					>
						<a href="#products">Products</a>
					</IDrawer>
				</nav>
			) : null}
			{scenario === "toggle" ? (
				<INavigationMenuBase
					items={[{ label: "Products", href: "#products" }]}
					collapse="never"
					v-model:open={open.value}
				>
					{{
						toggle: ({ controls }: { controls: string }) => (
							<IHamburgerMenu
								v-model:open={shown.value}
								showLabel={true}
								popovertarget={controls}
								ariaControls={controls}
							/>
						),
					}}
				</INavigationMenuBase>
			) : null}
			{scenario === "root" ? (
				<IHamburgerMenu
					id="mine"
					class="extra"
					lang="en"
					data-track="menu"
					onFocus={() => emit("focused")}
				/>
			) : null}
			{scenario === "shapes" ? (
				<div>
					{shapes.map((shape) => (
						<IHamburgerMenu key={shape} animation={shape} label={shape} v-model:open={open.value} />
					))}
					<button type="button" id="turn" onClick={() => (open.value = !open.value)}>
						Turn
					</button>
				</div>
			) : null}
			{scenario === "languages" ? (
				<div>
					<IHamburgerMenu lang="de" label="Menü" showLabel={true} />
					<IHamburgerMenu lang="ar" dir="rtl" label="القائمة" showLabel={true} />
				</div>
			) : null}
			{scenario === "empty" ? <IHamburgerMenu label=" " showLabel={showLabel} /> : null}
		</div>
	);
}
