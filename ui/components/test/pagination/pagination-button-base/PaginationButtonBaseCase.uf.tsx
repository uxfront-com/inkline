// A harness parent, with a control of each kind and in each state, in the list they need around them.
import IPaginationButtonBase from "../../../src/components/pagination/headless/IPaginationButtonBase.uf.tsx";

export default function PaginationButtonBaseCase() {
	return (
		<ul>
			<li>
				<IPaginationButtonBase kind="previous" page={0} label="Previous" disabled={true} />
			</li>
			<li>
				<IPaginationButtonBase
					kind="page"
					page={1}
					label="1"
					ariaLabel="Page 1"
					current={true}
					class="mine"
				/>
			</li>
			<li>
				<IPaginationButtonBase kind="page" page={2} label="2" />
			</li>
			<li>
				<IPaginationButtonBase kind="next" page={2} label="Next" />
			</li>
		</ul>
	);
}
