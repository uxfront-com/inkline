import "virtual:styleframe.css";
import "./NavbarPage.css";
import IInput from "../../input/styled/IInput.uf.tsx";
import INavigationMenu from "../../navigation-menu/styled/INavigationMenu.uf.tsx";
import type { NavigationMenuItem } from "../../navigation-menu/types.ts";
import INavbar from "../styled/INavbar.uf.tsx";

const sections: Array<{ id: string; title: string }> = [
	{ id: "navbar-delivery", title: "Delivery" },
	{ id: "navbar-returns", title: "Returns" },
	{ id: "navbar-repairs", title: "Repairs" },
];
const links: Array<NavigationMenuItem> = sections.map(({ id, title }) => ({
	label: title,
	href: `#${id}`,
}));
const lines: Array<number> = [...Array(5).keys()];

/**
 * A bar that stays at the top of a long page, with links to its headings. The page is a box that
 * scrolls here, so the box has the room for the bar.
 *
 * @category Components/Navigation/Navbar
 */
export default function NavbarSticky() {
	return (
		<div class="navbar-page" role="region" aria-label="A page that scrolls" tabindex="0">
			<INavbar position="sticky">
				{{
					brand: () => (
						<a href="#home">
							<svg
								viewBox="0 0 20 20"
								width="20"
								height="20"
								fill="currentColor"
								aria-hidden="true"
							>
								<path d="M10 1 19 18H14L10 10 6 18H1Z" />
							</svg>
							Acme
						</a>
					),
					default: () => <INavigationMenu items={links} collapse="sm" label="Help" />,
					search: () => (
						<form action="/search" class="_display:grid">
							<IInput
								type="search"
								name="q"
								size="sm"
								ariaLabel="Search help"
								placeholder="Search help"
							/>
						</form>
					),
				}}
			</INavbar>
			<div class="_display:grid _gap:md _padding:md">
				{sections.map((section) => (
					<section key={section.id} class="_display:grid _gap:md">
						<h2 id={section.id} class="_font-size:lg _font-weight:semibold">
							{section.title}
						</h2>
						{lines.map((line) => (
							<p key={line}>
								A line about {section.title.toLowerCase()}, with{" "}
								<a href={`#${section.id}`}>a link to its heading</a>.
							</p>
						))}
					</section>
				))}
			</div>
		</div>
	);
}
