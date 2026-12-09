import "virtual:styleframe.css";
import IButton from "../../button/styled/IButton.uf.tsx";
import IInput from "../styled/IInput.uf.tsx";

/**
 * A search input at each of the five sizes, with a leading icon, beside a Button of the same size,
 * which it lines up with.
 *
 * @category Components/Forms/Input
 */
export default function InputSizes() {
	return (
		<div class="_display:flex _flex-direction:column _gap:sm _max-width:[24rem]">
			<div class="_display:flex _align-items:center _gap:xs">
				<IInput type="search" size="xs" ariaLabel="Search (xs)" class="_flex-grow:[1]">
					{{
						leading: () => (
							<svg
								viewBox="0 0 24 24"
								width="1em"
								height="1em"
								fill="none"
								stroke="currentColor"
								stroke-width="2"
								stroke-linecap="round"
								stroke-linejoin="round"
								aria-hidden="true"
							>
								<circle cx="11" cy="11" r="8" />
								<path d="m21 21-4.3-4.3" />
							</svg>
						),
					}}
				</IInput>
				<IButton size="xs" label="Search" />
			</div>
			<div class="_display:flex _align-items:center _gap:xs">
				<IInput type="search" size="sm" ariaLabel="Search (sm)" class="_flex-grow:[1]">
					{{
						leading: () => (
							<svg
								viewBox="0 0 24 24"
								width="1em"
								height="1em"
								fill="none"
								stroke="currentColor"
								stroke-width="2"
								stroke-linecap="round"
								stroke-linejoin="round"
								aria-hidden="true"
							>
								<circle cx="11" cy="11" r="8" />
								<path d="m21 21-4.3-4.3" />
							</svg>
						),
					}}
				</IInput>
				<IButton size="sm" label="Search" />
			</div>
			<div class="_display:flex _align-items:center _gap:xs">
				<IInput type="search" ariaLabel="Search (md)" class="_flex-grow:[1]">
					{{
						leading: () => (
							<svg
								viewBox="0 0 24 24"
								width="1em"
								height="1em"
								fill="none"
								stroke="currentColor"
								stroke-width="2"
								stroke-linecap="round"
								stroke-linejoin="round"
								aria-hidden="true"
							>
								<circle cx="11" cy="11" r="8" />
								<path d="m21 21-4.3-4.3" />
							</svg>
						),
					}}
				</IInput>
				<IButton label="Search" />
			</div>
			<div class="_display:flex _align-items:center _gap:xs">
				<IInput type="search" size="lg" ariaLabel="Search (lg)" class="_flex-grow:[1]">
					{{
						leading: () => (
							<svg
								viewBox="0 0 24 24"
								width="1em"
								height="1em"
								fill="none"
								stroke="currentColor"
								stroke-width="2"
								stroke-linecap="round"
								stroke-linejoin="round"
								aria-hidden="true"
							>
								<circle cx="11" cy="11" r="8" />
								<path d="m21 21-4.3-4.3" />
							</svg>
						),
					}}
				</IInput>
				<IButton size="lg" label="Search" />
			</div>
			<div class="_display:flex _align-items:center _gap:xs">
				<IInput type="search" size="xl" ariaLabel="Search (xl)" class="_flex-grow:[1]">
					{{
						leading: () => (
							<svg
								viewBox="0 0 24 24"
								width="1em"
								height="1em"
								fill="none"
								stroke="currentColor"
								stroke-width="2"
								stroke-linecap="round"
								stroke-linejoin="round"
								aria-hidden="true"
							>
								<circle cx="11" cy="11" r="8" />
								<path d="m21 21-4.3-4.3" />
							</svg>
						),
					}}
				</IInput>
				<IButton size="xl" label="Search" />
			</div>
		</div>
	);
}
