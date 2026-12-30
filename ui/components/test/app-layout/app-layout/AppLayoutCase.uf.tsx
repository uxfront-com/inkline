import { ref } from "@uxfront/unframework";

import IAppLayout from "../../../src/components/app-layout/styled/IAppLayout.uf.tsx";
import ILink from "../../../src/components/link/styled/ILink.uf.tsx";
import INavbar from "../../../src/components/navbar/styled/INavbar.uf.tsx";
import { ICONS } from "../../../src/components/sidebar/examples/content";
import ISidebar from "../../../src/components/sidebar/styled/ISidebar.uf.tsx";
import type { SidebarItem } from "../../../src/components/sidebar/types.ts";

const items: Array<SidebarItem> = [
	{ id: "inbox", label: "Inbox", href: "#inbox" },
	{ id: "reports", label: "Orders", href: "#orders" },
	{ id: "team", label: "Team", href: "#team" },
	{ id: "settings", label: "Settings", href: "#settings" },
];
const few: Array<number> = [0, 1];
const many: Array<number> = [...Array(40).keys()];

/**
 * `full` has a Navbar, a Sidebar, an end panel and a footer around a page, which is `long` when it has
 * to scroll. `plain` has a header and a `<nav>` of the app's own, and one side panel. `bare` has only
 * the page. In `empty`, the end panel and the footer wait for `ready`. With `details`, the end panel of
 * `full` is longer than a phone's screen.
 */
export default function AppLayoutCase({
	scenario = "full",
	scroll = "page",
	footerAnchor = "content",
	position = "static",
	folded = false,
	long = false,
	ready = false,
	details = false,
}: {
	scenario?: "full" | "plain" | "bare" | "empty";
	scroll?: "page" | "content";
	footerAnchor?: "content" | "frame";
	position?: "static" | "sticky";
	folded?: boolean;
	long?: boolean;
	ready?: boolean;
	details?: boolean;
}) {
	const collapsed = ref(folded);

	return (
		<div>
			{scenario === "full" ? (
				<IAppLayout
					scroll={scroll}
					footerAnchor={footerAnchor}
					asideLabel="Details"
					id="frame"
					class="shop"
					data-testid="frame"
				>
					{{
						header: () => (
							<INavbar position={position}>
								{{
									brand: () => <a href="#heading">Acme</a>,
									actions: () => (
										<ILink variant="standalone" color="neutral" label="Help" href="#help" />
									),
								}}
							</INavbar>
						),
						sidebar: () => (
							<ISidebar
								id="app"
								label="Workspace"
								items={items}
								current="#inbox"
								drawer={false}
								collapsible={true}
								v-model:collapsed={collapsed.value}
							>
								{{
									icon: (scope) => (
										<svg
											viewBox="0 0 16 16"
											width="1.25em"
											height="1.25em"
											fill="none"
											stroke="currentColor"
											aria-hidden="true"
										>
											<path d={ICONS[scope.item.id]} />
										</svg>
									),
								}}
							</ISidebar>
						),
						default: () => (
							<div>
								<h1>Orders</h1>
								{(long ? many : few).map((row) => (
									<p key={row}>
										<a class="row" href="#heading">{`Row ${row}`}</a>
									</p>
								))}
								<h2 id="heading">Heading</h2>
								{(long ? many : few).map((row) => (
									<p key={row}>{`Line ${row}`}</p>
								))}
							</div>
						),
						aside: () => (
							<div>
								<p>The order people picked.</p>
								<button type="button">Edit</button>
								{(details ? many : []).map((row) => (
									<p key={row}>{`Detail ${row}`}</p>
								))}
							</div>
						),
						footer: () => <a href="#terms">Terms</a>,
					}}
				</IAppLayout>
			) : null}
			{scenario === "plain" ? (
				<IAppLayout scroll={scroll} footerAnchor={footerAnchor} skipLabel="Zum Inhalt springen">
					{{
						header: () => (
							<header data-position={position}>
								<a href="#home">Acme</a>
							</header>
						),
						sidebar: () => (
							<nav aria-label="Sections">
								<a href="#one">One</a>
							</nav>
						),
						default: () => (
							<p>
								<a href="#more">More</a>
							</p>
						),
						footer: () => <a href="#terms">Terms</a>,
					}}
				</IAppLayout>
			) : null}
			{scenario === "bare" ? (
				<IAppLayout>
					<p>Only the page.</p>
				</IAppLayout>
			) : null}
			{scenario === "empty" ? (
				<IAppLayout>
					{{
						default: () => <p>The page.</p>,
						aside: () => <>{ready ? <p>The details.</p> : null}</>,
						footer: () => <>{ready ? <a href="#terms">Terms</a> : null}</>,
					}}
				</IAppLayout>
			) : null}
		</div>
	);
}
