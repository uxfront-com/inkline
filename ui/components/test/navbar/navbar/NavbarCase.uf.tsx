import IButton from "../../../src/components/button/styled/IButton.uf.tsx";
import IDropdownMenu from "../../../src/components/dropdown-menu/styled/IDropdownMenu.uf.tsx";
import IDropdownMenuItem from "../../../src/components/dropdown-menu/styled/IDropdownMenuItem.uf.tsx";
import IInput from "../../../src/components/input/styled/IInput.uf.tsx";
import ILink from "../../../src/components/link/styled/ILink.uf.tsx";
import INavbar from "../../../src/components/navbar/styled/INavbar.uf.tsx";
import INavigationMenu from "../../../src/components/navigation-menu/styled/INavigationMenu.uf.tsx";
import type { NavigationMenuItem } from "../../../src/components/navigation-menu/types.ts";

const items: Array<NavigationMenuItem> = [
	{
		label: "Products",
		items: [
			{ label: "All products", href: "#products" },
			{ label: "Headphones", href: "#headphones" },
		],
	},
	{ label: "Pricing", href: "#heading" },
];
const rows: Array<number> = [...Array(40).keys()];

/**
 * `full` has every part, `bare` only a brand, and `own` a search button of the page's own. In `empty`,
 * the search and the actions wait for `ready`. `account` adds an account menu, whose trigger has no
 * `aria-expanded` on Astro, so no markup is compared with it. `page` is a bar that stays over a long page,
 * and `controls` has every kind of control in one.
 */
export default function NavbarCase({
	scenario = "full",
	position = "static",
	color = "neutral",
	ready = false,
}: {
	scenario?: "full" | "bare" | "own" | "empty" | "account" | "page" | "controls";
	position?: "static" | "sticky";
	color?: "neutral" | "light" | "dark";
	ready?: boolean;
}) {
	return (
		<div>
			{scenario === "full" ? (
				<INavbar position={position} color={color} id="top" class="shop-bar" data-testid="bar">
					{{
						brand: () => <a href="#home">Acme</a>,
						default: () => <INavigationMenu items={items} color={color} collapse="sm" />,
						search: () => (
							<form action="/search" class="_display:flex _gap:sm">
								<IInput type="search" name="q" size="sm" ariaLabel="Search the shop" />
								<IButton type="submit" label="Go" size="sm" />
							</form>
						),
						actions: () => <ILink variant="standalone" color="neutral" label="Cart" href="#cart" />,
					}}
				</INavbar>
			) : null}
			{scenario === "bare" ? <INavbar>{{ brand: () => <a href="#home">Acme</a> }}</INavbar> : null}
			{scenario === "own" ? (
				<INavbar>
					{{
						brand: () => <a href="#home">Acme</a>,
						search: () => (
							<form action="/search">
								<IInput type="search" name="q" size="sm" ariaLabel="Im Shop suchen" />
							</form>
						),
						toggle: ({ controls }) => (
							<IButton
								label="Suche"
								size="sm"
								variant="ghost"
								popovertarget={controls}
								ariaControls={controls}
							/>
						),
					}}
				</INavbar>
			) : null}
			{scenario === "empty" ? (
				<INavbar color={color}>
					{{
						brand: () => <a href="#home">Acme</a>,
						search: () => (
							<>
								{ready ? (
									<form action="/search">
										<IInput type="search" name="q" size="sm" ariaLabel="Search the shop" />
									</form>
								) : null}
							</>
						),
						actions: () => <>{ready ? <a href="#cart">Cart</a> : null}</>,
					}}
				</INavbar>
			) : null}
			{scenario === "account" || scenario === "page" ? (
				<INavbar position={scenario === "page" ? "sticky" : position} color={color}>
					{{
						brand: () => <a href="#heading">Acme</a>,
						default: () => <INavigationMenu items={items} color={color} collapse="sm" />,
						search: () => (
							<form action="/search" class="_display:flex _gap:sm">
								<IInput type="search" name="q" size="sm" ariaLabel="Search the shop" />
								<IButton type="submit" label="Go" size="sm" />
							</form>
						),
						actions: () => (
							<>
								<ILink variant="standalone" color="neutral" label="Cart" href="#cart" />
								<IButton label="Me" size="sm" popovertarget="account" ariaHaspopup="menu" />
								<IDropdownMenu id="account">
									<IDropdownMenuItem>Orders</IDropdownMenuItem>
									<IDropdownMenuItem>Sign out</IDropdownMenuItem>
								</IDropdownMenu>
							</>
						),
					}}
				</INavbar>
			) : null}
			{scenario === "controls" ? (
				<INavbar position="sticky">
					{{
						brand: () => <a href="#home">Acme</a>,
						actions: () => (
							<>
								<button type="button">Button</button>
								<select aria-label="Select">
									<option>One</option>
									<option>Two</option>
								</select>
								<details>
									<summary>Summary</summary>
								</details>
								<div tabindex="0">Tabindex</div>
								<div contenteditable="true" role="textbox" aria-label="Contenteditable" />
								<textarea aria-label="Textarea" rows="1" />
								<input type="text" aria-label="Text" />
								<input type="search" aria-label="Search" />
								<input type="email" aria-label="Email" />
								<input type="number" aria-label="Number" />
								<input type="checkbox" aria-label="Checkbox" />
								<input type="radio" aria-label="Radio" />
								<input type="range" aria-label="Range" />
								<input type="date" aria-label="Date" />
								<input type="time" aria-label="Time" />
								<input type="color" aria-label="Color" />
								<input type="file" aria-label="File" />
								<input type="submit" aria-label="Submit" />
							</>
						),
					}}
				</INavbar>
			) : null}
			{scenario === "page" || scenario === "controls" ? (
				<main>
					{rows.map((row) => (
						<p key={row}>
							<a class="row" href="#heading">{`Row ${row}`}</a>
						</p>
					))}
					<h2 id="heading">Heading</h2>
					{rows.map((row) => (
						<p key={row}>{`Line ${row}`}</p>
					))}
				</main>
			) : null}
		</div>
	);
}
