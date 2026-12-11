// The Open Components Spinner's markup: an `<svg>` root with a faint track and an indicator, both
// drawn as strokes in `currentColor` on a 16 × 16 viewBox. It's decorative, so it's `aria-hidden`
// with no role, name or `<title>`: whatever shows it says what's loading. It has no props or state,
// and renders the same markup everywhere, with no `id`. A parent's `class` and attributes, like
// `data-slot`, fall through to the `<svg>`, without the `spinner` class a theme styles it by.
export default function ISpinnerBase() {
	return (
		<svg viewBox="0 0 16 16" aria-hidden="true">
			<circle
				data-slot="track"
				cx="8"
				cy="8"
				r="6.5"
				fill="none"
				stroke="currentColor"
				stroke-width="2"
				opacity="0.25"
			/>
			<path
				data-slot="indicator"
				d="M8 1.5a6.5 6.5 0 0 1 6.5 6.5"
				fill="none"
				stroke="currentColor"
				stroke-width="2"
				stroke-linecap="round"
			/>
		</svg>
	);
}
