import INavbarBase from "../../../src/components/navbar/headless/INavbarBase.uf.tsx";

/**
 * `plain` writes its parts in another order than the one they show in, and `none` has none. The rest
 * put a button of the page's own in `toggle`: one that opens nothing, one with no name, one named by a
 * picture, one named by the page, and one that's there once it's `ready`.
 */
export default function NavbarBaseCase({
	scenario = "plain",
	position = "static",
	ready = false,
}: {
	scenario?: "plain" | "none" | "unwired" | "unnamed" | "image" | "elsewhere" | "late";
	position?: "static" | "sticky";
	ready?: boolean;
}) {
	return (
		<div>
			{scenario === "plain" ? (
				<INavbarBase position={position} class="mine">
					{{
						actions: () => <a href="#cart">Cart</a>,
						search: () => (
							<form action="/search">
								<input type="search" name="q" aria-label="Search the shop" />
							</form>
						),
						default: () => (
							<nav aria-label="Main">
								<a href="#pricing">Pricing</a>
							</nav>
						),
						brand: () => <a href="#home">Acme</a>,
					}}
				</INavbarBase>
			) : null}
			{scenario === "none" ? <INavbarBase /> : null}
			{scenario === "unwired" ? (
				<INavbarBase>
					{{
						search: () => <input type="search" aria-label="Search the shop" />,
						toggle: ({ controls }) => (
							<button type="button" data-for={controls}>
								Find
							</button>
						),
					}}
				</INavbarBase>
			) : null}
			{scenario === "unnamed" ? (
				<INavbarBase>
					{{
						search: () => <input type="search" aria-label="Search the shop" />,
						toggle: ({ controls }) => <button type="button" popovertarget={controls} />,
					}}
				</INavbarBase>
			) : null}
			{scenario === "image" ? (
				<INavbarBase>
					{{
						search: () => <input type="search" aria-label="Search the shop" />,
						toggle: ({ controls }) => (
							<button type="button" popovertarget={controls}>
								<img
									alt="Suche"
									width="16"
									height="16"
									src="data:image/gif;base64,R0lGODlhAQABAAAAACw="
								/>
							</button>
						),
					}}
				</INavbarBase>
			) : null}
			{scenario === "elsewhere" ? (
				<INavbarBase>
					{{
						search: () => <input type="search" aria-label="Search the shop" />,
						toggle: ({ controls }) => (
							<button type="button" popovertarget={controls} aria-labelledby="name" />
						),
						actions: () => <span id="name">Suche</span>,
					}}
				</INavbarBase>
			) : null}
			{scenario === "late" ? (
				<INavbarBase>
					{{
						search: () => <input type="search" aria-label="Search the shop" />,
						toggle: ({ controls }) => (
							<>
								{ready ? (
									<button type="button" popovertarget={controls}>
										Suche
									</button>
								) : (
									<span />
								)}
							</>
						),
					}}
				</INavbarBase>
			) : null}
		</div>
	);
}
