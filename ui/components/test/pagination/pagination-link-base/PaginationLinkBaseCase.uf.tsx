// A harness parent, with a control of each kind and in each state, in the list they need around them.
import IPaginationLinkBase from "../../../src/components/pagination/headless/IPaginationLinkBase.uf.tsx";

export default function PaginationLinkBaseCase() {
	return (
		<ul>
			<li>
				<IPaginationLinkBase kind="previous" page={0} label="Previous" href="#p" disabled={true} />
			</li>
			<li>
				<IPaginationLinkBase
					kind="page"
					page={1}
					label="1"
					ariaLabel="Page 1"
					href="#p"
					current={true}
					class="mine"
				/>
			</li>
			<li>
				<IPaginationLinkBase kind="page" page={2} label="2" href="#p" />
			</li>
			<li>
				<IPaginationLinkBase kind="next" page={2} label="Next" href="#p" />
			</li>
		</ul>
	);
}
