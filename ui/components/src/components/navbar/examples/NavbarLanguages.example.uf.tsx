import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IInput from "../../input/styled/IInput.uf.tsx";
import ILink from "../../link/styled/ILink.uf.tsx";
import INavigationMenu from "../../navigation-menu/styled/INavigationMenu.uf.tsx";
import type { NavigationMenuItem } from "../../navigation-menu/types.ts";
import INavbar from "../styled/INavbar.uf.tsx";

interface Language {
	lang: string;
	dir: "ltr" | "rtl";
	/** The navigation's name, and its button's. */
	main: string;
	menu: string;
	items: Array<NavigationMenuItem>;
	/** The search button's name, and its field's. */
	search: string;
	field: string;
	cart: string;
}

const languages: Array<Language> = [
	{
		lang: "de",
		dir: "ltr",
		main: "Hauptmenü",
		menu: "Menü",
		items: [
			{ label: "Produkte", href: "#produkte" },
			{ label: "Preise", href: "#preise" },
		],
		search: "Suche",
		field: "Im Shop suchen",
		cart: "Warenkorb",
	},
	{
		lang: "ar",
		dir: "rtl",
		main: "الرئيسية",
		menu: "القائمة",
		items: [
			{ label: "المنتجات", href: "#products-ar" },
			{ label: "الأسعار", href: "#pricing-ar" },
		],
		search: "بحث",
		field: "ابحث في المتجر",
		cart: "السلة",
	},
];

/**
 * German, and Arabic from right to left. Each has its own button for the search in `toggle`, with
 * its name in that language. `menuLabel` on the Navigation Menu names Menu.
 *
 * @category Components/Navigation/Navbar
 */
export default function NavbarLanguages() {
	return (
		<div class="_width:[60rem] _max-width:[100%] _display:grid _gap:lg _padding-bottom:[14rem]">
			{languages.map((text) => (
				<article key={text.lang} lang={text.lang} dir={text.dir}>
					<INavbar>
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
							default: () => (
								<INavigationMenu
									items={text.items}
									label={text.main}
									menuLabel={text.menu}
									collapse="sm"
								/>
							),
							search: () => (
								<form action="/search" class="_display:grid">
									<IInput
										type="search"
										name="q"
										size="sm"
										ariaLabel={text.field}
										placeholder={text.field}
									/>
								</form>
							),
							toggle: ({ controls }) => (
								<IButton
									iconOnly={true}
									label={text.search}
									variant="ghost"
									popovertarget={controls}
									ariaControls={controls}
								>
									{{
										leading: () => (
											<svg
												viewBox="0 0 16 16"
												fill="none"
												stroke="currentColor"
												stroke-width="1.5"
												stroke-linecap="round"
											>
												<path d="M7 12A5 5 0 1 0 7 2a5 5 0 0 0 0 10Zm3.5-1.5L14 14" />
											</svg>
										),
									}}
								</IButton>
							),
							actions: () => (
								<ILink
									class="_font-size:sm"
									variant="standalone"
									color="neutral"
									label={text.cart}
									href="#cart"
								/>
							),
						}}
					</INavbar>
				</article>
			))}
		</div>
	);
}
