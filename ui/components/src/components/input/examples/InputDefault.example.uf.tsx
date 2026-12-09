import "virtual:styleframe.css";
import IInput from "../styled/IInput.uf.tsx";

// The story's Default variant renders the leading and trailing showcase.
/** @category Components/Forms/Input */
export default function InputDefault() {
	return (
		<div>
			<IInput
				color="light"
				size="md"
				name="amount"
				type="text"
				placeholder="0.00"
				ariaLabel="Amount, in US dollars"
			>
				{{
					leading: () => <>$</>,
					trailing: () => <>USD</>,
				}}
			</IInput>
		</div>
	);
}
