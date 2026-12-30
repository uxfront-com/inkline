import IAppLayoutBase from "../../../src/components/app-layout/headless/IAppLayoutBase.uf.tsx";

/**
 * `plain` writes its parts in another order than the one they show in, and `none` has none. `content`
 * is a frame whose content scrolls, with a footer across the bottom.
 */
export default function AppLayoutBaseCase({
	scenario = "plain",
}: {
	scenario?: "plain" | "none" | "content";
}) {
	return (
		<div>
			{scenario === "plain" ? (
				<IAppLayoutBase class="mine" asideLabel="Details">
					{{
						footer: () => <a href="#terms">Terms</a>,
						aside: () => <button type="button">Edit</button>,
						default: () => <a href="#more">More</a>,
						sidebar: () => (
							<nav aria-label="Sections">
								<a href="#one">One</a>
							</nav>
						),
						header: () => (
							<header>
								<a href="#home">Acme</a>
							</header>
						),
					}}
				</IAppLayoutBase>
			) : null}
			{scenario === "none" ? <IAppLayoutBase /> : null}
			{scenario === "content" ? (
				<IAppLayoutBase scroll="content" footerAnchor="frame" skipLabel="Aller au contenu">
					<p>The page.</p>
				</IAppLayoutBase>
			) : null}
		</div>
	);
}
