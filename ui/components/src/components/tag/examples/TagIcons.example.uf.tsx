import "virtual:styleframe.css";
import ITag from "../styled/ITag.uf.tsx";

/**
 * Issue labels with a leading icon each, which is decorative.
 *
 * @category Components/Data Display/Tag
 */
export default function TagIcons() {
	return (
		<div class="_display:flex _flex-wrap:wrap _align-items:center _justify-content:center _gap:xs">
			<ITag label="Bug">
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
						>
							<path d="m8 2 1.88 1.88" />
							<path d="M14.12 3.88 16 2" />
							<path d="M9 7.13v-1a3.003 3.003 0 1 1 6 0v1" />
							<path d="M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6" />
							<path d="M12 20v-9" />
							<path d="M6.53 9C4.6 8.8 3 7.1 3 5" />
							<path d="M6 13H2" />
							<path d="M3 21c0-2.1 1.7-3.9 3.8-4" />
							<path d="M20.97 5c0 2.1-1.6 3.8-3.5 4" />
							<path d="M22 13h-4" />
							<path d="M17.2 17c2.1.1 3.8 1.9 3.8 4" />
						</svg>
					),
				}}
			</ITag>
			<ITag label="Feature">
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
						>
							<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
						</svg>
					),
				}}
			</ITag>
			<ITag label="Docs">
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
						>
							<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
							<path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
						</svg>
					),
				}}
			</ITag>
		</div>
	);
}
