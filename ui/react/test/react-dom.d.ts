// `react-dom` ships no declarations, and the workspace has no `@types/react-dom`. This declares the
// parts of its client and server APIs that the tests render with.
declare module "react-dom/client" {
	import type { ReactNode } from "react";

	export interface Root {
		render(children: ReactNode): void;
		unmount(): void;
	}

	export function createRoot(container: Element): Root;
	export function hydrateRoot(container: Element, children: ReactNode): Root;
}

declare module "react-dom/server" {
	import type { ReactNode } from "react";

	export function renderToString(children: ReactNode): string;
}
