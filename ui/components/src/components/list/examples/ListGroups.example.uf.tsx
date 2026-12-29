import "virtual:styleframe.css";
import IList from "../styled/IList.uf.tsx";

const TODAY = [
	{ id: "pull", label: "Ada approved your pull request", meta: "9:41" },
	{ id: "comment", label: "Alan left a comment on the Table", meta: "8:15" },
	{ id: "invite", label: "Grace invited you to Compilers", meta: "7:02" },
];
const YESTERDAY = [
	{ id: "release", label: "Version 4.2 is out", meta: "17:30" },
	{ id: "build", label: "The nightly build passed", meta: "02:00" },
];

/**
 * Notifications by day. Each day is a List of its own, named by its heading, so screen readers say
 * how many it has.
 *
 * @category Components/Data Display/List
 */
export default function ListGroups() {
	return (
		<div class="_width:[100%]">
			<h3
				id="list-groups-today"
				class="_margin:0 _padding-inline:[0.75rem] _font-size:md _font-weight:semibold"
			>
				Today
			</h3>
			<IList items={TODAY} ariaLabelledby="list-groups-today" />
			<h3
				id="list-groups-yesterday"
				class="_margin:[1rem_0_0] _padding-inline:[0.75rem] _font-size:md _font-weight:semibold"
			>
				Yesterday
			</h3>
			<IList items={YESTERDAY} ariaLabelledby="list-groups-yesterday" />
		</div>
	);
}
