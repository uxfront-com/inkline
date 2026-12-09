import "virtual:styleframe.css";
import IInput from "../styled/IInput.uf.tsx";

/** @category Components/Forms/Input */
export default function InputColors() {
	return (
		<div>
			<IInput color="light" placeholder="Light" ariaLabel="Light" />
			<IInput color="dark" placeholder="Dark" ariaLabel="Dark" />
			<IInput color="neutral" placeholder="Neutral" ariaLabel="Neutral" />
		</div>
	);
}
