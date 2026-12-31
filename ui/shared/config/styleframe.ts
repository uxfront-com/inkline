import {
	useDesignTokensPreset,
	useGlobalPreset,
	useModifiersPreset,
	useSanitizePreset,
	useUtilitiesPreset,
} from "@styleframe/theme";
import type { Styleframe } from "styleframe";
import { styleframe } from "styleframe";

/** The Styleframe instance the components' recipes build on, with every preset they read. */
export function styleframeConfig(): Styleframe {
	const s = styleframe();

	useDesignTokensPreset(s);
	useSanitizePreset(s);
	useGlobalPreset(s);
	useUtilitiesPreset(s);
	useModifiersPreset(s);

	return s;
}
