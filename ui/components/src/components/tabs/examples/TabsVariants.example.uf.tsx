import "virtual:styleframe.css";
import ITabs from "../styled/ITabs.uf.tsx";
import { account, accountText } from "./content";

/**
 * The three variants, `line`, `pill` and `soft`, in each color. `neutral` follows the theme, and `light`
 * and `dark` stay the same in both, so each sits on a surface of its own.
 *
 * @category Components/Navigation/Tabs
 */
export default function TabsVariants() {
	return (
		<div class="_display:grid _gap:md">
			<div class="_display:grid _gap:lg _padding:md _border-radius:md">
				<ITabs
					id="account-neutral-line"
					label="Account, neutral line"
					tabs={account}
					color="neutral"
					variant="line"
				>
					{{
						panel: (scope) => <p class="_margin:[0]">{accountText[scope.tab.value]}</p>,
					}}
				</ITabs>
				<ITabs
					id="account-neutral-pill"
					label="Account, neutral pill"
					tabs={account}
					color="neutral"
					variant="pill"
				>
					{{
						panel: (scope) => <p class="_margin:[0]">{accountText[scope.tab.value]}</p>,
					}}
				</ITabs>
				<ITabs
					id="account-neutral-soft"
					label="Account, neutral soft"
					tabs={account}
					color="neutral"
					variant="soft"
				>
					{{
						panel: (scope) => <p class="_margin:[0]">{accountText[scope.tab.value]}</p>,
					}}
				</ITabs>
			</div>
			<div class="_display:grid _gap:lg _padding:md _border-radius:md _background-color:white _color:black">
				<ITabs
					id="account-light-line"
					label="Account, light line"
					tabs={account}
					color="light"
					variant="line"
				>
					{{
						panel: (scope) => <p class="_margin:[0]">{accountText[scope.tab.value]}</p>,
					}}
				</ITabs>
				<ITabs
					id="account-light-pill"
					label="Account, light pill"
					tabs={account}
					color="light"
					variant="pill"
				>
					{{
						panel: (scope) => <p class="_margin:[0]">{accountText[scope.tab.value]}</p>,
					}}
				</ITabs>
				<ITabs
					id="account-light-soft"
					label="Account, light soft"
					tabs={account}
					color="light"
					variant="soft"
				>
					{{
						panel: (scope) => <p class="_margin:[0]">{accountText[scope.tab.value]}</p>,
					}}
				</ITabs>
			</div>
			<div class="_display:grid _gap:lg _padding:md _border-radius:md _background-color:gray-900 _color:white">
				<ITabs
					id="account-dark-line"
					label="Account, dark line"
					tabs={account}
					color="dark"
					variant="line"
				>
					{{
						panel: (scope) => <p class="_margin:[0]">{accountText[scope.tab.value]}</p>,
					}}
				</ITabs>
				<ITabs
					id="account-dark-pill"
					label="Account, dark pill"
					tabs={account}
					color="dark"
					variant="pill"
				>
					{{
						panel: (scope) => <p class="_margin:[0]">{accountText[scope.tab.value]}</p>,
					}}
				</ITabs>
				<ITabs
					id="account-dark-soft"
					label="Account, dark soft"
					tabs={account}
					color="dark"
					variant="soft"
				>
					{{
						panel: (scope) => <p class="_margin:[0]">{accountText[scope.tab.value]}</p>,
					}}
				</ITabs>
			</div>
		</div>
	);
}
