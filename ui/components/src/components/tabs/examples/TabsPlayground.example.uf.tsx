import "virtual:styleframe.css";
import ITabs from "../styled/ITabs.uf.tsx";
import { account, accountText } from "./content";

/**
 * Three tabs of an account, with every prop but `id`, `label` and `tabs` left to its default. Open one
 * with a press, the arrow keys, or a link to `#account-billing`.
 *
 * @category Components/Navigation/Tabs
 */
export default function TabsPlayground() {
	return (
		<ITabs id="account" label="Account" tabs={account}>
			{{
				panel: (scope) => <p class="_margin:[0]">{accountText[scope.tab.value]}</p>,
			}}
		</ITabs>
	);
}
