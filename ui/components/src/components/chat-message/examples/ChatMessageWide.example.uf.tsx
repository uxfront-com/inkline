import "virtual:styleframe.css";
import IAvatar from "../../avatar/styled/IAvatar.uf.tsx";
import IChatMessage from "../styled/IChatMessage.uf.tsx";

const LONG = "https://example.com/".padEnd(200, "reports-and-numbers-");
const CODE =
	'export const total = orders.filter((order) => order.status === "paid").reduce((sum, order) => sum + order.amount, 0);';
const COLUMNS = ["Region", "January", "February", "March", "April", "May", "June"];
const ROWS = [
	{
		region: "North America",
		sales: ["$12,400", "$13,100", "$12,900", "$14,200", "$15,000", "$15,800"],
	},
	{ region: "Europe", sales: ["$9,800", "$10,200", "$11,000", "$10,700", "$11,900", "$12,300"] },
];

/**
 * A 200-character word, code, a table and a picture, all wider than a phone. The word wraps and the
 * picture shrinks. The code and the table each scroll in a region of their own, which has a name and
 * is a tab stop, so the arrow keys scroll it.
 *
 * @category Components/Data Display/Chat Message
 */
export default function ChatMessageWide() {
	return (
		<IChatMessage author="Claude">
			{{
				avatar: () => <IAvatar size="sm" initials="C" />,
				default: () => (
					<>
						<p>{`The numbers are from ${LONG}`}</p>
						<pre
							tabindex="0"
							role="region"
							aria-label="Code that adds up the paid orders"
							class="_font-family:mono _padding:xs _border-width:[1px] _border-style:solid _border-radius:sm"
						>
							<code class="_font-family:mono">{CODE}</code>
						</pre>
						<div
							tabindex="0"
							role="region"
							aria-label="Sales by region"
							class="_padding:xs _border-width:[1px] _border-style:solid _border-radius:sm"
						>
							<table>
								<thead>
									<tr>
										{COLUMNS.map((column) => (
											<th
												key={column}
												scope="col"
												class="_padding-inline:xs _text-align:start _white-space:nowrap"
											>
												{column}
											</th>
										))}
									</tr>
								</thead>
								<tbody>
									{ROWS.map((row) => (
										<tr key={row.region}>
											<th
												scope="row"
												class="_padding-inline:xs _text-align:start _white-space:nowrap"
											>
												{row.region}
											</th>
											{row.sales.map((amount) => (
												<td key={amount} class="_padding-inline:xs _white-space:nowrap">
													{amount}
												</td>
											))}
										</tr>
									))}
								</tbody>
							</table>
						</div>
						<svg
							role="img"
							aria-label="A line chart of sales that climbs from January to June"
							width="1200"
							viewBox="0 0 1200 300"
							fill="none"
							stroke="currentColor"
							class="_display:block _margin-top:sm"
						>
							<path stroke-width="4" d="M20 280H1180M20 20V280" />
							<path stroke-width="10" d="M40 240 260 210 480 218 700 150 920 110 1160 50" />
						</svg>
					</>
				),
			}}
		</IChatMessage>
	);
}
